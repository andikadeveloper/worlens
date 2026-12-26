"""Rebuild the pinned public statistics extract. See docs/resources.md for inputs."""
import csv
import math
import hashlib
import json
from pathlib import Path
import re
import subprocess
import sys
import zipfile

from pypdf import PdfReader


inputs = Path(sys.argv[1])
root = Path(__file__).resolve().parents[1]
pack = {}
usa = 'United States of America'
metals = {
    'nickel': ('70aab7644bc8b43fb9eef4d3a3e007186a9be6958dd476e3747a96e3c9d5de3c', '9',
               'China also has an estimate for 2024.'),
    'gold': ('c2fef62f665d3334302b8b9bd32e2da6f40b3f8136d1ae00ffa102e196943627', '11',
             '2024 estimates: Brazil, Canada, Indonesia, Kazakhstan and Russia.'),
    'copper': ('c4971f7edfa38feefc51952c5f24889c46f468d936c6620d388233313ae8ae85', '7',
               'Mine output only, not refinery output.'),
    'lithium': ('53f92ea45c367c36f05919151f7784feda5776095afaf3a25aec795a27be106f', '6',
                '2024 also estimated except Argentina and Chile. World excludes withheld U.S. output.'),
}


def checked(file, digest):
    path = inputs / file
    if hashlib.sha256(path.read_bytes()).hexdigest() != digest:
        raise ValueError(f'Unreviewed source edition: {file}')
    return path


def value(cell, scale):
    if cell in ('W', '>140,000,000'):
        return None
    if cell == '—':  # Copper table legend: zero
        return 0
    if not re.fullmatch(r'e?\d{1,3}(,\d{3})*', cell):
        raise ValueError(cell)
    return int(cell.removeprefix('e').replace(',', '')) * scale


def minerals(metal, digest, australia_note, note):
    file = f'mcs2026-{metal}.pdf'
    text = PdfReader(checked(file, digest)).pages[1].extract_text()
    table = text.split('World Mine ')[1].split('World Resources')[0]
    scale = 1000 if metal == 'copper' else 1
    names = {'United States': usa, 'New Caledonia10': 'New Caledonia',
             'Congo (Kinshasa)': 'Dem. Rep. Congo', 'Korea, Republic of': 'South Korea'}
    output, reserves = {}, {}
    for line in table[table.rindex('United States'):].strip().splitlines():
        name, first, second, *_, reserve = line.rsplit(None, 5 if metal == 'copper' else 3)
        name = names.get(name.strip(), name.strip())
        if name.startswith('Other countries'):
            continue
        # PDF extraction merges numeric footnote markers into the adjacent cell.
        if name == 'Australia':
            reserve = reserve.removeprefix(australia_note)
        if metal == 'lithium':
            if name in ('Argentina', 'Chile'):
                first = first.removeprefix('5')
            if name == 'World total (rounded)':
                first, second = first.removeprefix('8'), second.removeprefix('8')
        if first != 'W':
            output[name] = {'2024': value(first, scale), '2025': value(second, scale)}
        if (stock := value(reserve, scale)) is not None:
            reserves[name] = {'2025': stock}
    for is_stock, rows in [(False, output), (True, reserves)]:
        key = metal + ('-reserves' if is_stock else '')
        title = metal.title() + (' reserves' if is_stock else ' mine production')
        definition = f'Metal content of {metal} mined during the year. 2025 is estimated. {note}'
        scope = 'Selected places. USGS rounds the world total.'
        if is_stock:
            definition = (f'Estimated {metal} content of reserves, not all known resources. '
                          '2025 labels the reporting cycle, not a common survey date.')
            scope = 'Selected places. Reserve criteria can differ between countries.'
            if metal == 'nickel':
                scope += ' The world figure is a lower bound and is omitted.'
        pack[key] = dict(id=key, title=title, group='Resources', years=['2025'] if is_stock else ['2024', '2025'],
                         definition=definition, unit='tonnes', world=rows.pop('World total (rounded)', {}),
                         rows=rows, source='USGS', url=f'https://pubs.usgs.gov/periodicals/mcs2026/{file}',
                         terms='https://pubs.usgs.gov/periodicals/mcs2026/mcs2026.pdf',
                         credit='U.S. Geological Survey, Mineral Commodity Summaries 2026 (February 2026).',
                         additive=True, scope=scope, resource=metal)


