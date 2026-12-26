"""Offline regression tests for the public country pack."""
import datetime
import json
from pathlib import Path
import subprocess
import sys
import unittest
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]
PACK = ROOT / 'atlas/places.json'


class Places(unittest.TestCase):
    def test_trade_partner_names_read_as_prose(self):
        data = self.profiles()
        self.assertIn('the United States and the United Arab Emirates', data['IND']['relations'])
        for p in data.values():
            self.assertNotRegex(p.get('relations', ''), r'\b(USA|UAE|NZ|UK)\b')

    def test_geographic_context_is_place_specific(self):
        data = self.profiles()
        self.assertIn('Suez', data['EGY'].get('why', ''))
        self.assertIn('Malacca', data['MYS'].get('why', ''))
        self.assertIn('Hormuz', data['OMN'].get('why', ''))
        captions = [p['why'] for p in data.values() if 'why' in p]
        self.assertEqual(len(captions), len(set(captions)))

    def test_avoid_conflicting_independence_days_and_undated_rankings(self):
        data = self.profiles()
        for code in ('BGD', 'BIH', 'LBY'):
            self.assertNotRegex(data[code]['history'][0]['text'], r' on \d+ ')
        for code in ('FSM', 'MHL'):
            self.assertNotIn('1986', [e['year'] for e in data[code]['history']])
        self.assertNotIn('largest', data['IND']['resources'])

    def test_indonesia_bilingual_case(self):
        p = self.profiles()['IDN']
        for k in ('capital', 'government', 'region', 'terrain', 'industries', 'resources',
                  'why', 'relations', 'developments'):
            self.assertTrue(p.get(k) and p.get(k + 'Id'), k)
        self.assertIn('62%', p['whyId'])
        self.assertIn('2024', p['why'])
        self.assertIn('ASEAN', p['relationsId'])
        self.assertIn('2023', p['developmentsId'])
        self.assertTrue(all(e['textId'] for e in p['history']))
        self.assertTrue({'1945', '1949', '1950', '1998', '2004', '2024'} <=
                        {e['year'] for e in p['history']})
        self.assertEqual([(e['name'], e['date']) for e in p['leaders']],
                         [('Prabowo Subianto', '2024-10-20'),
                          ('Gibran Rakabuming Raka', '2024-10-20')])

    def test_historical_dates_stay_on_subject_with_evidence(self):
        data = self.profiles()
        for code, p in data.items():
            with self.subTest(place=code):
                events = p.get('history', [])
                self.assertTrue(events)
                years = [int(e['year']) for e in events]
                self.assertEqual(years, sorted(set(years)))
                for e in events:
                    self.assertRegex(e['year'], r'^\d{3,4}$')
                    self.assertTrue(e['text'].endswith('.'))
                    self.assertIn(e['url'], [s['url'] for s in p['sources']])
        self.assertIn('Federation', data['AUS']['history'][0]['text'])
        self.assertIn('1947', [e['year'] for e in data['IND']['history']])
        self.assertIn('1950', [e['year'] for e in data['IND']['history']])
        self.assertNotIn('independence', data['JPN']['history'][0]['text'].lower())
        self.assertEqual(data['IOA']['history'][0]['url'], data['IOA']['sources'][1]['url'])

    def test_only_unambiguous_dated_office_entries(self):
        data = self.profiles()
        self.assertGreaterEqual(sum('leaders' in p for p in data.values()), 165)
        for code, p in data.items():
            with self.subTest(place=code):
                seen = set()
                for entry in p.get('leaders', []):
                    self.assertEqual(set(entry), {'role', 'name', 'date', 'url'})
                    self.assertIn(entry['url'], [s['url'] for s in p['sources']])
                    self.assertNotRegex(entry['name'], r'^(?:of |and )|[<>()]|since|vacant')
                    self.assertNotIn(entry['name'], seen)
                    seen.add(entry['name'])
                    self.assertLessEqual(datetime.date.fromisoformat(entry['date']),
                                         datetime.date(2026, 1, 22))
        self.assertEqual(data['USA']['leaders'][0]['date'], '2025-01-20')
        self.assertNotIn('leaders', data['MHL'])  # dubious date, do not repair
        self.assertFalse(any(l['role'] == 'Prime Minister' for l in data['ROU']['leaders']))

    def test_institutions_and_economies_are_dated_plain_text(self):
        data = self.profiles()
        for field in ('capital', 'government', 'resources', 'industries'):
            self.assertGreaterEqual(sum(field in p for p in data.values()), 210)
        self.assertEqual(data['AUT']['capital'], 'Vienna')
        self.assertEqual(data['AUS']['capital'], 'Canberra')
        self.assertEqual(data['BRA']['capital'], 'Brasília')
        self.assertIn('Sucre', data['BOL']['capital'])
        self.assertNotIn('government', data['ESH'])
        self.assertNotIn('capital', data['ATA'])
        self.assertIn('2023', data['IND']['relations'])
        for code, p in data.items():
            with self.subTest(place=code):
                for s in (v for v in p.values() if isinstance(v, str)):
                    self.assertTrue(s.strip() and s.strip() == s)
                    self.assertNotRegex(s, r'[<>]|&\w+;|\.\.\.|…|^(?:NA|none|N/A)$|[,;]$')
                    self.assertEqual(s.count('('), s.count(')'))

    def profiles(self):
        self.assertTrue(PACK.exists(), 'No country pack')
        self.assertLessEqual(PACK.stat().st_size, 750_000)
        return json.loads(PACK.read_text(encoding='utf-8'))

    def test_geography_bound_to_canonical_places(self):
        data = self.profiles()
        js = """
          const map = require('@cublya/world-atlas/countries-50m.json');
          console.log(JSON.stringify(map.objects.countries.geometries.map(
            ({properties:p}) => p.isoA3 || p.adm0A3)));
        """
        ids = json.loads(subprocess.check_output(['node', '-e', js], cwd=ROOT))
        self.assertEqual(len(data), 239)
        self.assertCountEqual(data.keys(), ids)
        for code, p in data.items():
            with self.subTest(place=code):
                self.assertTrue(p['region'] and p['terrain'] and p['sources'])
                for src in p['sources']:
                    parsed = urlsplit(src['url'])
                    self.assertTrue(src['label'] and parsed.hostname)
                    self.assertEqual(parsed.scheme, 'https')
        self.assertIn('West Bank', data['PSE']['terrain'])
        self.assertIn('Gaza', data['PSE']['terrain'])
        self.assertIn('Christmas Island', data['IOA']['terrain'])
        self.assertIn('Karakoram', data['KAS']['region'])
        self.assertIn('Finland', data['ALA']['region'])

    def test_reject_unreviewed_archive_before_parsing(self):
        result = subprocess.run([sys.executable, '-B', ROOT / 'scripts/places.py', __file__],
                                capture_output=True, text=True)
        self.assertNotEqual(result.returncode, 0)
        self.assertIn('Unreviewed Factbook archive', result.stderr)
