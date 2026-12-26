"""Build atlas/places.json from the reviewed public archive; see docs/places.md."""
import datetime
import hashlib
import html
import io
import json
from pathlib import Path
import re
import sys
import zipfile

ROOT = Path(__file__).resolve().parents[1]
REV = '144d6977b2b01ac1cbd220de754c0a005616760b'
SHA256 = '939e98689cb8afec5cf7dfcfdc75bcdfe5434335143d42ea3ca7bd5c3f03cd34'


def archive(path):
    blob = Path(path).read_bytes()
    if hashlib.sha256(blob).hexdigest() != SHA256:
        raise ValueError('Unreviewed Factbook archive')
    return zipfile.ZipFile(io.BytesIO(blob))


# Atlas -> Factbook GEC, NOT ISO alpha-2. Only reviewed one-to-one matches.
CROSSWALK = """
ABW:aa AFG:af AGO:ao AIA:av ALB:al AND:an ARE:ae ARG:ar ARM:am ASM:aq ATA:ay ATC:at
ATF:fs ATG:ac AUS:as AUT:au AZE:aj BDI:by BEL:be BEN:bn BFA:uv BGD:bg BGR:bu BHR:ba
BHS:bf BIH:bk BLM:tb BLR:bo BLZ:bh BMU:bd BOL:bl BRA:br BRB:bb BRN:bx BTN:bt BWA:bc
CAF:ct CAN:ca CHE:sz CHL:ci CHN:ch CIV:iv CMR:cm COD:cg COG:cf COK:cw COL:co COM:cn
CPV:cv CRI:cs CUB:cu CUW:uc CYM:cj CYP:cy CZE:ez DEU:gm DJI:dj DMA:do DNK:da DOM:dr
DZA:ag ECU:ec EGY:eg ERI:er ESH:wi ESP:sp EST:en ETH:et FIN:fi FJI:fj FLK:fk FRA:fr
FRO:fo FSM:fm GAB:gb GBR:uk GEO:gg GGY:gk GHA:gh GIN:gv GMB:ga GNB:pu GNQ:ek GRC:gr
GRD:gj GRL:gl GTM:gt GUM:gq GUY:gy HKG:hk HMD:hm HND:ho HRV:hr HTI:ha HUN:hu IDN:id
IMN:im IND:in IOT:io IRL:ei IRN:ir IRQ:iz ISL:ic ISR:is ITA:it JAM:jm JEY:je JOR:jo
JPN:ja KAZ:kz KEN:ke KGZ:kg KHM:cb KIR:kr KNA:sc KOR:ks KWT:ku LAO:la LBN:le LBR:li
LBY:ly LCA:st LIE:ls LKA:ce LSO:lt LTU:lh LUX:lu LVA:lg MAC:mc MAF:rn MAR:mo MCO:mn
MDA:md MDG:ma MDV:mv MEX:mx MHL:rm MKD:mk MLI:ml MLT:mt MMR:bm MNE:mj MNG:mg MNP:cq
MOZ:mz MRT:mr MSR:mh MUS:mp MWI:mi MYS:my NAM:wa NCL:nc NER:ng NFK:nf NGA:ni NIC:nu
NIU:ne NLD:nl NOR:no NPL:np NRU:nr NZL:nz OMN:mu PAK:pk PAN:pm PCN:pc PER:pe PHL:rp
PLW:ps PNG:pp POL:pl PRI:rq PRK:kn PRT:po PRY:pa PYF:fp QAT:qa ROU:ro RUS:rs RWA:rw
SAU:sa SDN:su SEN:sg SGP:sn SGS:sx SHN:sh SLB:bp SLE:sl SLV:es SMR:sm SOM:so SPM:sb
SRB:ri SSD:od STP:tp SUR:ns SVK:lo SVN:si SWE:sw SWZ:wz SXM:nn SYC:se SYR:sy TCA:tk
TCD:cd TGO:to THA:th TJK:ti TKM:tx TLS:tt TON:tn TTO:td TUN:ts TUR:tu TUV:tv TWN:tw
TZA:tz UGA:ug UKR:up URY:uy USA:us UZB:uz VAT:vt VCT:vc VEN:ve VGB:vi VIR:vq VNM:vm
VUT:nh WLF:wf WSM:ws YEM:ym ZAF:sf ZMB:za ZWE:zi
"""
ALAND = 'https://um.fi/the-special-status-of-the-aland-islands'
SIACHEN = 'https://science.nasa.gov/earth/earth-observatory/siachen-glacier-152572/'


