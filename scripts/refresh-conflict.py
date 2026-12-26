#!/usr/bin/env python3
"""Rebuild the 2021–2025 UCDP v26.1 atlas extracts. See docs/conflict.md."""
import argparse
import csv
from datetime import date
import hashlib
from io import BytesIO, TextIOWrapper
import json
from pathlib import Path
from urllib.request import urlopen
from zipfile import ZipFile

ROOT = Path(__file__).resolve().parents[1]
YEARS = [str(y) for y in range(2021, 2026)]
BASE = "https://ucdp.uu.se/downloads/"
TERMS = "https://creativecommons.org/licenses/by/4.0/"
ACD = ("ucdpprio/ucdp-prio-acd-261-csv.zip", "UcdpPrioConflict_v26_1.csv",
       "5f951743222964674a446e32a5a871077b29bd13349588d85fc59953d89c878a")
BRD = ("brd/ucdp-brd-conf-261-csv.zip", "BattleDeaths_v26_1_conf.csv",
       "a88c81fb727f10a689ff0084bacf78e6fbfaadbbe925a608f6e7be2f44a6141e")
CREDIT = (
    "Uppsala Conflict Data Program (UCDP), Uppsala University. CC BY 4.0. "
    "Davies, Shawn, Therése Pettersson and Magnus Öberg (2026). Organized violence 1989–2025, "
    "and violent political protests. Journal of Peace Research 63(4). doi:10.1093/jopres/xjag046. "
    "UCDP is part of and funded by DEMSCORE, national research infrastructure grant 2021-00162 "
    "from the Swedish Research Council. "
)
ACD_CREDIT = CREDIT + (
    "Peace Research Institute Oslo (PRIO). Gleditsch, Nils Petter, Peter Wallensteen, "
    "Mikael Eriksson, Margareta Sollenberg and Håvard Strand (2002). Armed Conflict 1946–2001: "
    "A New Dataset. Journal of Peace Research 39(5). doi:10.1177/0022343302039005007. "
    "Worlens selected years, grouped conflicts, shortened dates and matched country names."
)
ALIASES = {
    "Cambodia (Kampuchea)": "Cambodia",
    "Central African Republic": "Central African Rep.",
    "DR Congo (Zaire)": "Dem. Rep. Congo",
    "Myanmar (Burma)": "Myanmar",
    "Russia (Soviet Union)": "Russia",
    "South Sudan": "S. Sudan",
    "Turkey": "Turkiye",
    "Yemen (North Yemen)": "Yemen",
}


def load(spec, path):
    url, member, digest = spec
    if path:
        raw = path.read_bytes()
    else:
        with urlopen(BASE + url, timeout=60) as response:
            raw = response.read()
    if hashlib.sha256(raw).hexdigest() != digest:
        raise ValueError(f"Unexpected archive: {url}. Review version, terms and data before updating.")
    records = {}
    with ZipFile(BytesIO(raw)) as archive, archive.open(member) as f:
        for row in csv.DictReader(TextIOWrapper(f, encoding="utf-8-sig", newline="")):
            if row["year"] not in YEARS:
                continue
            key = row["year"], int(row["conflict_id"])
            if key in records or row["version"] != "26.1":
                raise ValueError(f"Duplicate conflict-year or wrong release in {member}: {key}")
            records[key] = row
    if {year for year, _ in records} != set(YEARS):
        raise ValueError(f"Incomplete coverage: {member}")
    return records


def onset(row):
    d = date.fromisoformat(row["start_date"]).isoformat()
    # Precision 3 may mean any 30-day span, not a calendar month.
    return {"1": d, "2": d[:7], "3": d[:4], "4": d[:4], "5": d[:4],
            "6": d[:4] + " (year estimated)"}[row["start_prec"]]


def event(cid, row, canonical):
    locations = row["location"].split(", ")
    governments = {p.removeprefix("Government of ") for side in ("side_a", "side_b")
                   for p in row[side].split(", ") if p.startswith("Government of ")}
    names = [ALIASES.get(n, n) for n in locations]
    if (set(locations) != governments or len(names) != len(set(names))
            or not set(names) <= canonical):
        raise ValueError(f"Review government links for {cid}: {locations}")
    issue = {"1": "Territory", "2": "Government", "3": "Government and territory"}[row["incompatibility"]]
    if row["territory_name"]:
        issue += ": " + row["territory_name"]
    return dict(issue=issue, a=row["side_a"], b=row["side_b"], names=names,
                start=onset(row), id=cid, war={"1": False, "2": True}[row["intensity_level"]])


