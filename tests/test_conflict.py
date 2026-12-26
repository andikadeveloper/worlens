"""Offline release checks. Run: python3 tests/test_conflict.py"""
import json
from collections import Counter
from pathlib import Path
import runpy
import unittest

ROOT = Path(__file__).resolve().parents[1]
YEARS = ["2021", "2022", "2023", "2024", "2025"]


class ConflictTest(unittest.TestCase):
    def test_conflict_years(self):
        path = ROOT / "atlas/conflict.json"
        self.assertTrue(path.is_file(), "missing conflict catalog")
        catalog = json.loads(path.read_text(encoding="utf-8"))
        self.assertEqual(set(catalog), {"wars", "state-conflicts"})
        for key, counts, coverage in [
            ("wars", [5, 8, 9, 11, 13], [5, 9, 10, 11, 14]),
            ("state-conflicts", [54, 56, 59, 59, 65], [34, 39, 34, 36, 37]),
        ]:
            metric = catalog[key]
            self.assertEqual(metric["id"], key)
            self.assertEqual(metric["kind"], "conflict")
            self.assertEqual(metric["group"], "Geopolitics")
            self.assertEqual(metric["years"], YEARS)
            self.assertEqual(metric["world"], dict(zip(YEARS, counts)))
            self.assertEqual(list(metric["events"]), YEARS)
            self.assertIn("10.1093/jopres/xjag046", metric["credit"])
            self.assertIn("10.1177/0022343302039005007", metric["credit"])
            rows = {}
            for year, count, places in zip(YEARS, counts, coverage):
                events = metric["events"][year]
                self.assertEqual(len(events), count)
                self.assertEqual(len({e["id"] for e in events}), count)
                links = Counter(n for e in events for n in e["names"])
                self.assertEqual(len(links), places)
                for name, value in links.items():
                    rows.setdefault(name, {})[year] = value
                for event in events:
                    self.assertIs(type(event["war"]), bool)
                    for field in ("issue", "a", "b", "start", "id", "names"):
                        self.assertTrue(event[field])
                self.assertEqual([e for e in events if e["war"]], catalog["wars"]["events"][year])
            self.assertEqual(metric["rows"], rows)
        records = {e["id"]: e for e in catalog["state-conflicts"]["events"]["2025"]}
        self.assertEqual(records[13243]["names"], ["Russia", "Ukraine"])
        self.assertEqual(records[13243]["start"], "2014-03-18")
        self.assertEqual(records[16099]["names"], ["United Kingdom", "United States of America", "Yemen"])
        self.assertEqual(records[231]["start"], "1949 (year estimated)")

    def test_battle_deaths(self):
        path = ROOT / "atlas/battle-deaths.json"
        self.assertTrue(path.is_file(), "missing impact metric")
        metric = json.loads(path.read_text(encoding="utf-8"))["battle-deaths"]
        self.assertEqual(metric["id"], "battle-deaths")
        self.assertEqual(metric["years"], YEARS)
        self.assertEqual(metric["rows"], {})  # never allocate casualties to government parties
        self.assertIn("estimate", metric["unit"])
        self.assertIn("10.1093/jopres/xjag046", metric["credit"])
        for column, values in [
            ("worldLow", [194530, 255298, 132011, 131580, 141388]),
            ("world", [199816, 284981, 138917, 155038, 153643]),
            ("worldHigh", [225723, 378706, 224509, 195831, 237196]),
        ]:
            self.assertEqual(metric[column], dict(zip(YEARS, values)))
            for value in values:
                self.assertIn(f"{value:,}", metric["note"])


    def test_release_credits(self):
        for file in ("conflict", "battle-deaths"):
            catalog = json.loads((ROOT / f"atlas/{file}.json").read_text(encoding="utf-8"))
            for metric in catalog.values():
                self.assertIn("v26.1", metric["source"])
                self.assertTrue(metric["url"].startswith("https://ucdp.uu.se/downloads/#"))
                self.assertEqual(metric["terms"], "https://creativecommons.org/licenses/by/4.0/")
                for token in ("CC BY 4.0", "DEMSCORE", "2021-00162", "Worlens"):
                    self.assertIn(token, metric["credit"])

    def test_reject_unreviewed_input(self):
        builder = runpy.run_path(str(ROOT / "scripts/refresh-conflict.py"))
        for archive in ("ACD", "BRD"):
            with self.assertRaisesRegex(ValueError, "Unexpected archive"):
                builder["load"](builder[archive], ROOT / "atlas/conflict.json")
        with self.assertRaisesRegex(ValueError, "mismatch"):
            builder["impact_metric"]({("2025", 16099): {}}, {})


if __name__ == "__main__":
    unittest.main()