def field(record, *keys):
    for key in keys:
        record = record.get(key, {})
    text = re.sub(r'<[^>]+>', ' ', record.get('text', ''))
    return ' '.join(html.unescape(text).split())


def geography(code, record):
    geo = record['Geography']
    region = field(geo, 'Location').split(',')[0].split(';')[0]
    region = {
        'FRA': 'Western Europe (metropolitan France)',
        'ATF': 'Southern Indian Ocean', 'RUS': 'Eastern Europe and northern Asia',
        'TUR': 'Southeastern Europe and southwestern Asia',
    }.get(code, region)
    terrain = {
        'ATA': 'A continental ice sheet covers nearly all the land. Glaciers feed floating ice shelves.',
        'ATF': 'Volcanic islands include Amsterdam, with steep cliffs around a high plateau.',
        'FRA': 'Metropolitan France has plains and rolling hills in the north and west, the Pyrenees in the south and the Alps in the east.',
        'SHN': 'Volcanic islands along the Mid-Atlantic Ridge. Lava flows cover Ascension, while cliffs ring Tristan da Cunha.',
        'MAF': 'The land rises from the Caribbean coast to Pic du Paradis (424 m).',
        'SSD': 'The White Nile supplies the Sudd wetlands. Plains rise toward the borders with Uganda and Kenya.',
        'GEO': 'The Greater and Lesser Caucasus flank lowlands that open to the Black Sea in the west.',
        'AZE': 'The Kura-Araks Lowland lies south of the Greater Caucasus. Parts of the plain fall below sea level.',
        'UZB': 'Sandy deserts contrast with the irrigated river valleys of the Amu Darya and Syr Darya.',
    }.get(code, field(geo, 'Terrain'))
    return {'region': region[0].upper() + region[1:], 'terrain': terrain}


def institutions(code, record):
    gov = record['Government']
    capital = field(gov, 'Capital', 'name').split('; note -')[0]
    capital = {
        'BOL': 'Sucre (constitutional); La Paz (administrative)',
        'MMR': 'Nay Pyi Taw (administrative)', 'UKR': 'Kyiv',
        'MDA': 'Chisinau', 'CIV': 'Yamoussoukro; Abidjan (administrative)',
        'IOT': '', 'GNQ': '', 'ISR': '', 'MSR': '', 'YEM': '',
    }.get(code, capital)
    system = field(gov, 'Government type').split('; note -')[0]
    if code in 'AFG ATA BFA ESH GNB HTI LBY MLI NER SDN TGO YEM'.split():
        system = ''
    system = {
        'AND': 'Parliamentary co-principality', 'CYP': 'Republic of Cyprus: presidential republic',
        'CAN': 'Federal parliamentary democracy under a constitutional monarchy',
        'HKG': 'Special administrative region of China', 'MAC': 'Special administrative region of China',
    }.get(code, system)
    return {k: v for k, v in [('capital', capital), ('government', system)] if v}


def economy(code, record):
    result = {}
    industries = field(record, 'Economy', 'Industries')
    industries = {
        'CHN': 'ore processing, steel, textiles, electronics, shipbuilding, telecommunications equipment',
        'PNG': 'oil and gas, mining, palm oil processing, plywood, fishing, tourism',
        'RUS': 'mining, oil and gas extraction, machinery, aircraft, defense electronics',
        'USA': 'petroleum, steel, motor vehicles, aerospace, telecommunications, food processing',
        'ZAF': 'mining, automobile assembly, metalworking, textiles, chemicals, ship repair',
    }.get(code, industries)
    if industries:
        # For long lists, choose whole examples, preserving parenthetical qualifiers.
        if len(industries) > 235:
            industries = ', '.join(re.split(r', (?![^()]*\))', industries)[:5])
        result['industries'] = industries
    resources = field(record, 'Geography', 'Natural resources')
    if code == 'IND':
        resources = 'coal, iron ore, manganese, mica, bauxite, natural gas, diamonds, petroleum'
    if code == 'LBN':
        resources = 'limestone, iron ore, salt, arable land'
    if code in ('CHN', 'FRA'):
        resources = ', '.join(resources.split(', ')[:7])
    if code == 'ATF':
        resources = 'fish, crayfish'
    if resources and resources != 'none' and code != 'ATA':
        result['resources'] = resources
    exports = field(record, 'Economy', 'Exports - partners')
    match = re.fullmatch(r"([\w .&'-]+) \d+%, ([\w .&'-]+) \d+%, .+ \(2023\)", exports)
    if match:
        names = {
            'USA': 'the United States', 'UAE': 'the United Arab Emirates',
            'UK': 'the United Kingdom', 'NZ': 'New Zealand',
            'Netherlands': 'the Netherlands', 'Philippines': 'the Philippines',
        }
        first, second = (names.get(n, n) for n in match.groups())
        result['relations'] = f'Export destinations in 2023 included {first} and {second}.'
    return result


