"""Reproduce the reviewed public indicators snapshot. See docs/indicators.md."""
import argparse
from concurrent.futures import ThreadPoolExecutor
import csv
import hashlib
import json
from tempfile import NamedTemporaryFile
from io import BytesIO, StringIO
from pathlib import Path
import runpy
from urllib.request import build_opener
from xml.etree import ElementTree
from zipfile import ZipFile

ROOT = Path(__file__).resolve().parents[1]
# Share the atlas identity, JSON and HTTP guards without changing the existing WDI pack.
wdi = runpy.run_path(str(ROOT / "scripts/refresh-wdi.py"))
YEARS = wdi["YEARS"]
require = wdi["require"]


def select(records, names, upper):
    rows, world = {}, {}
    for code, year, value in records:
        if year not in YEARS or value is None or (code != "WLD" and code not in names):
            continue
        require(type(value) in (float, int) and 0 <= value <= upper, f"{code}: invalid value")
        target = world if code == "WLD" else rows.setdefault(names[code], {})
        require(year not in target, f"{code}: duplicate year {year}")
        target[year] = value
    years = sorted(set().union(*rows.values()))
    require(years and set(world) <= set(years), "Incomplete local series")
    rows = {name: dict(sorted(row.items())) for name, row in sorted(rows.items())}
    return rows, dict(sorted(world.items())), years

