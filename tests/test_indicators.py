"""Offline regression tests; --live also compares every cell with the public sources."""
import json
from pathlib import Path
import runpy
import sys
import unittest

ROOT = Path(__file__).resolve().parents[1]
SCRIPT = ROOT / "scripts/indicators.py"
PACK = ROOT / "atlas/indicators.json"
LIVE = "--live" in sys.argv
if LIVE:
    sys.argv.remove("--live")


class Indicators(unittest.TestCase):
    def test_selects_reported_observations(self):
        self.assertTrue(SCRIPT.is_file(), "missing indicator importer")
        select = runpy.run_path(str(SCRIPT))["select"]
        self.assertEqual(select([("IDN", "2022", 0), ("IDN", "2023", None),
                                 ("IDN", "2014", 9), ("WLD", "2022", 18),
                                 ("HIC", "2022", 7)], {"IDN": "Indonesia"}, 100),
                         ({"Indonesia": {"2022": 0}}, {"2022": 18}, ["2022"]))

    def test_bad_values_duplicates_and_empty_pages_are_rejected(self):
        select = runpy.run_path(str(SCRIPT))["select"]
        valid = ("IDN", "2022", 99)
        for cells in ([], [valid, valid], [("WLD", "2022", 2)],
                      *[[("IDN", "2022", v)] for v in (True, -1, 101, "5", float("nan"))]):
            with self.subTest(cells=cells), self.assertRaises(ValueError):
                select(cells, {"IDN": "Indonesia"}, 100)

    def test_world_bank_pages(self):
        importer = runpy.run_path(str(SCRIPT))
        self.assertTrue(callable(importer.get("bank")))
        for code in ("internet", "AG.YLD.CREL.KG"):
            with self.assertRaises(ValueError):
                importer["bank"](code, {}, lambda url: {})
        if LIVE:
            names = importer["wdi"]["geography"]()
            for code, expected in (("internet", 70.4626349255763), ("AG.YLD.CREL.KG", 5421.4)):
                topic = importer["bank"](code, names)
                self.assertEqual(topic["rows"]["Indonesia"]["2024"], expected)
                self.assertEqual(topic["years"][-1], "2024")

    def test_energy_requires_reviewed_file(self):
        mod = runpy.run_path(str(SCRIPT))
        self.assertTrue(callable(mod.get("energy")))
        with self.assertRaises(ValueError):
            mod["energy"]({}, b"header only")
        if LIVE:
            items = mod["energy"](mod["wdi"]["geography"]())
            self.assertEqual({i["id"]: i["rows"]["Indonesia"]["2025"] for i in items},
                             {"electricity": 528.207, "renewables": 83.494,
                              "solar": 1.592, "power-intensity": 705.326})
            self.assertEqual(items[0]["world"]["2025"], 31984.537)

    def test_defense_051_excludes_budget_estimates(self):
        mod = runpy.run_path(str(SCRIPT))
        self.assertTrue(callable(mod.get("military")))
        with self.assertRaises(ValueError):
            mod["military"]({}, b"unreviewed")
        if LIVE:
            item = mod["military"](mod["wdi"]["geography"]())
            self.assertFalse(item["rankable"])
            self.assertEqual(item["world"], {})
            self.assertEqual(list(item["rows"]), ["United States of America"])
            row = item["rows"]["United States of America"]
            self.assertEqual(list(row), [str(y) for y in range(2016, 2026)])
            self.assertEqual((row["2016"], row["2025"]), (565370, 868426))

    def test_snapshot_matches_atlas_contract(self):
        self.assertTrue(PACK.exists(), "missing reviewed snapshot")
        mod = runpy.run_path(str(SCRIPT))
        names = set(mod["wdi"]["geography"]().values())
        pack = mod["wdi"]["decode"](PACK.read_bytes())
        existing = json.loads((ROOT / "atlas/wdi.json").read_bytes())
        required = set(existing["gdp"])
        self.assertEqual(len(pack), 20)
        self.assertFalse(pack.keys() & existing.keys())
        for slug, item in pack.items():
            with self.subTest(slug=slug):
                self.assertRegex(slug, r"^[a-z0-9]+(?:-[a-z0-9]+)*$")
                self.assertEqual(item["id"], slug)
                self.assertTrue(required <= item.keys() <= required | {"rankable"})
                self.assertTrue(item["rows"].keys() <= names)
                self.assertIn(item["group"], {"Food", "People", "Health", "Energy", "Technology",
                                             "Geopolitics", "Environment", "Economy"})
                self.assertTrue(item["credit"] and item["definition"] and item["scope"])
                for field in ("terms", "url"):
                    self.assertTrue(item[field].startswith("https://"))
                local = set().union(*item["rows"].values())
                self.assertEqual(item["years"], sorted(local))
                self.assertTrue(local <= set(mod["YEARS"]))
                self.assertTrue(item["world"].keys() <= local)
                for row in [item["world"], *item["rows"].values()]:
                    for value in row.values():
                        self.assertIn(type(value), (float, int))
                        self.assertGreaterEqual(value, 0)
        if LIVE:
            self.assertEqual(pack, mod["build"]())

    def test_write_guard_reports_revisions_and_rejects_lost_history(self):
        from copy import deepcopy
        from tempfile import TemporaryDirectory
        mod = runpy.run_path(str(SCRIPT))
        self.assertTrue(callable(mod.get("save")))
        original = json.loads(PACK.read_bytes())
        with TemporaryDirectory() as directory:
            path = Path(directory) / "snapshot.json"
            mod["save"](original, path, False)
            before = path.read_bytes()
            updated = deepcopy(original)
            updated["solar"]["rows"]["Indonesia"]["2025"] += 1
            updated["electricity"]["world"]["2024"] += 1
            with self.assertRaisesRegex(ValueError, "differs"):
                mod["save"](updated, path, True)
            self.assertEqual(path.read_bytes(), before)
            self.assertEqual(mod["save"](updated, path, False), 2)
            del updated["solar"]["world"]["2018"]
            with self.assertRaisesRegex(ValueError, "lost"):
                mod["save"](updated, path, False)
            self.assertIn("2018", json.loads(path.read_bytes())["solar"]["world"])

    def test_histories_are_chronological_without_filling_gaps(self):
        select = runpy.run_path(str(SCRIPT))["select"]
        rows, world, years = select([(code, year, value) for code in ("IDN", "WLD")
                                     for year, value in (("2025", 1), ("2024", None), ("2023", 0))],
                                    {"IDN": "Indonesia"}, 100)
        self.assertEqual(years, ["2023", "2025"])
        self.assertEqual(list(rows["Indonesia"]), years)
        self.assertEqual(list(world), years)

    def test_published_ledger_matches_every_series(self):
        import hashlib
        ledger = (ROOT / "docs/indicators.md").read_text(encoding="utf-8")
        digest = hashlib.sha256(PACK.read_bytes()).hexdigest()
        self.assertTrue(digest in ledger, "reviewed pack digest missing from ledger")
        table = [[cell.strip() for cell in row.strip("|").split("|")]
                 for row in ledger.splitlines() if row.startswith("|")][2:]
        pack = json.loads(PACK.read_bytes())
        self.assertEqual(len(table), len(pack))
        for entry, item in zip(table, pack.values(), strict=True):
            rows, world, last = item["rows"], item["world"], item["years"][-1]
            self.assertEqual(entry[:6], [item["title"], f"`{item['code']}`", str(len(rows)),
                                        f"{sum(map(len, rows.values())):,}",
                                        f"{last} ({sum(last in row for row in rows.values())})",
                                        f"{len(world)} ({max(world, default='—')})"])


if __name__ == "__main__":
    unittest.main()
