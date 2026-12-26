"""Build the five offline tracks from reviewed inputs. See docs/eras.md."""
import csv
import hashlib
import io
import json
import math
from pathlib import Path
import sys
import zipfile

ROOT = Path(__file__).resolve().parents[1]
# Pins cover the entire response, including country IDs, credits and exceptions.
PINS = {
    "NY.GDP.MKTP.CD.meta": "9654175273a367641961d2ece60b10cf746566b48587d0929a35c4dd13f4ec76",
    "SP.DYN.LE00.IN.meta": "83d8ce9d276ba5fa1aad1846f135ec51b7bf5f7aff818b171c24945ed08acd68",
    "SP.DYN.TFRT.IN.meta": "cdbf1a5a698c7d431e3f8a1f65323c5e7dcecf508e9bfa3b862c1bb15a7b894c",
    "SP.POP.TOTL.meta": "f2b3d8d1ca680cba56b75e2086e50b39bda001077d983b8b2774a169a7fd0a4d",
    "NY.GDP.MKTP.CD.json": "4a067915c8e5edfebfb8abf01f01f86a10ed2c008e998b654838963fadd02f43",
    "SP.DYN.LE00.IN.json": "e2e415e5aedd906b5cf67e5207c078096a2c6eaa568da0e95d44a8a7eb126379",
    "SP.DYN.TFRT.IN.json": "d964464d96947370a9bbee6e304b5a19b04e5de32c4ad84e42f40d3fc921f2c5",
    "SP.POP.TOTL.json": "9af01a1f8d55d87596cdef282401e700d3b59bda1a110f8a0c65f8c8f48385a9",
    "INTL.zip": "cad34382f994e332b1d9ee49c0a64c014ddf794ed43b9ff78260e7267095595a",
    "petroleum_annual.csv": "73893d16d3e25eff9e9b42fc7317c35d8428b76c997aff173d651fb60c38bbd5"
}
TRACKS = {'gdp': 'NY.GDP.MKTP.CD', 'population': 'SP.POP.TOTL',
          'fertility': 'SP.DYN.TFRT.IN', 'life': 'SP.DYN.LE00.IN'}


def require(ok, message):
    if not ok:
        raise ValueError(message)


def checked(folder, file):
    data = (folder / file).read_bytes()
    require(hashlib.sha256(data).hexdigest() == PINS[file],
            'Review source edition and terms: ' + file)
    return data


def compact(code, years, grid):
    rows = {iso: [row.get(y) for y in years] for iso, row in sorted(grid.items())
            if iso != 'WLD' and any(y in row for y in years)}
    require(len(rows) >= 190 and all(any(r[i] is not None for r in rows.values())
                                     for i in range(len(years))), code + ': coverage')
    return dict(code=code, years=years, rows=rows)


def check_overlap(grid, iso, row, years):
    for y in years:
        require(grid.get(iso, {}).get(int(y)) == row.get(str(y)),
                f'Catalog mismatch: {iso} {y}')


def wdi(folder, names, key, code):
    meta = json.loads(checked(folder, code + '.meta'))
    var, = meta['source'][0]['concept'][0]['variable']
    fields = {d['id']: d['value'] for d in var['metatype']}
    require(var['id'] == code and fields['License_Type'] == 'CC BY-4.0'
            and fields['Dataset'] == 'WB_WDI' and fields['Periodicity'] == 'Annual', code)
    header, records = json.loads(checked(folder, code + '.json'))
    require(header['lastupdated'] == '2026-12-16' and header['sourceid'] == '2'
            and header['pages'] == 1 and header['total'] == len(records) == 266 * 66, code)
    grid, seen = {}, set()
    for r in records:
        iso, y, v = r['countryiso3code'], int(r['date']), r['value']
        if iso not in names and iso != 'WLD':
            continue
        require((iso, y) not in seen and 1960 <= y <= 2025 and not r['obs_status']
                and not r['unit'] and r['indicator'] == {'id': code, 'value': fields['IndicatorName']},
                (code, iso, y))
        seen.add((iso, y))
        if v is not None:
            require(type(v) in (float, int) and 0 < v < 2**53, (code, iso, y))
            grid.setdefault(iso, {})[y] = v
    if key in ('population', 'gdp'):
        existing = json.loads((ROOT / 'atlas/wdi.json').read_bytes())[key]
        require(existing['code'] == code, 'Catalog identity')
        for iso, name in names.items():
            check_overlap(grid, iso, existing['rows'].get(name, {}), existing['years'])
        check_overlap(grid, 'WLD', existing['world'], existing['years'])
    last = 2024 if key in ('life', 'fertility') else 2025
    return compact(code, [*range(1960, 2021, 5), last], grid)


