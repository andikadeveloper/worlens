"""Refresh selected, rights-reviewed World Development Indicators (see docs/wdi.md)."""
import argparse
from datetime import date, datetime, timezone
from tempfile import NamedTemporaryFile
from pathlib import Path
import hashlib
import json
import math
import re
from urllib.request import HTTPRedirectHandler, build_opener

ROOT = Path(__file__).resolve().parents[1]


def require(ok, message):
    if not ok:
        raise ValueError(message)


def geography():
    path = ROOT / "node_modules/@cublya/world-atlas/countries-50m.json"
    shapes = json.loads(path.read_bytes())["objects"]["countries"]["geometries"]
    names = {}
    for shape in shapes:
        props = shape["properties"]
        code = props.get("isoA3") or props["adm0A3"]
        name = props["name"]
        require(re.fullmatch("[A-Z]{3}", code) and code not in names and name
                and name not in names.values(), "Ambiguous map identity")
        names[code] = name
    require(len(names) == 239 and "WLD" not in names, "Unexpected atlas")
    return names


def decode(raw):
    def unique(pairs):
        data = dict(pairs)
        require(len(data) == len(pairs), "Duplicate JSON key")
        return data

    def number(token):
        value = float(token)
        require(math.isfinite(value), "Non-finite number")
        return value

    return json.loads(raw.decode("utf-8-sig"), object_pairs_hook=unique,
                      parse_constant=number, parse_float=number)


# Review the entire source block (including free-text notices) before changing any pin.
REVIEWED = {
    "NY.GDP.DEFL.KD.ZG": "a095b59f84cccc4a19600d98c71bb4ed796a1d1577b1137833cc6739a6d9a687",
    "SP.POP.TOTL": "aadfe98e190c97e9a204e66187c07c642cf319c647cdf291ca4ee3cc92bad8ad",
    "SP.POP.GROW": "6fcb358cadff9cfce753ff518aa750626a93258004c4b93864be1d78c5cb1da9",
    "EN.POP.DNST": "e5b07dc744d8b7a2bfa6e7b40cec462011965d405f18507b0f9b7cac4367d1b0",
    "SM.POP.NETM": "a3c43a8aabcfeee2c6d31d6f728b3ed9edded0c2edfa9c8e6d88275816e1318a",
    "NY.GDP.MKTP.CD": "3eb85ada531acf5d5cd5e0f9c4f399b3475288cd51c91e77e6d1740b4c680269",
    "NY.GDP.PCAP.CD": "807446ae7d58a7131a9173796c49c3617d59b0df40c2fcf543e34fb12c4855df",
    "NY.GDP.MKTP.KD.ZG": "24d39fb1c2fcf14cc2bf5484f953af8997ec630c3dbd985f9bcc605d675c0d76"
}


def digest(obj):
    return hashlib.sha256(json.dumps(obj, sort_keys=True).encode()).hexdigest()


def check_metadata(code, meta):
    require(isinstance(meta, dict) and meta.get("page") == meta.get("pages") == 1
            and set(meta) == {"page", "pages", "per_page", "total", "source"}
            and meta["per_page"] == "5000"
            and all(type(meta[k]) is int for k in ("page", "pages", "total")),
            f"{code}: unexpected metadata response")
    source, = meta["source"]
    concept, = source["concept"]
    var, = concept["variable"]
    require(source["id"] == "2" and source["name"] == "World Development Indicators"
            and concept["id"] == "Series" and var["id"] == code, f"{code}: wrong series")
    fields = {item["id"]: item["value"] for item in var["metatype"]}
    require(len(fields) == len(var["metatype"]) == meta["total"]
            and fields.get("License_Type") == "CC BY-4.0"
            and fields.get("License_URL") == "https://datacatalog.worldbank.org/public-licenses#cc-by"
            and fields.get("Dataset") == "WB_WDI" and fields.get("Periodicity") == "Annual",
            f"{code}: license or dataset changed")
    require(digest(meta["source"]) == REVIEWED.get(code), f"{code}: review changed metadata")


YEARS = tuple(str(y) for y in range(2016, 2026))
LABELS = {
    "NY.GDP.DEFL.KD.ZG": "Inflation, GDP deflator (annual %)",
    "SP.POP.TOTL": "Population, total",
    "SP.POP.GROW": "Population growth (annual %)",
    "EN.POP.DNST": "Population density (people per sq. km of land area)",
    "SM.POP.NETM": "Net migration",
    "NY.GDP.MKTP.CD": "GDP (current US$)",
    "NY.GDP.PCAP.CD": "GDP per capita (current US$)",
    "NY.GDP.MKTP.KD.ZG": "GDP growth (annual %)",
}


