"""Build the 2024 CEPII BACI extract offline. See docs/flows.md."""
import argparse
from collections import Counter, defaultdict
from contextlib import contextmanager
import csv
from decimal import Decimal
import hashlib
from io import TextIOWrapper
import json
from pathlib import Path
import re
from tempfile import TemporaryFile
from zipfile import ZipFile


SHA256 = "376f9b4cda53710a580f347b9bae69c5fb16911d0ae19b50896c109bd5dfb1f7"
PACK_SHA256 = "1339a421d4c94cdc5140317aecee88b47b391284be5ae85af73d2b582ccbdffd"
ROOT = Path(__file__).resolve().parents[1]
PACK = ROOT / "atlas/flows.json"
SOURCE = "CEPII BACI HS22 V202601"
URL = "https://www.cepii.fr/CEPII/en/bdd_modele/bdd_modele_item.asp?id=37"
TERMS = "https://www.etalab.gouv.fr/wp-content/uploads/2018/11/open-licence.pdf"
CREDIT = ("CEPII BACI, released 2026-01-22 (catalogue updated 2026-01-30). "
          "Etalab Open Licence 2.0. Grouped and mapped by Worlens.")
# Exact HS 2022 subheadings, not prefix matches. No product overlaps.
PRODUCTS = {
    "ferronickel": ("Ferronickel", "Feronikel", "720260"),
    "nickel-mattes": ("Nickel mattes", "Matte nikel", "750110"),
    "nickel-intermediates": ("Nickel oxide sinters and other intermediates",
                             "Sinter oksida nikel dan produk antara nikel lainnya", "750120"),
    "unwrought-nickel": ("Unwrought nickel, not alloyed", "Nikel tidak ditempa, bukan paduan", "750210"),
    "nickel-ore": ("Nickel ores and concentrates", "Bijih dan konsentrat nikel", "260400"),
    "coal": ("Coal and coal briquettes", "Batu bara dan briket batu bara", "270111 270112 270119 270120"),
    "lignite": ("Lignite", "Lignit", "270210 270220"),
    "crude": ("Crude oil", "Minyak mentah", "270900"),
    "lng": ("Liquefied natural gas", "Gas alam cair", "271111"),
    "gaseous-natural-gas": ("Natural gas, gaseous", "Gas alam dalam bentuk gas", "271121"),
    "copper-ore": ("Copper ores and concentrates", "Bijih dan konsentrat tembaga", "260300"),
    "iron-ore": ("Iron ores and concentrates", "Bijih dan konsentrat besi", "260111 260112"),
    "lithium-carbonate": ("Lithium carbonate", "Litium karbonat", "283691"),
    "unwrought-gold": ("Unwrought non-monetary gold, excluding powder",
                       "Emas nonmoneter tidak ditempa, selain bubuk", "710812"),
    "rare-earth-compounds": ("Rare-earth, yttrium and scandium compounds",
                             "Senyawa tanah jarang, itrium, dan skandium", "284610 284690"),
    "palm-oil": ("Palm oil and fractions", "Minyak sawit dan fraksinya", "151110 151190"),
    "wheat": ("Wheat and meslin", "Gandum dan meslin", "100111 100119 100191 100199"),
    "rice": ("Rice, including paddy and broken rice", "Beras, termasuk gabah dan beras pecah",
             "100610 100620 100630 100640"),
}
CODES = {code: slug for slug, (_, _, codes) in PRODUCTS.items() for code in codes.split()}
DETAILS = {
    "coal": "Includes manufactured coal fuels; excludes lignite.",
    "lignite": "Including agglomerated lignite; excludes jet.",
    "crude": "Includes crude oils from bituminous minerals, not refined fuels.",
    "palm-oil": "Crude or refined, not chemically modified.",
    "nickel-intermediates": "Excludes nickel mattes.",
    "iron-ore": "Excludes roasted iron pyrites.",
}


@contextmanager
def verified_zip(path):
    # Snapshot while hashing: even the same source handle can change before parsing.
    with TemporaryFile() as snapshot:
        digest = hashlib.sha256()
        with path.open("rb") as stream:
            while chunk := stream.read(1024 * 1024):
                digest.update(chunk)
                snapshot.write(chunk)
        if digest.hexdigest() != SHA256:
            raise ValueError("BACI archive SHA-256 mismatch; check edition and download")
        snapshot.seek(0)
        with ZipFile(snapshot) as archive:
            yield archive