international = {
    'INTL.7-1-MT.A': ('coal', 'Coal production', 'Estimated coal mined during the year.'),
    'INTL.7-3-MT.A': ('coal-imports', 'Coal imports', 'Estimated coal brought in during the year.'),
    'INTL.7-4-MT.A': ('coal-exports', 'Coal exports', 'Estimated coal shipped out during the year.'),
    'INTL.7-6-MST.A': ('coal-reserves', 'Coal reserves', 'Estimated coal reserves, not annual output. Units are short tons, not metric tons.'),
    'INTL.5-2-TBPD.A': ('liquids-use', 'Petroleum and other liquids consumption',
                        'Estimated daily use averaged over the year. Includes more than crude oil.'),
    'INTL.53-1-TBPD.A': ('liquids-supply', 'Petroleum and other liquids production',
                         'Estimated daily supply averaged over the year. Broader than crude oil. EIA reports some negative values.'),
}
units = {'MT': '1000 metric tons', 'MST': 'million short tons', 'TBPD': 'thousand barrels per day'}


def series(file, digest):
    with zipfile.ZipFile(checked(file, digest)) as archive, archive.open(file.replace('.zip', '.txt')) as stream:
        for line in stream:
            if file == 'PET.zip' and not line.startswith(tuple(b'{"series_id":"' + sid.encode() + b'"' for sid in domestic)):
                continue
            record = json.loads(line)
            if 'series_id' in record:
                yield record


def observations(record, years, unit):
    if (record['source'] != 'EIA, U.S. Energy Information Administration' or record['copyright'] != 'None'
            or record['f'] != 'A' or record['units'] != unit):
        raise ValueError(record['series_id'])
    values = {}
    for year, number in record['data']:
        if year not in years or type(number) not in (float, int):
            continue
        if year in values:
            raise ValueError('Duplicate year')
        values[year] = number
    return dict(sorted(values.items()))


def energy(key, title, years, definition, unit, url, date, scope):
    return dict(id=key, title=title, group='Energy', years=years, definition=definition,
                unit=unit, world={}, rows={}, source='EIA', url=url,
                terms='https://www.eia.gov/about/copyrights_reuse.php',
                credit=f'Source: U.S. Energy Information Administration ({date}).',
                additive=key != 'oil-price', scope=scope, resource='coal' if key.startswith('coal') else 'oil')


def credited():
    # The bulk series credit alone does not establish row-level provenance.
    files = {
        'coal-prod_annual.csv': '68472228bcfbf2f2a9b073ed050d433e3d717f3857d2c2c1c3d2a126c08441fc',
        'coal-trade_annual.csv': 'b0cee509d5fb6ee90b7febf8f50a8cd17a3005020decd834fbcbc59fe49b9e2c',
        'petroleum_annual.csv': '73893d16d3e25eff9e9b42fc7317c35d8428b76c997aff173d651fb60c38bbd5',
    }
    fields = {('coal', 'production', 'MT'): 'coal', ('coal', 'imports', 'MT'): 'coal-imports',
              ('coal', 'exports', 'MT'): 'coal-exports', ('coal', 'reserves', 'MMST'): 'coal-reserves',
              ('petroleum and other liquids', 'consumption', 'MBPD'): 'liquids-use',
              ('total petroleum and other liquids', 'production', 'MBPD'): 'liquids-supply'}
    allowed = {}
    for file, digest in files.items():
        with checked(file, digest).open(encoding='utf-8-sig', newline='') as stream:
            for row in csv.reader(stream):
                key = fields.get(tuple(row[2:5]))
                year = row[7][-4:]
                if not key or year not in pack[key]['years'] or row[9] != 'Energy Information Administration, United States':
                    continue
                if row[6] != 'A' or row[5].replace('1000', 'thousand') != pack[key]['unit']:
                    raise ValueError('CSV unit mismatch')
                entry = key, row[1].strip(), year
                if entry in allowed:
                    raise ValueError(entry)
                allowed[entry] = row[8]
    return allowed