# Reviewed SHA-256 of parsed API envelopes (metadata, observations). No automatic repinning.
REVIEWED = {
    "AG.YLD.CREL.KG": (
        "421eea64dadaae8241252da357a85a545b2992675f7018638d13944a99d0a23e",
        "112c2beb4f0fbc165921f81cbb6316edfa444db2fbee8766f3af2c3a8b549808",
    ),
    "AG.LND.AGRI.ZS": (
        "0368362d2e5b4b2074ed593ede4bd304b540c662ff21af190e3cf847f3d91e8d",
        "47f8fe5c8cdddee174eb4c958d3ce98e792a37ce7a8463f6691d16b2847f5e52",
    ),
    "AG.LND.FRST.ZS": (
        "37227cc00e9d01395aed69e91e20aea3f1682829255638c841421cba73a63002",
        "9fe44559269d5153e761b9d9dbf9e4c72bfe5eeccdb47c1a4d38d15b11eeedc4",
    ),
    "EG.ELC.ACCS.ZS": (
        "72bafaec0a76191ef12a5ce80020c4d5adb2842cc2cbce40cd0ba16cc9e9409c",
        "4bcb2cbe8ba20f0c486b10dc61711f79cd3d0716c1a3255ab9dfd8089783b854",
    ),
    "NE.IMP.GNFS.ZS": (
        "af70bb450ba5eb40eb4561009cd5dcb60974569089bfebcd9376903d78f7f5e9",
        "623b6c92a87c9c6dfecbb9a9a1264f9623ab5b7ddb161d394477f928e2194c60",
    ),
    "NE.EXP.GNFS.ZS": (
        "9ac90bca22a2d21941d5566904bf49f54a32048f9d6f4b1797879f16369b5a41",
        "154cd661b59a14dbb40c21261f63344f9e37634c00dab9b7f12825f6e24efa0c",
    ),
    "SI.POV.DDAY": (
        "b6efba69407dbea6b7b4ae6ecee6dd0b2ed925fb92b7102bfc37641a2f274f52",
        "d0bb11e287648222c166302171a5f39b562ac321258c0ffa1f9a2c8ccb40072e",
    ),
    "SI.POV.GINI": (
        "b735cde0fb8bbcd01c604ca9d0558ee0ee58a9e89f2003270cab666ce866b805",
        "4ffb2cd66556289c12d6737c5a72d1380309b8f4bafa06b65ea6d1476845717a",
    ),
    "HD_HCIP_EDUC_TO": (
        "2b8991d37db37a0a47b76de9c72b62b9563e024dd6ab45d5a294ae4e6ce6b4cc",
        "53a9d098db86a503c76ec679c7f3fe67a880b92f50089b45527b966a5f2a0665",
    ),
    "HD_HCIP_HLTH_TO": (
        "e0571dc96a268f5524b1cb9f28e5166542acbf60f394e60898aa6ec1056c66b8",
        "4447ea4225880a539b14f0d5a047c919db68ce1f9f184c5afa436da31c95d939",
    ),
    "SM.POP.RHCR.EA": (
        "d3eff754132bdcf5b307810f4f3d5aff028f057698206339848383c86c5df092",
        "451e4b09066b94c2c109636cd64e9a934ae5dedba7a0976a211bd6e15d1ea8ae",
    ),
    "SM.POP.RHCR.EO": (
        "fe733978810675a7f27578cf116aa95c2464add860dae9118fb678eae78e6eb5",
        "023684861029ff1e4d398209be56a4e6658f084f5788dd5e3839df7632b9f7d6",
    ),
    "internet": (
        "d192175374679365b6dd97ac7b309c985946f82351c21265918d07fc98703cae",
        "8bc02ef0d1eb7899409ba17189708d5cfee6b11e4fff94a64b522889a44d5694",
    ),
    "con1": (
        "8c8753686b1001b23f10cd7c923e665b1497d318a423197aef79939f8e53c1c8",
        "0e5223badbc77e5d700c6fad4763832eeefff4aaafa4e12849e6daab5826c857",
    ),
    "fin22d": (
        "4ce9e406edfbab732709164901ac294934e50254dd12d388ecc2150ac762cb18",
        "fb4e7622b6278894461ca8e0835f923aecf0e952499298f6424c29adfea8a9fd",
    ),
}
CC = "https://creativecommons.org/licenses/by/4.0/"
FAO = "FAO. 2026. FAOSTAT: Land Use. Accessed 26 December 2026. https://www.fao.org/faostat/en/#data/RL"
ACCOUNTS = "national statistical offices, central banks and World Bank staff estimates"
PIP = "World Bank Poverty and Inequality Platform (national survey data, including Luxembourg Income Study)"
HCI = "World Bank Human Capital Project, staff calculations"
UNHCR = "UNHCR, Refugee Population Statistics Database"
FINDEX = "World Bank. 2025. The Global Findex Database 2025: Data Download and Documentation. https://globalfindex.worldbank.org"
# Slug, title, group, unit, maximum, definition and attribution. Trade ratios can exceed 100%.
BANK = {
    "AG.YLD.CREL.KG": ("cereal-yield", "Cereal yield", "Food", "kg/ha", 100000,
        "Dry cereal grain harvested per hectare, not the total food supply. Excludes crops cut for forage.",
        "FAO. 2025. FAOSTAT: Crops and livestock products. Accessed 26 December 2026. https://www.fao.org/faostat/en/#data/QCL"),
    "AG.LND.AGRI.ZS": ("agricultural-land", "Agricultural land", "Food", "%", 100,
        "Share of land used for arable farming, permanent crops or permanent pasture.", FAO),
    "AG.LND.FRST.ZS": ("forest-area", "Forest cover", "Environment", "%", 100,
        "Share of land covered by natural or planted forest. Excludes orchards and urban parks.", FAO),
    "EG.ELC.ACCS.ZS": ("electricity-access", "Access to electricity", "Energy", "%", 100,
        "Share of the population with access to electricity. This does not measure reliability or hours of supply.",
        "World Bank, SDG 7.1.1 Electrification Dataset (ESMAP)"),
    "NE.IMP.GNFS.ZS": ("imports", "Imports as a share of GDP", "Economy", "%", 1000,
        "Goods and services bought from nonresidents relative to GDP. This ratio can exceed 100%.", ACCOUNTS),
    "NE.EXP.GNFS.ZS": ("exports", "Exports as a share of GDP", "Economy", "%", 1000,
        "Goods and services sold to nonresidents relative to GDP. This ratio can exceed 100%.", ACCOUNTS),
    "SI.POV.DDAY": ("extreme-poverty", "Extreme poverty", "People", "%", 100,
        "Share of people living on less than $3.00 a day per person at 2021 purchasing power parity. Not a national poverty line.", PIP),
    "SI.POV.GINI": ("gini", "Income or consumption inequality", "People", "Gini points", 100,
        "Gini index from 0 (equal distribution) to 100 (maximum inequality). Surveys can measure income or consumption.", PIP),
    "HD_HCIP_EDUC_TO": ("education-score", "Education score · HCI+", "People", "points", 188,
        "World Bank education score from 0 to 188 combining expected schooling, learning outcomes and tertiary completion. Not an enrollment rate.", HCI),
    "HD_HCIP_HLTH_TO": ("health-score", "Health score · HCI+", "Health", "points", 50,
        "World Bank health score from 0 to 50 reflecting survival to working age and early physical growth. Not a rating of hospitals.", HCI),
    "SM.POP.RHCR.EA": ("refugees-hosted", "Refugees by place of asylum", "Geopolitics", "people", 10**9,
        "People under the UNHCR refugee mandate, including people in refugee-like situations, by place of asylum. Not annual arrivals.", UNHCR),
    "SM.POP.RHCR.EO": ("refugees-origin", "Refugees by place of origin", "Geopolitics", "people", 10**9,
        "People under the UNHCR refugee mandate, including people in refugee-like situations, by place of origin. Not total migration.", UNHCR),
    "internet": ("internet-use", "Internet use · age 15+", "Technology", "%", 100,
        "Share of respondents aged 15 or older who used the internet in the previous three months.", FINDEX),
    "con1": ("mobile-ownership", "Mobile phone ownership · age 15+", "Technology", "%", 100,
        "Share of respondents aged 15 or older who own a mobile phone they use for personal calls. Not a count of subscriptions.", FINDEX),
    "fin22d": ("medical-borrowing", "Borrowing for healthcare · age 15+", "Health", "%", 100,
        "Share of respondents aged 15 or older who borrowed money for health or medical needs in the past year. Not total health spending.", FINDEX),
}