def aggregate(rows, countries, atlas):
    """Sum all published partners before restricting the displayed geography."""
    pairs = defaultdict(Counter)
    seen = set()
    for year, i, j, code, value, quantity in rows:
        if code not in CODES:
            continue
        origin, dest = countries.get(i), countries.get(j)
        key = origin, dest, code
        if (year != "2024" or not origin or not dest or origin == dest or key in seen
                or not re.fullmatch(r"[0-9]+(?:\.[0-9]{1,3})?", value)):
            raise ValueError(f"Invalid or duplicate observation: {year} {key} {value}")
        seen.add(key)
        usd = int(Decimal(value) * 1000)
        if usd <= 0:
            raise ValueError(f"Nonpositive BACI value: {key}")
        pairs[CODES[code]][origin, dest] += usd

    result = {}
    for slug, trade in pairs.items():
        imports, exports = Counter(), Counter()
        edges = []
        for (origin, dest), usd in trade.items():
            if origin in atlas:
                exports[origin] += usd
            if dest in atlas:
                imports[dest] += usd
            if origin in atlas and dest in atlas:
                edges.append([origin, dest, usd])
        edges.sort(key=lambda edge: (-edge[2], edge[0], edge[1]))
        result[slug] = dict(edges=edges, imports=dict(imports), exports=dict(exports))
    return result

def metadata(slug):
    title, title_id, codes = PRODUCTS[slug]
    definition = (
        f"{title} (HS 2022: {', '.join(codes.split())}). "
        + (DETAILS[slug] + " " if slug in DETAILS else "")
        + "2024 exporter to importer, reconciled FOB value in current USD. "
          "Shares use all recorded partners for this product and direction, including unmapped partners. "
          "Provisional; not physical supply or consumption."
    )
    return dict(id=slug, title=title, titleId=title_id, year="2024", unit="USD",
                definition=definition, source=SOURCE, url=URL, terms=TERMS, credit=CREDIT)


def atlas_codes():
    path = ROOT / "node_modules/@cublya/world-atlas/countries-50m.json"
    shapes = json.loads(path.read_bytes())["objects"]["countries"]["geometries"]
    props = [shape["properties"] for shape in shapes]
    return {p.get("isoA3") or p["adm0A3"] for p in props}


def validate(products, atlas):
    """Check every mapped endpoint and bind even unseen partners to our reviewed totals."""
    if len(products) != len(PRODUCTS):
        raise ValueError("Incomplete product set")
    for slug, product in zip(PRODUCTS, products, strict=True):
        spec = metadata(slug)
        if set(product) != set(spec) | {"edges", "imports", "exports"} or any(
            product[k] != v for k, v in spec.items()
        ):
            raise ValueError(f"Unexpected fields or attribution for {slug}")
        incoming, outgoing, seen = Counter(), Counter(), set()
        for origin, dest, usd in product["edges"]:
            if (origin == dest or (origin, dest) in seen or type(usd) is not int or usd <= 0):
                raise ValueError(f"Invalid or duplicate link for {slug}: {origin} to {dest}")
            seen.add((origin, dest))
            incoming[dest] += usd
            outgoing[origin] += usd
        for side, sums in (("imports", incoming), ("exports", outgoing)):
            totals = product[side]
            if not sums or not set(sums) <= set(totals) <= atlas:
                raise ValueError(f"Unmatched {slug} {side}")
            for code, total in totals.items():
                if type(total) is not int or not 0 < total < 2**53 or total < sums[code]:
                    raise ValueError(f"Invalid {slug} {side} for {code}")

    # Visible sums cannot establish full denominators. Compare the entire extract,
    # including invisible partners' contributions, with the reviewed release.
    raw = (json.dumps(products, separators=(",", ":"), ensure_ascii=False) + "\n").encode()
    if len(raw) > 500_000 or hashlib.sha256(raw).hexdigest() != PACK_SHA256:
        raise ValueError("Trade extract differs from reviewed release")
    return raw


def build(path, atlas):
    with verified_zip(path) as archive:
        with TextIOWrapper(archive.open("country_codes_V202601.csv"), "utf-8") as source:
            countries = {r["country_code"]: r["country_iso3"] for r in csv.DictReader(source)}
        with TextIOWrapper(archive.open("BACI_HS22_Y2024_V202601.csv"), "utf-8") as source:
            rows = csv.reader(source, strict=True)
            if next(rows) != ["t", "i", "j", "k", "v", "q"]:
                raise ValueError("Unexpected BACI header")
            trade = aggregate(rows, countries, atlas)
    return [metadata(slug) | trade[slug] for slug in PRODUCTS]


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("archive", nargs="?", type=Path, help="BACI_HS22_V202601.zip")
    parser.add_argument("--check", action="store_true", help="Verify bundled JSON without writing")
    args = parser.parse_args()
    if not args.archive and not args.check:
        parser.error("supply the reviewed BACI archive or use --check")
    atlas = atlas_codes()
    products = build(args.archive, atlas) if args.archive else json.loads(PACK.read_bytes())
    payload = validate(products, atlas)
    if args.check:
        if payload != PACK.read_bytes():
            raise ValueError("Bundled JSON does not match the reviewed data")
    else:
        PACK.write_bytes(payload)
    mapped = {k for p in products for i, j, _ in p["edges"] for k in (i, j)}
    print(f"{len(products)} products, {sum(len(p['edges']) for p in products)} links, "
          f"{len(mapped)} of {len(atlas)} places, {len(payload)} bytes")