# Dates refer only to source-reported starts, never the present or a verification date.
OFFICE = re.compile(
    r'(President|King|Queen|Emperor|Prime Minister|Sultan|Amir|Pope|Premier|Chancellor|'
    r'Chief Executive|Chief Minister|Governor|Supreme Leader) '
    r'([^()<>;,]+) \(since (\d{1,2}) (\w+) (\d{4})\)'
)
MONTHS = ('January February March April May June July August September October November December').split()


def offices(code, record, url):
    # Hold transitions, inconsistent start dates and ambiguous appointments.
    if code in 'BFA BGD BHR CUB ERI GIN HTI IOT MHL MMR MSR NIC SYR TCA TGO TUR YEM'.split():
        return []
    leaders = []
    for key in ('chief of state', 'head of government'):
        text = field(record, 'Government', 'Executive branch', key)
        match = OFFICE.fullmatch(text)
        if not match:
            continue
        role, name, day, month, year = match.groups()
        if month not in MONTHS:
            continue
        if name.startswith(('of ', 'and ')) or (code == 'ROU' and role == 'Prime Minister'):
            continue
        if code in {'ASM', 'GUM', 'MNP', 'PRI', 'SHN', 'VIR'} and key == 'chief of state':
            continue
        date = datetime.date(int(year), MONTHS.index(month) + 1, int(day))
        if date > datetime.date(2026, 1, 22):
            raise ValueError(f'Office date beyond archive: {code}')
        entry = {'role': role, 'name': name, 'date': date.isoformat(), 'url': url}
        if entry not in leaders:
            leaders.append(entry)
    return leaders