def bank(code, names, fetch=wdi["fetch"]):
    slug, title, group, unit, limit, definition, provider = BANK[code]
    survey = provider == FINDEX
    source = "28" if survey else "2"
    api = wdi["API"]
    metadata = f"{api}sources/{source}/series/{code}/metadata?format=json"
    url = f"{api}country/all/indicator/{code}?source={source}&date=2016:2025&format=json&per_page=5000"
    meta = fetch(metadata)
    expected_meta, expected_data = REVIEWED[code]
    require(wdi["digest"](meta) == expected_meta, f"{code}: metadata review needed")
    series = meta["source"][0]
    var = series["concept"][0]["variable"][0]
    fields = {i["id"]: i["value"] for i in var["metatype"]}
    require(series["id"] == source and var["id"] == code and fields["License_Type"] == "CC BY-4.0"
            and fields["License_URL"] == "https://datacatalog.worldbank.org/public-licenses#cc-by"
            and fields["Dataset"] == ("Global Findex" if survey else "WB_WDI"), f"{code}: source or license")
    page = fetch(url)
    require(wdi["digest"](page) == expected_data, f"{code}: observation review needed")
    header, records = page
    require(header["page"] == header["pages"] == 1 and header["sourceid"] == source
            and len(records) == header["total"] == (1044 if survey else 2660), f"{code}: incomplete page")
    cells = []
    for r in records:
        require(r["indicator"] == {"id": code, "value": fields["IndicatorName"]}
                and r["unit"] == r["obs_status"] == "", f"{code}: wrong indicator or flags")
        country = r["country"]["id"] if survey else r["countryiso3code"]
        if unit == "people" and r["value"] is not None:
            require(type(r["value"]) is int, f"{code}: fractional count")
        cells.append((country, r["date"], r["value"]))
    rows, world, years = select(cells, names, limit)
    dataset = "Global Findex Database" if survey else "World Development Indicators"
    scope = f"{dataset}, release {header['lastupdated']}. Missing observations are not zero."
    if survey:
        scope += " Survey years only; coverage varies."
    if provider == PIP:
        scope += " Survey methods differ. Compare cautiously across countries and years."
    if provider == UNHCR:
        scope += " Reporting varies. Asylum and origin totals differ; do not add them."
    if set(world) != set(years):
        scope += " World data are incomplete." if world else " No world figure reported."
    topic = dict(id=slug, title=title, group=group, unit=unit, years=years, definition=definition,
                 rows=rows, world=world, source=f"World Bank · {dataset}", url=metadata,
                 terms=wdi["TERMS"], code=code, additive=False, scope=scope,
                 credit=f"The World Bank: {dataset}: {provider}. CC BY 4.0 with World Bank dataset terms. "
                        "Selected and reformatted by Worlens.")
    if provider == PIP:
        topic["rankable"] = False
    return topic

