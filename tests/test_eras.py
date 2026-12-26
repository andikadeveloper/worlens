"""Offline snapshot contract. Pass --inputs DIR to also replay pinned source bytes."""
import argparse
import importlib.util
import json
from pathlib import Path
import subprocess
import sys
import unittest

ROOT = Path(__file__).resolve().parents[1]
SNAPSHOT = ROOT / 'atlas/eras.json'
inputs = None


class Eras(unittest.TestCase):
    def test_selected_observations(self):
        self.assertTrue(SNAPSHOT.exists(), 'No decades in the offline reader')
        tracks = json.loads(SNAPSHOT.read_bytes())
        self.assertEqual(set(tracks), {'gdp', 'population', 'fertility', 'life', 'oil'})
        for k, t in tracks.items():
            end = 2024 if k in ('fertility', 'life') else 2025
            self.assertEqual(t['years'], ([1973] if k == 'oil' else []) +
                             list(range(1975 if k == 'oil' else 1960, 2021, 5)) + [end])
            self.assertGreater(len(t['rows']), 190)
            self.assertNotIn('WLD', t['rows'])
            for row in t['rows'].values():
                self.assertEqual(len(row), len(t['years']))
                self.assertTrue(any(x is not None for x in row))
                for x in row:
                    if x is not None:
                        self.assertIn(type(x), (float, int))
                        self.assertGreaterEqual(x, 0)
        self.assertIsNone(tracks['gdp']['rows']['IDN'][0])
        self.assertEqual(tracks['gdp']['rows']['USA'][0], 541988586206.897)
        self.assertEqual(tracks['population']['rows']['CHN'][0], 667070000)
        self.assertEqual(tracks['fertility']['rows']['IDN'][0], 5.505)
        self.assertEqual(tracks['life']['rows']['IDN'][-1], 71.288)
        self.assertEqual(tracks['oil']['rows']['USA'][-1], 13661.933671232877)
        self.assertIn(0, [x for row in tracks['oil']['rows'].values() for x in row])

    def test_reject_drift_and_keep_zeros(self):
        spec = importlib.util.spec_from_file_location('eras', ROOT / 'scripts/eras.py')
        eras = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(eras)
        with self.assertRaisesRegex(ValueError, 'Catalog mismatch'):
            eras.check_overlap({'IDN': {2025: 0}}, 'IDN', {}, ['2025'])
        grid = {str(n): {1990: 0, 2000: 2} for n in range(190)}
        grid['WLD'] = {1990: 0, 1995: 42, 2000: 100}
        with self.assertRaisesRegex(ValueError, 'coverage'):
            eras.compact('test', [1990, 1995, 2000], grid)
        grid['0'][1995] = 4
        self.assertEqual(eras.compact('test', [1990, 1995, 2000], grid)['rows']['1'], [0, None, 2])
        eras.PINS['eras.json'] = 'unreviewed'
        with self.assertRaisesRegex(ValueError, 'Review source edition'):
            eras.checked(ROOT / 'atlas', 'eras.json')

    def test_verified_input_is_a_snapshot(self):
        import hashlib
        from tempfile import TemporaryDirectory
        spec = importlib.util.spec_from_file_location('eras', ROOT / 'scripts/eras.py')
        eras = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(eras)
        with TemporaryDirectory() as tmp:
            path = Path(tmp) / 'source'
            data = b'approved input'
            eras.PINS[path.name] = hashlib.sha256(data).hexdigest()
            for replace in [False, True]:
                path.write_bytes(data)
                snapshot = eras.checked(path.parent, path.name)
                if replace:
                    path.rename(path.with_suffix('.old'))
                path.write_bytes(b'changed after verification')
                self.assertEqual(snapshot, data)

    def test_source_guard(self):
        subprocess.run(['node', '--input-type=module', '-e', """
          import { checkEntry } from './scripts/check-source.mjs'
          import { readFileSync } from 'node:fs'
          import assert from 'node:assert/strict'
          const path = 'atlas/eras.json'
          checkEntry(path, '100644', readFileSync(path))
          assert.throws(() => checkEntry(path, '100644', Buffer.from('{}')), /public pack digest/)
        """], cwd=ROOT, check=True)

    def test_rebuild(self):
        if not inputs:
            self.skipTest('Pass --inputs DIR to compare reviewed files')
        else:
            self.assertEqual(subprocess.check_output([sys.executable, ROOT / 'scripts/eras.py', inputs]),
                             SNAPSHOT.read_bytes())


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--inputs')
    inputs = parser.parse_args().inputs
    unittest.main(argv=[sys.argv[0]])
