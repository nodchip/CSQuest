import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'scripts'))
from curriculum_progress import summarize


class CurriculumProgressTest(unittest.TestCase):
    def setUp(self):
        self.scope = [
            {'source_id': 'a', 'area': 'MSF', 'kind': 'outcome', 'role': 'target',
             'ledger_ids': 'a1|a2'},
            {'source_id': 'alias', 'role': 'duplicate', 'equivalent_to': 'a',
             'ledger_ids': 'a3'},
            {'source_id': 'b', 'area': 'MSF', 'kind': 'topic', 'role': 'target',
             'ledger_ids': 'b1'},
            {'source_id': 'parent', 'role': 'parent', 'ledger_ids': 'a1|b1'},
        ]
        self.verification = {
            'source_id': 'a', 'quest_ids': 'task; another',
            **{key: 'tests/curriculum_progress_test.py'
               for key in ('content_evidence', 'test_evidence', 'browser_evidence')},
        }

    def test_a_partial_alias_adds_only_one_partially_assessed_target(self):
        assessments = [{'候補ID': 'a3', '教材の状態': '部分対応', '冒険の依頼ID': 'task'}]
        summary = summarize(self.scope, assessments, [], ROOT)
        self.assertEqual(summary['MSF', 'outcome'], {'total': 1, 'partial': 1})
        self.assertEqual(summary['MSF', 'topic'], {'total': 1, 'unassessed': 1})

    def test_a_split_target_requires_verified_evidence_for_both_parts(self):
        one = {'候補ID': 'a1', '教材の状態': '検証済み', '冒険の依頼ID': 'task'}
        two = {'候補ID': 'a2', '教材の状態': '検証済み', '冒険の依頼ID': 'another'}
        with self.assertRaises(ValueError):
            summarize(self.scope, [one], [self.verification], ROOT)
        summary = summarize(self.scope, [one, two], [self.verification], ROOT)
        self.assertEqual(summary['MSF', 'outcome'], {'total': 1, 'verified': 1})

    def test_a_duplicate_cannot_be_counted_or_referenced_as_a_target(self):
        with self.assertRaises(ValueError):
            summarize(self.scope, [], [{**self.verification, 'source_id': 'alias'}], ROOT)


if __name__ == '__main__':
    unittest.main()