# Original summaries of Introduction / Background and Government entries.
# These events must not be inferred simply from a year under Independence.
EVENTS = """\
ABW 1986 Aruba left the Netherlands Antilles to become a separate member of the Kingdom of the Netherlands.
AFG 1919 Afghanistan regained control of its foreign affairs from Britain.
AIA 1980 Anguilla became a separate British dependency.
AND 1278 The count of Foix and the bishop of Urgell shared sovereignty over Andorra.
ARM 1991 Armenia declared independence from the Soviet Union.
ASM 1977 Voters approved direct elections for governor.
ATA 1961 The Antarctic Treaty entered into force, reserving Antarctica for peaceful use.
ATC 2001 Australia excluded the islands from its migration zone.
ATF 1814 Réunion took over administration of Tromelin Island.
AUS 1901 Federation brought the Australian colonies together under a federal constitution.
AUT 1804 The Austrian Empire was proclaimed.
AZE 1991 Azerbaijan declared independence from the Soviet Union in August.
BEL 1830 A provisional government declared independence from the Netherlands.
BGD 1971 Bangladesh won independence from Pakistan after a war.
BGR 1908 Bulgaria became independent of the Ottoman Empire.
BIH 1992 Bosnia and Herzegovina declared independence from Yugoslavia following a referendum.
BLM 2007 Saint-Barthélemy became a French overseas collectivity after a vote to leave Guadeloupe.
BMU 1995 Voters rejected independence from the United Kingdom.
BRA 1822 Brazil declared independence from Portugal.
BRA 1988 A new constitution was ratified on 5 October.
BTN 1907 Bhutan united under its first hereditary king.
CAN 1867 British North American colonies joined in Confederation.
CHE 1291 Switzerland marks this as the founding year of the Swiss Confederation.
CHL 1818 A decisive victory over Spanish forces secured Chile’s independence.
CHN 1949 The People’s Republic of China was established on 1 October.
CHN 1982 A constitution was promulgated on 4 December.
COK 1965 The Cook Islands gained self-government in free association with New Zealand.
COL 1830 The breakup of Gran Colombia gave rise to Colombia, Ecuador and Venezuela.
COL 2016 The government and the FARC signed a peace accord after four years of formal talks.
CUB 1902 US administration of Cuba ended.
CUW 2010 Curaçao became a self-governing country within the Kingdom of the Netherlands.
CYM 1962 The islands opted to remain a British dependency when the West Indies Federation dissolved.
CZE 1993 Czechoslovakia split into the Czech Republic and Slovakia on 1 January.
DEU 1871 The German Empire was established.
DEU 1949 Two German states emerged, the Federal Republic in May and the German Democratic Republic in October.
DEU 1990 East and West Germany reunited on 3 October.
DNK 1849 Denmark became a constitutional monarchy.
EGY 1953 Egypt became a republic a year after the revolution began.
ESH 1991 A UN-monitored ceasefire took effect in September.
ESP 1978 Voters approved a constitution in a December referendum.
EST 1991 Estonia declared independence from the Soviet Union in August.
ETH 1896 Ethiopian forces defeated Italy at the Battle of Adwa.
FLK 1982 British administration resumed after Argentine forces surrendered in June.
FRA 1792 The First French Republic was established.
FRA 1958 The constitution of the Fifth Republic entered into force.
FRO 1948 The Home Rule Act expanded Faroese self-government.
FSM 1979 Chuuk, Kosrae, Pohnpei and Yap adopted a shared constitution.
GBR 1707 The Acts of Union brought England and Scotland together as Great Britain.
GBR 1801 Great Britain and Ireland united to form the United Kingdom of Great Britain and Ireland.
GEO 1991 Georgia declared independence from the Soviet Union.
GGY 1945 German occupation of Guernsey ended. Liberation Day falls on 9 May.
GNB 1973 Guinea-Bissau declared independence from Portugal.
GRL 2009 A new self-government law expanded Greenland’s authority over domestic affairs.
GUM 1941 Japan invaded Guam during the Second World War.
HKG 1997 Hong Kong became a special administrative region of China on 1 July.
HMD 1997 UNESCO added the islands to the World Heritage List.
HRV 1991 Croatia declared independence from Yugoslavia.
HUN 1918 Hungary proclaimed a republic in November.
IDN 1945 Indonesia declared independence on 17 August.
IMN 1765 The British government purchased the Isle of Man.
IOT 2025 The UK and Mauritius signed an agreement on the future of the Chagos Archipelago.
IRL 1922 The Irish Free State was established in December.
IRN 1979 The Islamic Republic of Iran was proclaimed.
IRQ 1932 Iraq gained independence as a kingdom.
ISL 1944 Iceland became independent of Denmark.
ISR 1948 The State of Israel was established in May.
ITA 1861 Regional states united under Victor Emmanuel II to form the Kingdom of Italy.
ITA 1946 A republic replaced the monarchy.
JEY 1945 German occupation of Jersey ended. Liberation Day falls on 9 May.
JOR 1946 Jordan gained independence from British administration.
JPN 1947 Japan’s postwar constitution took effect on 3 May.
KOR 1945 Japanese colonial rule on the Korean Peninsula ended.
LAO 1953 The Franco-Lao Treaty recognized full independence.
LBN 1943 Lebanon gained independence from French administration.
LBR 1847 Liberia marked its independence on 26 July.
LBY 1951 Libya became independent in December.
LIE 1719 The Principality of Liechtenstein was established.
LTU 1990 Lithuania declared independence from the Soviet Union.
LUX 1839 Luxembourg ceded territory to Belgium and gained more autonomy.
LVA 1990 Latvia declared independence from the Soviet Union.
MAC 1987 Portugal and China agreed on the return of Macao to Chinese rule in 1999.
MAF 2017 Hurricane Irma severely damaged roads, homes and the electricity network.
MCO 1419 The House of Grimaldi established lasting rule over Monaco.
MEX 1810 The struggle for independence from Spain began in September.
MHL 1979 The Marshall Islands drew up a separate constitution and declared independence.
MKD 1991 Voters backed independence from Yugoslavia in a referendum.
MNE 2006 Montenegro left its union with Serbia.
MNG 1911 Mongolia declared independence from China, initially gaining autonomy.
MNP 1978 The Northern Mariana Islands gained separate self-government.
MSR 1995 The Soufrière Hills eruption forced many residents to leave the island.
MYS 1957 The Federation of Malaya became independent from Britain.
MYS 1963 Sabah, Sarawak and Singapore joined Malaya to form Malaysia.
NAM 1990 Namibia became independent after South African rule.
NCL 2021 Voters rejected independence in a referendum boycotted by key Kanak groups.
NFK 1856 Nearly 200 Pitcairn Islanders moved to Norfolk Island.
NIU 1974 Niue gained self-government in free association with New Zealand.
NLD 1581 The Dutch United Provinces declared independence from Spain.
NOR 1905 Norway dissolved its union with Sweden.
NPL 1768 Prithvi Narayan Shah unified Nepal.
NRU 1968 Nauru became independent after a period of UN trusteeship.
NZL 1840 Māori chiefs and the British signed the Treaty of Waitangi.
OMN 1650 Portuguese forces were expelled from Oman.
PAK 1947 Pakistan emerged as an independent state at the partition of British India.
PAN 1903 Panama separated from Colombia.
PCN 1858 Families began returning to Pitcairn from Norfolk Island.
PER 1821 Peru declared independence from Spain.
PER 1824 The remaining Spanish forces were defeated.
PHL 1946 The Philippines gained independence from the United States on 4 July.
PHL 1986 The People Power movement forced Ferdinand Marcos into exile and brought Corazon Aquino to the presidency.
PNG 1975 Papua New Guinea gained independence and joined the Commonwealth.
PNG 2019 Voters in Bougainville backed independence in a nonbinding referendum.
POL 1918 Poland proclaimed a republic in November.
PRI 2020 A referendum showed a narrow majority in favor of US statehood.
PRK 1948 The Democratic People’s Republic of Korea was founded under Kim Il Sung.
PRT 1910 Portugal proclaimed a republic.
PRY 1811 Paraguay gained independence from Spain in May.
PYF 2013 The UN restored French Polynesia to its list of non-self-governing territories.
ROU 1877 Romania proclaimed independence from the Ottoman Empire.
RUS 1991 The Russian Soviet republic took the name Russian Federation.
SAU 1932 The kingdom was unified in September.
SEN 1960 Senegal gained full independence as the federation with Mali broke up.
SGP 1965 Singapore became independent of Malaysia on 9 August.
SGS 1993 The UK expanded the fishing zone around the islands to 200 nautical miles.
SHN 1816 Britain stationed troops on Tristan da Cunha to prevent a rescue of Napoleon from Saint Helena.
SMR 301 San Marino traditionally dates its founding to this year.
SOM 1960 British and Italian Somaliland united as the Somali Republic.
SPM 2003 Saint Pierre and Miquelon became a French overseas collectivity.
SRB 2006 The state union of Serbia and Montenegro ended.
SVK 1993 Slovakia and the Czech Republic became separate states on 1 January.
SWE 1523 Gustav Vasa was elected king, ending Sweden’s participation in the Kalmar Union.
SXM 2010 Sint Maarten gained self-government as a country within the Kingdom of the Netherlands.
SYR 1946 French administration ended and Syria gained independence.
TCA 1973 The islands received their own governor when the Bahamas became independent.
THA 2017 The king signed a constitution approved in a referendum the previous year.
TLS 2002 Timor-Leste restored its independence on 20 May.
TUR 1923 A republic succeeded the Ottoman Empire.
TWN 1949 The Republic of China government moved to Taiwan after the Chinese civil war turned against it.
TZA 1964 Tanganyika and Zanzibar united in April and adopted the name Tanzania in October.
UKR 1991 Ukraine declared independence from the Soviet Union on 24 August.
URY 1825 Uruguay declared independence from Brazil.
USA 1776 The colonies declared independence from Great Britain on 4 July.
USA 1783 Great Britain recognized US independence.
VAT 1929 The Lateran agreements established Vatican City as an independent state.
VEN 1811 Venezuela declared independence from Spain.
VGB 1967 The British Virgin Islands gained autonomy.
VIR 1917 The United States purchased the islands from Denmark.
VNM 1945 Vietnam declared independence from France.
WLF 2003 Wallis and Futuna became a French overseas collectivity.
YEM 1990 North and South Yemen merged to form the Republic of Yemen.
ZAF 1910 Four British colonies joined to form the Union of South Africa.
ZAF 1994 South Africa moved to majority rule.
"""