def global_energy(names):
    for group, (key, title, definition) in international.items():
        years = list(map(str, range(2020 if key.startswith('coal') else 2016, 2026)))
        unit = units[group.split('-')[-1][:-2]].replace('1000', 'thousand')
        pack[key] = energy(key, title, years, definition, unit, 'https://www.eia.gov/international/data/',
                           'International Energy Statistics, December 2026 extract',
                           'Partial coverage varies by year. Only estimates credited to EIA are shown. World is not the sum of listed places.')
    allowed = credited()
    for record in series('INTL.zip', 'cad34382f994e332b1d9ee49c0a64c014ddf794ed43b9ff78260e7267095595a'):
        group = record.get('geoset_id')
        if group not in international:
            continue
        code = record['series_id'].split('-')[2]
        if code not in names and code != 'WORL':
            continue
        item = pack[international[group][0]]
        if not record['name'].startswith(item['title'] + ', ') or record['geography'] != ('WLD' if code == 'WORL' else code):
            raise ValueError(record['series_id'])
        values = observations(record, item['years'], units[group.split('-')[-1][:-2]])
        label = record['name'][len(item['title']) + 2:-8].strip()
        for year in list(values):
            check = allowed.get((item['id'], label, year))
            if check is None:
                del values[year]
            elif not math.isclose(values[year], float(check), rel_tol=1e-12, abs_tol=1e-9):
                raise ValueError((label, year))
        if code == 'WORL':
            item['world'] = values
        elif values:
            if names[code] in item['rows']:
                raise ValueError('Duplicate geography')
            item['rows'][names[code]] = values


domestic = {
    'PET.MCRIMUS2.A': ('oil-imports', 'U.S. crude oil imports', 'Average daily volume of crude oil entering the United States.'),
    'PET.MCREXUS2.A': ('oil-exports', 'U.S. crude oil exports', 'Average daily volume of crude oil leaving the United States.'),
    'PET.F000000__3.A': ('oil-price', 'U.S. crude oil first purchase price',
                         'Annual U.S. price at first purchase of domestic crude, not a global spot price.'),
}


def us_energy():
    scope = 'United States only. No world series or international comparison.'
    for record in series('PET.zip', '89acfddd728e0cf31409f22bd678b46ca47008bd44503d861530ee8fec3bc6bf'):
        sid = record['series_id']
        if sid not in domestic:
            continue
        key, title, definition = domestic[sid]
        unit = 'Dollars per Barrel' if key == 'oil-price' else 'Thousand Barrels per Day'
        url = f'https://www.eia.gov/dnav/pet/hist/LeafHandler.ashx?n=PET&s={sid.split(".")[1]}&f=A'
        years = list(map(str, range(2020, 2026)))
        date = 'Petroleum, ' + record['last_updated'][:10]
        pack[key] = energy(key, title, years, definition, 'USD/barrel' if key == 'oil-price' else unit.lower(), url, date, scope)
        pack[key]['rows'][usa] = observations(record, years, unit)
    file = 'ARR_2024_TABLE_05.pdf'
    text = PdfReader(checked(file, '88c7936aa43bbf3a39c29ed85e9351a16e5b4a183cde3178ecd30deb7546c048')).pages[0].extract_text()
    years = list(map(str, range(2014, 2025)))
    item = energy('oil-reserves', 'U.S. proved oil reserves', years,
                  'Estimated proved reserves of U.S. crude oil and lease condensate on December 31. Not oil in storage.',
                  'million barrels', 'https://www.eia.gov/naturalgas/crudeoilreserves/pdf/' + file,
                  'Form EIA-23L, Table 5, April 7, 2026', scope)
    item['rows'][usa] = {fields[0]: value(fields[-2], 1) for line in text.splitlines()
                         if len(fields := line.split()) == 7 and fields[0] in years}
    pack[item['id']] = item


for metal, settings in metals.items():
    minerals(metal, *settings)

names = json.loads(subprocess.check_output([
    'node', '-p', 'JSON.stringify(Object.fromEntries(require("@cublya/world-atlas/countries-50m.json")'
    '.objects.countries.geometries.map(({properties:p}) => [p.isoA3 || p.adm0A3, p.name])))'
], cwd=root))
global_energy(names)
us_energy()
print(json.dumps(pack, ensure_ascii=False, allow_nan=False, separators=(',', ':')))