def observation(code, obs):
    require(isinstance(obs, dict) and set(obs) == {
        "indicator", "country", "countryiso3code", "date", "value", "unit", "obs_status", "decimal"
    }, f"{code}: unexpected observation schema")
    require(obs["indicator"] == {"id": code, "value": LABELS[code]}
            and obs["date"] in YEARS and obs["unit"] == obs["obs_status"] == ""
            and type(obs["decimal"]) is int
            and obs["decimal"] == int(code in ("SP.POP.GROW", "NY.GDP.PCAP.CD", "NY.GDP.MKTP.KD.ZG", "NY.GDP.DEFL.KD.ZG")),
            f"{code}: wrong indicator, year, unit or status")
    iso, country = obs["countryiso3code"], obs["country"]
    require(isinstance(country, dict) and set(country) == {"id", "value"}
            and isinstance(iso, str) and (iso == "" or re.fullmatch("[A-Z]{3}", iso))
            and isinstance(country["id"], str) and isinstance(country["value"], str),
            f"{code}: invalid country")
    key = (iso, country["id"], country["value"])
    if iso == "WLD":
        require(key == ("WLD", "1W", "World"), "Wrong world identity")
    value = obs["value"]
    if value is not None:
        require(type(value) in (float, int) and abs(value) <= 2**53 - 1 and math.isfinite(value),
                f"{code}: invalid observation value")
        if code in ("SP.POP.TOTL", "SM.POP.NETM"):
            require(type(value) is int, f"{code}: fractional count")
        if code in ("SP.POP.TOTL", "EN.POP.DNST", "NY.GDP.MKTP.CD", "NY.GDP.PCAP.CD"):
            require(value > 0, f"{code}: expected positive level")
    return key, obs["date"], value


# Pinned identities include all aggregates (five have an empty countryiso3code).
IDENTITIES = "d961010e3465e6672050c5db0b73ed5ae1f5e4e78b9c1c69011e4d80a40d985d"
MAP = "295cbbd6bd1aec1a5d044fd07dbfdc861ba5173accbb781ec6718855c8d56059"


def series(code, payload, names):
    require(isinstance(payload, list) and len(payload) == 2, f"{code}: missing page")
    header, records = payload
    require(isinstance(records, list) and len(records) == 266 * len(YEARS), f"{code}: partial page")
    require(isinstance(header, dict) and isinstance(header.get("lastupdated"), str),
            f"{code}: invalid header")
    vintage = header["lastupdated"]
    require(header == {"page": 1, "pages": 1, "per_page": 5000, "total": len(records),
                       "sourceid": "2", "lastupdated": vintage}
            and all(type(header[k]) is int for k in ("page", "pages", "total", "per_page"))
            and re.fullmatch(r"\d{4}-\d{2}-\d{2}", vintage)
            and date(2026, 12, 16) <= date.fromisoformat(vintage) <= datetime.now(timezone.utc).date(),
            f"{code}: wrong header or stale release")
    grid = {}
    for record in records:
        key, year, value = observation(code, record)
        cells = grid.setdefault(key, {})
        require(year not in cells, f"{code}: duplicate observation")
        cells[year] = value
    require(digest(sorted(grid)) == IDENTITIES and digest(names) == MAP,
            f"{code}: review changed identities")
    rows = {}
    world = {}
    for (iso, _, _), cells in sorted(grid.items()):
        values = {y: cells[y] for y in YEARS if cells[y] is not None}
        if iso == "WLD":
            world = values
        elif iso in names and values:
            rows[names[iso]] = values
    return vintage, world, rows


API = "https://api.worldbank.org/v2/"


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        raise ValueError("Unexpected World Bank redirect")


def response_json(response, url):
    require(response.status == 200 and response.url == url
            and response.headers.get_content_type() == "application/json", "Unexpected HTTP response")
    data = response.read(2_000_001)
    require(len(data) <= 2_000_000, "Oversize API response")
    return decode(data)


def fetch(url):
    require(url.startswith(API), "Unexpected origin")
    with build_opener(NoRedirect()).open(url, timeout=45) as response:
        return response_json(response, url)


TERMS = "https://www.worldbank.org/ext/en/legal/terms-conditions/datasets"
DEMOGRAPHY = ("UN DESA Population Division, World Population Prospects; national statistical offices; "
              "Eurostat, Demographic Statistics; UN Statistics Division, Population and Vital Statistics Report")
ACCOUNTS = ("national statistical organizations and central banks; OECD, National Accounts; "
            "World Bank staff estimates")