def event(year, text, url):
    return {'year': year, 'text': text, 'url': url}


def history(code, record, url):
    gov = record['Government']
    rows = {}
    for line in EVENTS.splitlines():
        subject, year, text = line.split(' ', 2)
        if subject != code:
            continue
        if year in rows or year not in json.dumps([record['Introduction'], gov]):
            raise ValueError(f'Check event: {code} {year}')
        rows[year] = text
    if not rows:
        match = re.fullmatch(r'(\d+ \w+) (\d{4}) \(from ([^;()]+)\)', field(gov, 'Independence'))
        if not match:
            raise ValueError(f'Check independence: {code}')
        date, year, authority = match.groups()
        rows[year] = f'Independence from {authority} on {date}.'
    constitution = field(gov, 'Constitution', 'history')
    effective = re.search(r'(?:effective|entered into force) (\d+ \w+) (\d{4})$', constitution)
    if effective and code not in {'TWN', 'PHL', 'NFK'}:
        date, year = effective.groups()
        rows.setdefault(year, f'A new constitution took effect on {date}.')
    return [event(y, rows[y], url) for y in sorted(rows, key=int)]


def indonesia(p):
    factbook = p['sources'][0]['url']
    minerals = 'https://pubs.usgs.gov/myb/vol3/2024/myb3-2024-indonesia.pdf'
    admission = 'https://research.un.org/en/unmembers/currentmembers#s-lg-box-33224203'
    cabinet = ('https://setkab.go.id/en/farewell-welcome-ceremony-for-indonesias-president-'
               'from-jokowi-to-prabowo-subianto/')
    p['sources'].extend([
        {'label': 'UN Dag Hammarskjöld Library · A/RES/491 (V)', 'url': admission},
        {'label': 'Sekretariat Kabinet RI · 20 October 2024', 'url': cabinet},
        {'label': 'USGS · Indonesia, 2024 Minerals Yearbook, p. 3', 'url': minerals},
    ])
    p['leaders'] = [
        {'role': role, 'name': name, 'date': '2024-10-20', 'url': cabinet}
        for role, name in [('President', 'Prabowo Subianto'), ('Vice President', 'Gibran Rakabuming Raka')]
    ]
    fields = {
        'capital': ('Jakarta', 'Jakarta'),
        'region': ('Southeast Asia', 'Asia Tenggara'),
        'government': ('Presidential republic', 'Republik dengan sistem pemerintahan presidensial'),
        'terrain': (
            'The archipelago straddles the equator between the Indian and Pacific oceans. Coastal lowlands give way to mountains in the interiors of the larger islands.',
            'Kepulauan Indonesia membentang di kedua sisi khatulistiwa, di antara Samudra Hindia dan Pasifik. Di pulau-pulau besar, dataran rendah di pesisir beralih menjadi pegunungan di pedalaman.'),
        'industries': (
            'Oil and gas, mining, vehicle manufacturing, textiles, footwear, food processing and tourism',
            'Minyak dan gas bumi, pertambangan, industri kendaraan bermotor, tekstil, alas kaki, pengolahan pangan, dan pariwisata'),
        'resources': (
            'Nickel, tin, bauxite, copper, gold, coal, oil, natural gas and timber',
            'Nikel, timah, bauksit, tembaga, emas, batu bara, minyak bumi, gas alam, dan kayu'),
        'why': (
            'Major shipping routes between the Indian and Pacific oceans pass through the archipelago. Indonesia also supplied an estimated 62% of the world’s mined nickel in 2024, according to the US Geological Survey.',
            'Jalur pelayaran utama antara Samudra Hindia dan Pasifik melewati kepulauan Indonesia. Menurut perkiraan USGS, Indonesia juga menyumbang 62% produksi nikel tambang dunia pada 2024.'),
        'relations': (
            'Indonesia participates in ASEAN and the G20. In 2023, China was its largest export market and its largest source of imports. Other major export destinations included the United States, India and Japan.',
            'Indonesia berpartisipasi dalam ASEAN dan G20. Pada 2023, Tiongkok merupakan pasar ekspor terbesar sekaligus negara asal impor terbesar Indonesia. Amerika Serikat, India, dan Jepang juga menjadi tujuan utama ekspor Indonesia.'),
        'developments': (
            'To encourage processing at home, Indonesia banned exports of nickel ore in 2020 and bauxite in 2023. In 2022 it approved plans to move the capital from Jakarta to Nusantara on Borneo. Construction was still under way in 2024.',
            'Untuk mendorong pengolahan di dalam negeri, Indonesia melarang ekspor bijih nikel pada 2020 dan bauksit pada 2023. Pada 2022, Indonesia menyetujui rencana pemindahan ibu kota dari Jakarta ke Nusantara di Kalimantan. Pembangunan masih berlangsung pada 2024.'),
    }
    for key, (en, ind) in fields.items():
        p[key], p[key + 'Id'] = en, ind
    milestones = [
        ('1942', 'Japanese forces occupied the islands during the Second World War.',
         'Pasukan Jepang menduduki wilayah Indonesia pada masa Perang Dunia II.', factbook),
        ('1945', 'Indonesia proclaimed independence on 17 August. Its constitution took effect the next day.',
         'Indonesia memproklamasikan kemerdekaan pada 17 Agustus. UUD 1945 mulai berlaku sehari kemudian.', factbook),
        ('1949', 'After armed conflict and negotiations mediated by the UN, the Netherlands agreed to transfer sovereignty.',
         'Setelah konflik bersenjata dan perundingan dengan mediasi PBB, Belanda menyetujui penyerahan kedaulatan.', factbook),
        ('1950', 'The UN General Assembly voted on 28 September to admit Indonesia.',
         'Pada 28 September, Majelis Umum PBB menerima Indonesia sebagai anggota.', admission),
        ('1998', 'Street protests brought President Suharto’s New Order government to an end.',
         'Gelombang demonstrasi mengakhiri pemerintahan Orde Baru di bawah Presiden Soeharto.', factbook),
        ('2004', 'Indonesians elected their president directly for the first time.',
         'Rakyat Indonesia untuk pertama kalinya memilih presiden secara langsung.', factbook),
        ('2005', 'A political settlement ended the armed separatist conflict in Aceh.',
         'Kesepakatan politik mengakhiri konflik bersenjata di Aceh.', factbook),
        ('2024', 'Prabowo Subianto and Gibran Rakabuming Raka were inaugurated as president and vice president on 20 October.',
         'Prabowo Subianto dan Gibran Rakabuming Raka dilantik sebagai presiden dan wakil presiden pada 20 Oktober.', cabinet),
    ]
    p['history'] = [dict(event(year, en, url), textId=ind) for year, en, ind, url in milestones]


