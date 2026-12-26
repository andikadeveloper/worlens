"""Offline checks; optional --live verifies every observation against the API."""
import json
import math
from pathlib import Path
import runpy
import sys
import unittest

ROOT = Path(__file__).resolve().parents[1]
SCRIPT = ROOT / "scripts/refresh-wdi.py"
WDI = runpy.run_path(str(SCRIPT))
LIVE = "--live" in sys.argv
if LIVE:
    sys.argv.remove("--live")


class TestWDI(unittest.TestCase):
    def test_map(self):
        names = WDI["geography"]()
        self.assertEqual(len(names), 239)
        self.assertEqual(len(set(names.values())), 239)
        for code, name in [("IDN", "Indonesia"), ("FRA", "France"), ("NOR", "Norway")]:
            self.assertEqual(names[code], name)
        self.assertNotIn("WLD", names)

    def test_strict_json(self):
        self.assertEqual(WDI["decode"](b'{"value":null}'), {"value": None})
        for raw in [b'<html>', b'{"a":1,"a":2}', b'NaN', b'Infinity', b'1e400']:
            with self.subTest(raw=raw), self.assertRaises(ValueError):
                WDI["decode"](raw)

    def test_rights_gate(self):
        code = "SP.POP.TOTL"
        fields = {"Dataset": "WB_WDI", "Periodicity": "Annual", "License_Type": "CC BY-4.0",
                  "License_URL": "https://datacatalog.worldbank.org/public-licenses#cc-by"}
        var = {"id": code, "metatype": [{"id": k, "value": v} for k, v in fields.items()]}
        src = [{"id": "2", "name": "World Development Indicators",
                "concept": [{"id": "Series", "variable": [var]}]}]
        meta = {"page": 1, "pages": 1, "per_page": "5000", "total": len(fields), "source": src}
        with self.assertRaisesRegex(ValueError, "metadata response"):
            WDI["check_metadata"](code, dict(meta, per_page="1"))
        for field in var["metatype"]:
            old = field["value"]
            field["value"] = "Unreviewed"
            with self.assertRaisesRegex(ValueError, "license or dataset"):
                WDI["check_metadata"](code, meta)
            field["value"] = old
        with self.assertRaisesRegex(ValueError, "review"):
            WDI["check_metadata"](code, meta)
        with self.assertRaisesRegex(ValueError, "series"):
            WDI["check_metadata"]("NY.GDP.MKTP.CD", meta)

    def test_observation(self):
        code = "SM.POP.NETM"
        obs = {"indicator": {"id": code, "value": "Net migration"},
               "country": {"id": "1W", "value": "World"}, "countryiso3code": "WLD",
               "date": "2023", "value": 0, "unit": "", "obs_status": "", "decimal": 0}
        for value in [0, -37501, None]:
            self.assertEqual(WDI["observation"](code, dict(obs, value=value)),
                             (("WLD", "1W", "World"), "2023", value))
        for change in [{"value": v} for v in [True, "3", {}, 0.1, float("nan"), float("inf")]] + [
            {"date": "2026"}, {"date": 2020}, {"unit": "thousands"}, {"obs_status": "F"},
            {"decimal": "2"}, {"decimal": True}, {"decimal": 1},
            {"indicator": {"id": "SP.POP.TOTL", "value": "Population, total"}},
            {"countryiso3code": "ID"}, {"country": {"id": "US", "value": "World"}},
        ]:
            with self.subTest(change=change), self.assertRaises(ValueError):
                WDI["observation"](code, {**obs, **change})

    def test_partial_or_mislabeled_page(self):
        header = {"page": 1, "pages": 1, "per_page": 5000, "total": 2660,
                  "sourceid": "2", "lastupdated": "2026-12-16"}
        record = {"indicator": {"id": "SM.POP.NETM", "value": "Net migration"},
                  "country": {"id": "1W", "value": "World"}, "countryiso3code": "WLD",
                  "date": "2023", "value": 0, "unit": "", "obs_status": "", "decimal": 0}
        rows = [record] * 2660
        for change in [{"pages": 2}, {"sourceid": "1"}, {"total": 20}, {"page": True},
                       {"lastupdated": "2025-01-02"}, {"lastupdated": "2099-12-12"}]:
            with self.subTest(change=change), self.assertRaisesRegex(ValueError, "header"):
                WDI["series"]("SM.POP.NETM", [{**header, **change}, rows], {})
        for bad in [{"message": "error"}, [], [header, rows[:-1]], [header, None]]:
            with self.assertRaisesRegex(ValueError, "page"):
                WDI["series"]("SM.POP.NETM", bad, {})
        with self.assertRaisesRegex(ValueError, "duplicate"):
            WDI["series"]("SM.POP.NETM", [header, rows], {})

    def test_http(self):
        from email.message import Message
        from io import BytesIO
        url = "https://api.worldbank.org/v2/"
        for status, target, mime, size in [(302, url, "application/json", 0),
                                          (200, url + "x", "application/json", 0),
                                          (200, url, "text/html", 0),
                                          (200, url, "application/json", 2_000_000),
                                          (200, url, "application/json", 0)]:
            response = BytesIO(b"[]" + b" " * size)
            response.status, response.url, response.headers = status, target, Message()
            response.headers["Content-Type"] = mime
            if status == 200 and target == url and mime == "application/json" and not size:
                self.assertEqual(WDI["response_json"](response, url), [])
            else:
                with self.assertRaises(ValueError):
                    WDI["response_json"](response, url)

    def test_fetch_metadata(self):
        with self.assertRaises(ValueError):
            WDI["fetch"]("https://example.org/")
        if LIVE:
            WDI["check_metadata"]("SP.POP.TOTL", WDI["fetch"](
                "https://api.worldbank.org/v2/sources/2/series/SP.POP.TOTL/metadata?format=json"))

    def test_pack(self):
        pack = (WDI["build"]() if LIVE else
                json.loads((ROOT / "atlas/wdi.json").read_bytes()))
        cases = {
            "population": ("SP.POP.TOTL", 214, 2140),
            "population-growth": ("SP.POP.GROW", 214, 2139),
            "population-density": ("EN.POP.DNST", 214, 1925),
            "net-migration": ("SM.POP.NETM", 214, 2140),
            "gdp": ("NY.GDP.MKTP.CD", 210, 2057),
            "gdp-per-capita": ("NY.GDP.PCAP.CD", 210, 2057),
            "gdp-growth": ("NY.GDP.MKTP.KD.ZG", 209, 2054),
            "gdp-deflator": ("NY.GDP.DEFL.KD.ZG", 208, 2048),
        }
        self.assertEqual(set(pack), set(cases))
        names = set(WDI["geography"]().values())
        fields = ("id title group years definition unit world rows source url terms credit "
                  "code additive scope").split()
        for key, (code, count, cells) in cases.items():
            topic = pack[key]
            self.assertEqual(set(topic), set(fields))
            self.assertEqual((topic["id"], topic["code"]), (key, code))
            self.assertEqual(topic["additive"], key in ("population", "gdp"))
            self.assertIn("CC BY 4.0", topic["credit"])
            self.assertIn("The World Bank: World Development Indicators:", topic["credit"])
            self.assertEqual(topic["url"], "https://data.worldbank.org/indicator/" + code)
            self.assertTrue(topic["terms"].startswith("https://www.worldbank.org/"))
            rows = topic["rows"]
            self.assertTrue(set(rows) <= names)
            self.assertGreaterEqual(len(rows), count)
            self.assertGreaterEqual(sum(map(len, rows.values())), cells)
            self.assertEqual(topic["years"], sorted(set().union(*rows.values())))
            self.assertGreaterEqual(len(topic["world"]), 8 if key == "population-density" else 10)
            for row in [topic["world"], *rows.values()]:
                self.assertTrue(row and set(row) <= set(topic["years"]))
                self.assertTrue(all(type(x) in (float, int) and math.isfinite(x) for x in row.values()))
        self.assertEqual(pack["net-migration"]["world"]["2023"], 0)
        self.assertLess(pack["net-migration"]["rows"]["Indonesia"]["2023"], 0)
        self.assertGreater(pack["population"]["world"]["2023"], 8_000_000_000)
        if LIVE:
            self.assertEqual(pack, json.loads((ROOT / "atlas/wdi.json").read_bytes()))

    def test_overlap(self):
        from copy import deepcopy
        pack = json.loads((ROOT / "atlas/wdi.json").read_bytes())
        places = sum(len(r) for t in pack.values() for r in t["rows"].values())
        world = sum(len(t["world"]) for t in pack.values())
        updated = deepcopy(pack)
        updated["net-migration"]["world"]["2018"] += 1
        updated["population"]["rows"]["Indonesia"]["2023"] += 1
        self.assertEqual(WDI["compare"](pack, updated), (places, world, 2))
        del updated["population"]["rows"]["Indonesia"]["2016"]
        with self.assertRaisesRegex(ValueError, "lost"):
            WDI["compare"](pack, updated)
        updated = deepcopy(pack)
        del updated["gdp"]["world"]["2020"]
        with self.assertRaisesRegex(ValueError, "lost"):
            WDI["compare"](pack, updated)
        updated = deepcopy(pack)
        updated["population"]["unit"] = "thousands"
        with self.assertRaisesRegex(ValueError, "measure"):
            WDI["compare"](pack, updated)

    def test_write_guard(self):
        from tempfile import TemporaryDirectory
        pack = json.loads((ROOT / "atlas/wdi.json").read_bytes())
        with TemporaryDirectory(dir=ROOT / "atlas") as tmp:
            path = Path(tmp) / "wdi.json"
            WDI["save"](pack, path, check=False)
            before = path.read_bytes()
            WDI["save"](pack, path, check=True)
            pack["population"]["world"]["2018"] += 1
            with self.assertRaisesRegex(ValueError, "differs"):
                WDI["save"](pack, path, check=True)
            del pack["population"]["world"]["2018"]
            with self.assertRaisesRegex(ValueError, "lost"):
                WDI["save"](pack, path, check=False)
            self.assertEqual(path.read_bytes(), before)

    def test_check_accepts_formatted_snapshot(self):
        from tempfile import TemporaryDirectory
        pack = json.loads((ROOT / "atlas/wdi.json").read_bytes())
        with TemporaryDirectory(dir=ROOT / "atlas") as tmp:
            path = Path(tmp) / "wdi.json"
            pretty = json.dumps(pack, indent=2)
            path.write_text(pretty, encoding="utf-8")
            try:
                WDI["save"](pack, path, check=True)
            except ValueError as exc:
                self.fail(f"Formatting changed no observations: {exc}")
            self.assertEqual(pretty, path.read_text(encoding="utf-8"))


if __name__ == "__main__":
    unittest.main()
