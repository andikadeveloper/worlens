"""Offline checks: python3 -B tests/test_flows.py"""
import hashlib
import json
from pathlib import Path
import re
import runpy
import subprocess
import sys
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import patch
from zipfile import ZipFile

ROOT = Path(__file__).resolve().parents[1]
BUILD = ROOT / "scripts/flows.py"
PACK = ROOT / "atlas/flows.json"


class TradeTest(unittest.TestCase):
    def test_documented_hs_code_count_matches_products(self):
        products = runpy.run_path(str(BUILD))["PRODUCTS"]
        codes = {code for _, _, group in products.values() for code in group.split()}
        docs = (ROOT / "docs/flows.md").read_text(encoding="utf-8")
        count = re.search(r"The extract selects (\d+) non-overlapping six-digit subheadings", docs)
        self.assertIsNotNone(count)
        self.assertEqual(int(count[1]), len(codes))

    def test_denominators_include_unmapped_partners(self):
        self.assertTrue(BUILD.is_file(), "missing trade flow builder")
        build = runpy.run_path(str(BUILD))
        # BACI 2024 HS 720260 excerpts. The last two records are Other Asia, nes.
        rows = [
            ["2024", "360", "156", "720260", "13004986.641", "8968799.074"],
            ["2024", "360", "490", "720260", "85987.138", "48007.4"],
            ["2024", "490", "156", "720260", "1.589", ""],
        ]
        countries = {"360": "IDN", "156": "CHN", "490": "S19"}
        result = build["aggregate"](rows, countries, {"IDN", "CHN"})["ferronickel"]
        self.assertEqual(result["edges"], [["IDN", "CHN", 13004986641]])
        self.assertEqual(result["imports"], {"CHN": 13004986641 + 1589})
        self.assertEqual(result["exports"], {"IDN": 13004986641 + 85987138})

    def test_bad_rows_do_not_silently_change_totals(self):
        aggregate = runpy.run_path(str(BUILD))["aggregate"]
        countries = {"360": "IDN", "156": "CHN"}
        row = ["2024", "360", "156", "720260", "13004986.641", "8968799.074"]
        invalid = [[row, row], [row[:-1]]]
        for field, value in [(0, "2023"), (1, "999"), (2, "360"), (4, "0"),
                             (4, "-2"), (4, "NaN"), (4, "1.0001"), (4, "inf")]:
            bad = row.copy()
            bad[field] = value
            invalid.append([bad])
        for rows in invalid:
            with self.subTest(rows=rows), self.assertRaises(ValueError):
                aggregate(rows, countries, set(countries.values()))

    def test_coal_combines_subheadings_but_not_lignite(self):
        aggregate = runpy.run_path(str(BUILD))["aggregate"]
        rows = [
            ["2024", "360", "156", "270111", "0.282", "0.018"],
            ["2024", "360", "156", "270112", "3158462.635", "35457869.257"],
            ["2024", "360", "156", "270119", "3355509.263", "49593290.713"],
            ["2024", "360", "156", "270210", "7920532.873", "156392941.401"],
        ]
        countries = {"360": "IDN", "156": "CHN"}
        groups = aggregate(rows, countries, set(countries.values()))
        self.assertEqual(set(groups), {"coal", "lignite"})
        self.assertEqual(groups["coal"]["edges"], [["IDN", "CHN", 6513972180]])
        self.assertEqual(groups["lignite"]["edges"], [["IDN", "CHN", 7920532873]])

    def test_refuse_unreviewed_or_truncated_release(self):
        builder = runpy.run_path(str(BUILD))
        self.assertTrue(callable(builder.get("verified_zip")))
        with self.assertRaisesRegex(ValueError, "SHA-256"), builder["verified_zip"](BUILD):
            self.fail("Unverified archive accepted")

    def test_zip_parses_verified_bytes_even_if_source_changes(self):
        builder = runpy.run_path(str(BUILD))
        with TemporaryDirectory() as directory:
            path = Path(directory) / "fixture.zip"
            with ZipFile(path, "w") as archive:
                archive.writestr("sample.csv", b"reviewed")
            digest = hashlib.sha256(path.read_bytes()).hexdigest()

            def change_source_before_parsing(source):
                # Rewrite in place so even a rewind of the original handle is unsafe.
                with ZipFile(path, "w") as changed:
                    changed.writestr("sample.csv", b"replaced")
                return ZipFile(source)

            with patch.dict(builder["build"].__globals__, SHA256=digest, ZipFile=change_source_before_parsing):
                with builder["verified_zip"](path) as archive:
                    self.assertEqual(archive.read("sample.csv"), b"reviewed")
            self.assertNotEqual(hashlib.sha256(path.read_bytes()).hexdigest(), digest)

    def test_published_extract_matches_independent_full_year_tally(self):
        self.assertTrue(PACK.is_file(), "missing trade flow extract")
        self.assertLessEqual(PACK.stat().st_size, 500_000)
        products = json.loads(PACK.read_bytes())
        self.assertEqual(len(products), 18)
        fields = "id title titleId year unit definition source url terms credit edges imports exports"
        values = {}
        for p in products:
            self.assertEqual(set(p), set(fields.split()))
            self.assertRegex(p["id"], r"^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$")
            self.assertNotIn(p["id"], values)
            self.assertEqual(p["year"], "2024")
            self.assertEqual(p["unit"], "USD")
            self.assertTrue(p["title"].strip() and p["titleId"].strip())
            self.assertIn("FOB", p["definition"])
            self.assertIn("HS 2022", p["definition"])
            self.assertIn("CEPII", p["source"])
            self.assertIn("202601", p["source"])
            self.assertIn("Etalab", p["credit"])
            self.assertIn("2026-01-22", p["credit"])
            self.assertEqual(p["url"], "https://www.cepii.fr/CEPII/en/bdd_modele/bdd_modele_item.asp?id=37")
            self.assertEqual(p["terms"], "https://www.etalab.gouv.fr/wp-content/uploads/2018/11/open-licence.pdf")
            values[p["id"]] = {k: p[k] for k in ("edges", "imports", "exports")}
        # Independent row-wise tally: accumulate imports and exports separately
        # from every selected observation, then group mapped edges by HS family.
        canonical = json.dumps(values, sort_keys=True, separators=(",", ":")).encode()
        self.assertEqual(hashlib.sha256(canonical).hexdigest(),
                         "d68590c2289f2f74e443116f05b345948c1c533903fd0b7d8ee0d0d5694e004f")

    def test_validate_rejects_changed_metadata_links_and_totals(self):
        builder = runpy.run_path(str(BUILD))
        self.assertTrue(callable(builder.get("validate")))
        products = json.loads(PACK.read_bytes())
        atlas = {k for p in products for field in ("imports", "exports") for k in p[field]}
        validate = builder["validate"]
        validate(products, atlas)
        origin, dest, usd = products[0]["edges"][0]
        for field, bad in [("year", "2025"), ("url", "javascript:void(0)"), ("terms", "http://example.org"),
                           ("titleId", ""), ("id", "other"), ("private", "not for export"),
                           ("edges", [[origin, dest, True]]), ("edges", [[origin, dest, -1]]),
                           ("edges", [[origin, dest, usd]] * 2), ("edges", [[origin, origin, usd]]),
                           ("imports", {dest: usd - 1}), ("exports", {origin: usd + 1})]:
            with self.subTest(field=field), self.assertRaises(ValueError):
                validate([products[0] | {field: bad}, *products[1:]], atlas)
        with self.assertRaises(ValueError):
            validate(products, atlas - {"IDN"})
        with self.assertRaises(ValueError):
            validate(products[1:], atlas)
        # A plausible but wrong denominator can still exceed all visible flows.
        changed = dict(products[0]["imports"])
        changed[dest] += 1
        with self.assertRaises(ValueError):
            validate([products[0] | {"imports": changed}, *products[1:]], atlas)

    def test_check_published_file_against_installed_atlas(self):
        proc = subprocess.run([sys.executable, "-IB", str(BUILD), "--check"],
                              capture_output=True, text=True, check=False)
        self.assertEqual(proc.returncode, 0, proc.stderr)
        self.assertIn("20211 links", proc.stdout)
        self.assertIn("219 of 239", proc.stdout)


if __name__ == "__main__":
    unittest.main()