# Geographic context, paraphrased from Geography / Geography - note.
CONTEXT = {
    'ARE': 'The Emirates face the southern approaches to the Strait of Hormuz, a transit route for crude oil.',
    'ARG': 'Several routes between the South Atlantic and South Pacific pass near Argentina, including the Beagle Channel and Drake Passage.',
    'AUS': 'The Great Dividing Range forms a watershed in eastern Australia. Rivers run from its crest in all four directions.',
    'BGD': 'The Ganges and Jamuna meet here before joining the Meghna on the way to the Bay of Bengal. Their deltas cover much of Bangladesh.',
    'BRA': 'Brazil shares a border with every other country in South America except Chile and Ecuador. Most of the Pantanal wetland lies within Brazil.',
    'CAN': 'Despite Canada’s vast northern territory, most Canadians live within 160 km of the US border.',
    'CHL': 'Chile stretches across 39 degrees of latitude along the Pacific Ring of Fire.',
    'CHN': 'China and Nepal share the summit of Mount Everest, the highest point above sea level on Earth.',
    'COD': 'The equator crosses a country whose central river basin and eastern highlands support dense tropical forests.',
    'DEU': 'The Rhine, Elbe and Weser flow north, but the Danube begins in the Black Forest and runs east.',
    'EGY': 'The Sinai Peninsula links Africa to Asia by land. The Suez Canal gives ships a route between the Mediterranean and the Indian Ocean.',
    'ESP': 'Spain sits on the approaches to the Strait of Gibraltar.',
    'ETH': 'Lake Tana in northwestern Ethiopia feeds the Blue Nile, a major source of water for the Nile.',
    'FRA': 'Most major French rivers drain toward the Atlantic. The Rhône takes a different course south to the Mediterranean.',
    'GBR': 'The Channel Tunnel connects Britain to France under a stretch of water near major North Atlantic shipping lanes.',
    'IND': 'India lies close to Indian Ocean trade routes. At its northern edge, the border with Nepal crosses Kanchenjunga.',
    'IRN': 'Iran borders both the Persian Gulf and the Strait of Hormuz.',
    'ITA': 'The peninsula projects into the central Mediterranean, near maritime and air routes into Western Europe.',
    'JPN': 'Of Japan’s four main islands, Honshu has the most land and the most people. Tokyo is on Honshu.',
    'KEN': 'The highlands form a major agricultural region. Mount Kenya rises here to the second-highest summit in Africa.',
    'KOR': 'South Korea faces the Korea Strait. Thousands of smaller islands lie off its southern and western coasts.',
    'MEX': 'Mexico shares a land border with the United States and lies on the Pacific Ring of Fire.',
    'MYS': 'Malaysia faces both the Strait of Malacca and the southern South China Sea.',
    'NGA': 'The Niger River crosses Nigeria from the northwest through forest and swamps to its delta on the Gulf of Guinea.',
    'NLD': 'The Rhine, Meuse and Scheldt reach the sea here. Roughly a quarter of the Netherlands lies below sea level.',
    'NZL': 'The Southern Alps run along the length of South Island, the larger of New Zealand’s two main islands.',
    'OMN': 'The Musandam Peninsula lies apart from the rest of Oman, on the Strait of Hormuz.',
    'PAK': 'The Khyber and Bolan passes have long provided routes between Central Asia and the Indian subcontinent.',
    'PAN': 'The isthmus joins North and South America by land. The Panama Canal connects Atlantic and Pacific shipping through the Caribbean.',
    'PHL': 'The Philippine islands lie on both the Pacific typhoon belt and the volcanic Ring of Fire.',
    'QAT': 'Qatar’s peninsula extends into the central Persian Gulf close to major petroleum deposits.',
    'RUS': 'Across much of Russia, the soil, cold climate or lack of rainfall limit farming despite the country’s size.',
    'SAU': 'Saudi Arabia has outlets for oil shipments on two coasts, the Persian Gulf and the Red Sea.',
    'SGP': 'Southeast Asian shipping routes converge around Singapore. Land reclamation has reshaped its smaller islands.',
    'THA': 'The overland route from mainland Southeast Asia to peninsular Malaysia and Singapore runs through Thailand.',
    'TUR': 'The Bosporus, Sea of Marmara and Dardanelles form a continuous shipping route from the Black Sea to the Aegean.',
    'TZA': 'Kilimanjaro rises to Africa’s highest point and is one of the few places on the continent with glaciers.',
    'USA': 'The western US coast and southern Alaska lie along the Pacific Ring of Fire, a belt of volcanoes and earthquakes.',
    'VNM': 'Vietnam runs about 1,650 km from north to south but narrows to just 50 km across.',
    'ZAF': 'South Africa entirely surrounds Lesotho and borders Eswatini on most sides.',
}