def conflict_metric(key, events):
    wars = key == "wars"
    rows = {}
    selected = {}
    for y in YEARS:
        selected[y] = [e for e in events[y] if not wars or e["war"]]
        for e in selected[y]:
            for name in e["names"]:
                series = rows.setdefault(name, {})
                series[y] = series.get(y, 0) + 1
    return dict(
        id=key, title="Wars" if wars else "State-based armed conflicts", group="Geopolitics",
        unit="wars" if wars else "armed conflicts", kind="conflict", years=YEARS,
        definition=("Armed conflicts over government or territory involving at least one state government "
                    f"and at least {'1,000' if wars else '25'} battle-related deaths in the selected calendar year."
                    + ("" if wars else " Includes wars.")),
        scope="Each conflict counts once worldwide. Multiple governments can be linked to one conflict.",
        note=("Links identify primary government parties, not fighting locations or supporting states. "
              "Onset refers to the first recorded battle death, not necessarily this episode. "
              "An unlisted place is not evidence of safety."),
        world={y: len(selected[y]) for y in YEARS}, rows=dict(sorted(rows.items())), events=selected,
        source="UCDP/PRIO Armed Conflict Dataset v26.1", url=BASE + "#armedconflict",
        terms=TERMS, credit=ACD_CREDIT,
    )


def impact_metric(acd, brd):
    if acd.keys() != brd.keys():
        raise ValueError("Conflict-year mismatch between the ACD and BRD releases")
    low, best, high = ({y: 0 for y in YEARS} for _ in range(3))
    for key, row in brd.items():
        y, cid = key
        record = acd[key]
        if (row["location_inc"] != record["location"] or
                any(record[f] != row[f] for f in ("incompatibility", "territory_name", "side_a_id", "side_b_id"))):
            raise ValueError(f"Different conflict identities: {cid}, {y}")
        lo, mid, hi = (int(row["bd_" + field]) for field in ("low", "best", "high"))
        if not (0 <= lo <= mid <= hi and mid >= 25) or (mid >= 1000) != (record["intensity_level"] == "2"):
            raise ValueError(f"Check estimates and annual intensity: {cid}, {y}")
        low[y] += lo
        best[y] += mid
        high[y] += hi
    estimates = "; ".join(f"{y}: {best[y]:,} ({low[y]:,}–{high[y]:,})" for y in YEARS)
    return dict(
        id="battle-deaths", title="Battle-related deaths · estimates", group="Geopolitics",
        unit="estimated battle-related deaths", years=YEARS, rows={},
        world=best, worldLow=low, worldHigh=high,
        definition=("Estimated deaths of combatants and civilians directly from fighting in state-based "
                    "armed conflicts, including wars. Excludes indirect deaths, one-sided attacks on "
                    "civilians and conflicts between non-state groups."),
        scope=("World only. Worlens summed UCDP’s best estimates once per conflict and year. "
               "These are not confirmed totals or estimates for individual countries."),
        note=("Best estimate (sum of low estimates–sum of high estimates), not a confidence interval. "
              + estimates + "."),
        source="UCDP Battle-Related Deaths Dataset v26.1", url=BASE + "#battlerelated",
        terms=TERMS, credit=CREDIT + "Worlens selected years and summed conflict-level estimates.",
    )


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--acd", type=Path, help="Use the official local ACD ZIP instead of downloading")
    parser.add_argument("--brd", type=Path, help="Use the official local conflict-level BRD ZIP")
    parser.add_argument("--atlas", type=Path, default=ROOT / "node_modules/@cublya/world-atlas/countries-50m.json")
    parser.add_argument("--out", type=Path, default=ROOT / "atlas")
    parser.add_argument("--check", action="store_true", help="Compare bytes instead of writing")
    args = parser.parse_args()
    topology = json.loads(args.atlas.read_text(encoding="utf-8"))
    canonical = {g["properties"]["name"] for g in topology["objects"]["countries"]["geometries"]}
    acd = load(ACD, args.acd)
    events = {y: [] for y in YEARS}
    for (y, cid), row in sorted(acd.items()):
        events[y].append(event(cid, row, canonical))
    conflicts = {k: conflict_metric(k, events) for k in ("wars", "state-conflicts")}
    impact = impact_metric(acd, load(BRD, args.brd))
    outputs = {"conflict.json": conflicts, "battle-deaths.json": {impact["id"]: impact}}
    for filename, catalog in outputs.items():
        data = (json.dumps(catalog, ensure_ascii=False, separators=(",", ":")) + "\n").encode()
        path = args.out / filename
        if args.check:
            if path.read_bytes() != data:
                raise SystemExit(f"Out of date: {path}")
        else:
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_bytes(data)
        print(filename, {k: m["world"] for k, m in catalog.items()})


if __name__ == "__main__":
    main()