EMBER_URL = "https://files.ember-energy.org/public-downloads/generation/outputs/release_generation_yearly_global.csv"
EMBER_SHA = "130295933e12e7918c64a998b71aef07e7c139d470b1c0f520a937a1767b3f81"
ENERGY = {
    "electricity": ("Electricity generation", "Total generation",
        "Electricity produced from all sources, not consumption or installed capacity."),
    "renewables": ("Renewable electricity", "Renewables",
        "Electricity from renewables including hydro, wind, solar and bioenergy. Excludes nuclear power."),
    "solar": ("Solar electricity", "Solar",
        "Electricity generated from sunlight. A subset of renewable generation, not panel capacity."),
    "power-intensity": ("Emissions intensity of electricity", "Total generation",
        "Estimated lifecycle greenhouse gas emissions per kilowatt-hour of electricity generated. Not economy-wide emissions."),
}


def reviewed_file(url, sha, raw):
    if raw is None:
        with build_opener(wdi["NoRedirect"]()).open(url, timeout=60) as response:
            require(response.status == 200 and response.url == url, "Unexpected download response")
            raw = response.read(20_000_001)
    require(len(raw) <= 20_000_000 and hashlib.sha256(raw).hexdigest() == sha,
            f"Review changed source: {url}")
    return raw


def energy(names, raw=None):
    content = reviewed_file(EMBER_URL, EMBER_SHA, raw)
    cells = {key: [] for key in ENERGY}
    for r in csv.DictReader(StringIO(content.decode("utf-8-sig")), strict=True):
        if r["Year"] not in YEARS:
            continue
        if r["Area type"] == "Country or economy":
            code = r["ISO 3 code"]
        elif r["Area"] == "World" and r["Area type"] == "Region" and not r["ISO 3 code"]:
            code = "WLD"
        else:
            continue
        for key, (_, fuel, _) in ENERGY.items():
            if r["Electricity source"] != fuel:
                continue
            column = "Emissions intensity (gCO2e/kWh)" if key == "power-intensity" else "Generation (TWh)"
            if r[column]:
                cells[key].append((code, r["Year"], float(r[column])))
    topics = []
    for key, (title, fuel, definition) in ENERGY.items():
        intensity = key == "power-intensity"
        rows, world, years = select(cells[key], names, 5000 if intensity else 100000)
        require(set(world) == set(YEARS) and len(rows) >= 190, f"{key}: incomplete coverage")
        topics.append(dict(id=key, title=title, group="Environment" if intensity else "Energy",
                           unit="g CO₂e/kWh" if intensity else "TWh", years=years, definition=definition,
                           rows=rows, world=world, source="Ember · Yearly Electricity Data",
                           url="https://ember-energy.org/data/yearly-electricity-data/", terms=CC,
                           code="Ember: " + fuel + (" / intensity" if intensity else " / generation"),
                           additive=not intensity,
                           scope="December 2026 extract. Includes estimates. Coverage varies by year; world figures come from Ember.",
                           credit="Yearly Electricity Data, Ember. CC BY 4.0. Selected and reformatted by Worlens."))
    return topics

OMB_URL = "https://www.whitehouse.gov/wp-content/uploads/2026/04/hist03z2_fy2027.xlsx"
OMB_SHA = "78100f3efb1a6b08d675b24af173a57359e47dce103a2f1499d905a4bbba06ce"