def build(source):
    paths = {Path(p).stem: p for p in source.namelist() if re.search(r'/[a-z]{2}\.json$', p)}

    def citation(key, place=''):
        label = 'CIA · The World Factbook · ' + ('pre-2021 archive' if key == 'wi' else 'Jan 2026 archive')
        path = paths[key].split('/', 1)[1]
        return {'label': label + place, 'url': f'https://raw.githubusercontent.com/factbook/factbook.json/{REV}/{path}'}

    result = {}
    for pair in CROSSWALK.split():
        code, key = pair.split(':')
        record = json.loads(source.read(paths[key]))
        p = geography(code, record)
        if code in CONTEXT:
            p['why'] = CONTEXT[code]
        p.update(institutions(code, record))
        p.update(economy(code, record))
        p['sources'] = [citation(key)]
        p['history'] = history(code, record, p['sources'][0]['url'])
        leaders = offices(code, record, p['sources'][0]['url'])
        if leaders:
            p['leaders'] = leaders
        result[code] = p

    indonesia(result['IDN'])

    result['IOA'] = {
        'region': 'Indian Ocean, south and southwest of Indonesia',
        'terrain': 'Cliffs rise to a plateau on Christmas Island. The Cocos (Keeling) Islands are low coral atolls.',
        'sources': [citation('kt', ' · Christmas Island'), citation('ck', ' · Cocos (Keeling) Islands')],
    }
    result['PSE'] = {
        'region': 'Middle East',
        'terrain': 'In the West Bank, hills descend east to the Jordan Valley. The Gaza Strip lies on a sandy Mediterranean coastal plain.',
        'sources': [citation('we', ' · West Bank'), citation('gz', ' · Gaza Strip')],
    }
    result['ALA'] = {
        'region': 'Off the southwest coast of Finland',
        'capital': 'Mariehamn', 'government': 'Autonomous region of Finland',
        'terrain': 'An archipelago of more than 6,700 islands, only about 60 of them inhabited.',
        'sources': [{'label': 'Ministry for Foreign Affairs of Finland · Åland', 'url': ALAND}],
    }
    result['KAS'] = {
        'region': 'Karakoram mountains, Central Asia',
        'terrain': 'Siachen is a 75 km glacier above the tree line. Stripes of rock debris trace the flow of ice.',
        'sources': [{'label': 'NASA Earth Observatory · March 2024', 'url': SIACHEN}],
    }
    result['IOA']['history'] = [
        event('1955', 'The UK transferred the Cocos (Keeling) Islands to Australia.', citation('ck')['url']),
        event('1958', 'Christmas Island came under Australian sovereignty.', citation('kt')['url']),
    ]
    result['PSE']['history'] = [
        event('1967', 'Israel captured the West Bank and Gaza Strip in the Six-Day War.', citation('we')['url']),
        event('1993', 'The Oslo agreements began a process of transferring some civilian and security responsibilities to the Palestinian Authority.', citation('gz')['url']),
    ]
    result['ALA']['history'] = [
        event('1921', 'The League of Nations recognized Finnish sovereignty over Åland with guarantees of local self-government and Swedish culture.', ALAND),
    ]
    result['KAS']['history'] = [
        event('2023', 'An astronaut photographed Siachen from orbit, showing four tributary glaciers feeding the main ice flow.', SIACHEN),
    ]
    return result


if __name__ == '__main__':
    with archive(sys.argv[1]) as source:
        profiles = build(source)
    output = json.dumps(profiles, ensure_ascii=False, sort_keys=True, separators=(',', ':')) + '\n'
    (ROOT / 'atlas/places.json').write_bytes(output.encode())