# id, title, group, unit, definition, providers, minimum country observations
TOPICS = {
    "SP.POP.TOTL": ("population", "Population", "People", "people",
                    "Estimated number of residents at midyear, regardless of citizenship.",
                    DEMOGRAPHY, 2140),
    "SP.POP.GROW": ("population-growth", "Population growth", "People", "%",
                    "Annual exponential growth rate of the midyear population.",
                    DEMOGRAPHY, 2139),
    "EN.POP.DNST": ("population-density", "Population density", "People", "people per km²",
                    "Midyear population divided by land area, excluding inland waters.",
                    "FAO and World Bank population estimates", 1925),
    "SM.POP.NETM": ("net-migration", "Net migration", "People", "people",
                    "Immigrants minus emigrants over the year. Negative values mean more people left than arrived.",
                    "UN DESA Population Division, World Population Prospects", 2140),
    "NY.GDP.MKTP.CD": ("gdp", "GDP", "Economy", "USD",
                       "Gross domestic product at current prices in US dollars, not adjusted for inflation.",
                       ACCOUNTS, 2057),
    "NY.GDP.PCAP.CD": ("gdp-per-capita", "GDP per capita", "Economy", "USD",
                       "Gross domestic product in current US dollars per person, not household income.",
                       ACCOUNTS, 2057),
    "NY.GDP.MKTP.KD.ZG": ("gdp-growth", "Real GDP growth", "Economy", "%",
                          "Annual percentage change in gross domestic product at constant prices.",
                          ACCOUNTS, 2054),
    "NY.GDP.DEFL.KD.ZG": ("gdp-deflator", "Inflation · GDP deflator", "Economy", "%",
                          "Annual change in the GDP deflator: current-price GDP divided by constant-price GDP in local currency. This measures prices across domestic output, not consumer prices (CPI). The world figure is a median.",
                          "national statistical offices, central banks and World Bank staff estimates", 2048),
}


def build():
    names = geography()
    pack = {}
    release = None
    for code, (key, title, group, unit, definition, providers, minimum) in TOPICS.items():
        check_metadata(code, fetch(f"{API}sources/2/series/{code}/metadata?format=json"))
        data = fetch(f"{API}country/all/indicator/{code}?source=2&date=2016:2025&format=json&per_page=5000")
        vintage, world, rows = series(code, data, names)
        require(release in (None, vintage), "Mixed WDI releases")
        release = vintage
        years = sorted(set().union(*rows.values()))
        density = key == "population-density"
        require(sum(map(len, rows.values())) >= minimum and set(world) <= set(years)
                and set(YEARS[:8] if density else YEARS) <= set(world)
                and all(sum(y in row for row in rows.values()) >= 190 for y in years),
                f"{code}: insufficient coverage")
        scope = f"WDI release {release}. Annual observations; missing values are not zero."
        if set(years) - set(world):
            scope += f" World series ends in {max(world)}."
        pack[key] = {
            "id": key, "title": title, "group": group, "years": years,
            "definition": definition, "unit": unit, "world": world, "rows": rows,
            "source": "World Bank · World Development Indicators",
            "url": f"https://data.worldbank.org/indicator/{code}", "terms": TERMS,
            "credit": f"The World Bank: World Development Indicators: {providers}. "
                      "CC BY 4.0 with World Bank dataset terms. Selected and reformatted by Worlens.",
            "code": code, "additive": key in ("population", "gdp"), "scope": scope,
        }
    return pack


def compare(previous, current):
    """Count every overlapping cell and revision; never silently drop history."""
    places = world = revised = 0
    for key, old in previous.items():
        topic = current.get(key)
        require(topic and all(old[k] == topic[k] for k in ("code", "id", "unit", "additive")),
                f"{key}: measure changed")
        require(topic["scope"].split()[2] >= old["scope"].split()[2], f"{key}: vintage rollback")
        for name, row in [(None, old["world"]), *old["rows"].items()]:
            target = topic["world"] if name is None else topic["rows"].get(name, {})
            require(row.keys() <= target.keys(), f"{key}: lost observations for {name or 'world'}")
            revised += sum(value != target[year] for year, value in row.items())
            if name is None:
                world += len(row)
            else:
                places += len(row)
    return places, world, revised


def save(pack, path, check):
    previous = decode(path.read_bytes()) if path.exists() else {}
    counts = compare(previous, pack)
    raw = (json.dumps(pack, ensure_ascii=False, separators=(",", ":"), allow_nan=False) + "\n").encode()
    if check:
        require(path.exists() and digest(previous) == digest(pack), "Live pack differs from snapshot")
    else:
        with NamedTemporaryFile(dir=path.parent, delete=False) as handle:
            tmp = Path(handle.name)
            try:
                handle.write(raw)
                handle.close()
                tmp.replace(path)
            finally:
                tmp.unlink(missing_ok=True)
    return counts


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="compare to the live API without writing")
    args = parser.parse_args()
    catalog = build()
    matched, global_count, changes = save(catalog, ROOT / "atlas/wdi.json", args.check)
    print(f"Overlap: {matched} country and {global_count} world observations; revisions: {changes}")
    for topic in catalog.values():
        print(topic["code"], len(topic["rows"]), "places;", sum(map(len, topic["rows"].values())),
              "country values;", len(topic["world"]), "world values")