def military(names, raw=None):
    # Pin before reading the ZIP/XML; never parse arbitrary workbooks or evaluate formulas.
    content = reviewed_file(OMB_URL, OMB_SHA, raw)
    with ZipFile(BytesIO(content)) as book:
        strings = [node.findtext("{*}t") for node in ElementTree.fromstring(book.read("xl/sharedStrings.xml"))]
        sheet = ElementTree.fromstring(book.read("xl/worksheets/sheet1.xml"))
    cells = {}
    for node in sheet.findall(".//{*}c"):
        value = node.findtext("{*}v")
        cells[node.get("r")] = strings[int(value)] if node.get("t") == "s" else value
    require(cells["A2"] == "(in millions of dollars)"
            and cells["A13"] == "051 Subtotal, Department of Defense-Military"
            and cells["BO3"] == "2026 estimate", "Review OMB table structure")
    values = {}
    for column, year in zip("EFGHIJKLMN", YEARS, strict=True):
        require(cells[f"B{column}3"] == year, "Unexpected OMB fiscal year")
        value = float(cells[f"B{column}13"])
        require(value.is_integer() and 0 < value < 10**7, "Invalid OMB subtotal")
        values[year] = int(value)
    return dict(id="us-military-outlays", title="Military expenditure · US DoD", group="Geopolitics",
                unit="million USD", rows={names["USA"]: values}, years=list(YEARS), world={},
                definition="US Department of Defense military outlays by fiscal year, in current dollars. Excludes atomic energy defense and other defense-related activities.",
                source="US Office of Management and Budget · Table 3.2",
                url="https://www.whitehouse.gov/omb/information-resources/budget/historical-tables/",
                terms="https://www.whitehouse.gov/copyright/", code="OMB 3.2 / 051",
                credit="US Office of Management and Budget, FY 2027 Historical Tables. US government work, public domain in the US. Selected and reformatted by Worlens.",
                scope="United States only. Actual federal outlays under subfunction 051, not budget authority or a global comparison.",
                additive=False, rankable=False)

def build():
    names = wdi["geography"]()
    require(wdi["digest"](names) == wdi["MAP"], "Review map identities")
    require(BANK.keys() == REVIEWED.keys(), "Missing indicator review")
    with ThreadPoolExecutor(max_workers=4) as pool:
        topics = list(pool.map(lambda code: bank(code, names), BANK))
    topics.extend(energy(names))
    topics.append(military(names))
    catalog = {topic["id"]: topic for topic in topics}
    require(len(catalog) == len(topics), "Duplicate topic")
    return catalog


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="compare every field against live sources without writing")
    args = parser.parse_args()
    pack = build()
    revisions = save(pack, ROOT / "atlas/indicators.json", args.check)
    print(len(pack), "topics;", revisions, "revised observations")
    for key, topic in pack.items():
        print(key, len(topic["rows"]), "places;", sum(map(len, topic["rows"].values())),
              "local values;", len(topic["world"]), "world values; latest local", topic["years"][-1])


def save(pack, target, check):
    previous = wdi["decode"](target.read_bytes()) if target.exists() else {}
    revisions = 0
    for key, old in previous.items():
        current = pack.get(key)
        require(current and all(old[k] == current[k] for k in ("id", "code", "unit", "additive")),
                f"{key}: lost or changed measure")
        for name, row in [(None, old["world"]), *old["rows"].items()]:
            new = current["world"] if name is None else current["rows"].get(name, {})
            require(row.keys() <= new.keys(), f"{key}: lost history for {name or 'world'}")
            revisions += sum(new[y] != value for y, value in row.items())
    raw = (json.dumps(pack, ensure_ascii=False, separators=(",", ":"), allow_nan=False) + "\n").encode()
    if check:
        require(target.read_bytes() == raw, "Snapshot differs from live build")
    else:
        with NamedTemporaryFile(dir=target.parent, delete=False) as handle:
            tmp = Path(handle.name)
            try:
                handle.write(raw)
                handle.close()
                tmp.chmod(0o644)
                tmp.replace(target)
            finally:
                tmp.unlink(missing_ok=True)
    return revisions


if __name__ == "__main__":
    main()