def oil(folder, names):
    unit = 'thousand barrels per day'
    csv_cells = {}
    with io.TextIOWrapper(io.BytesIO(checked(folder, 'petroleum_annual.csv')),
                          encoding='utf-8-sig', newline='') as f:
        for row in csv.reader(f):
            if row[2:5] != ['crude oil including lease condensate', 'production', 'MBPD']:
                continue
            k = row[1].strip(), int(row[7][-4:])
            require(k not in csv_cells and row[5:7] == [unit, 'A'], k)
            csv_cells[k] = row[8:10]
    grid = {}
    with zipfile.ZipFile(io.BytesIO(checked(folder, 'INTL.zip'))) as z, z.open('INTL.txt') as stream:
        for line in stream:
            if not line.startswith(b'{"series_id":"INTL.57-1-'):
                continue
            record = json.loads(line)
            if record.get('geoset_id') != 'INTL.57-1-TBPD.A':
                continue
            iso = record['geography']
            if iso not in names and iso != 'WLD':
                continue
            area = 'WORL' if iso == 'WLD' else iso
            prefix = 'Crude oil including lease condensate production, '
            require(iso not in grid and record['series_id'] == f'INTL.57-1-{area}-TBPD.A'
                    and record['name'].startswith(prefix) and record['name'].endswith(', Annual')
                    and record['source'] == 'EIA, U.S. Energy Information Administration'
                    and record['copyright'] == 'None' and record['units'] == unit and record['f'] == 'A', iso)
            label = record['name'][len(prefix):-8].strip()
            grid[iso] = {}
            for year, v in record['data']:
                if type(v) not in (int, float):
                    continue
                y = int(year)
                check, credit = csv_cells[label, y]
                require(y not in grid[iso] and v >= 0 and math.isclose(v, float(check), rel_tol=1e-12,
                                                                      abs_tol=1e-9), (label, y))
                if credit == 'Energy Information Administration, United States':
                    grid[iso][y] = v
    existing = json.loads((ROOT / 'atlas/crude.json').read_bytes())
    years = list(map(str, existing['years']))
    for iso in [*names, 'WLD']:
        values = existing['world'] if iso == 'WLD' else existing['values'].get(iso, [])
        check_overlap(grid, iso, dict(zip(years, values)), years)
    return compact('INTL.57-1-TBPD.A', [1973, *range(1975, 2026, 5)], grid)


def build(folder):
    atlas = ROOT / 'node_modules/@cublya/world-atlas/countries-50m.json'
    shapes = json.loads(atlas.read_bytes())['objects']['countries']['geometries']
    names = {p.get('isoA3') or p['adm0A3']: p['name'] for p in (g['properties'] for g in shapes)}
    require(len(names) == len(shapes) == len(set(names.values())) == 239, 'Map identities')
    tracks = {key: wdi(folder, names, key, code) for key, code in TRACKS.items()}
    tracks['oil'] = oil(folder, names)
    return tracks


if __name__ == '__main__':
    print(json.dumps(build(Path(sys.argv[1])), separators=(',', ':'), allow_nan=False))
