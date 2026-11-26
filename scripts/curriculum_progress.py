"""Report verified and partially assessed CS2023 targets by knowledge area."""
import argparse
from collections import Counter, defaultdict
from pathlib import Path

from adventure_coverage_join import read_csv


def summarize(scope, assessments, verifications, root):
    targets={row['source_id']: row for row in scope if row['role']=='target'}
    if len(targets)!=sum(row['role']=='target' for row in scope):
        raise ValueError('対象IDが重複しています')
    by_candidate=defaultdict(list)
    for row in assessments:
        by_candidate[row['候補ID']].append(row)
    aliases=defaultdict(set)
    for row in scope:
        if row['role']=='duplicate':
            if row['equivalent_to'] not in targets:
                raise ValueError(f'重複行の対応先が対象外です: {row["source_id"]}')
            aliases[row['equivalent_to']].update(row['ledger_ids'].split('|'))

    verified=set()
    for entry in verifications:
        identifier=entry['source_id']
        if identifier not in targets or identifier in verified:
            raise ValueError(f'対象外または重複した検証記録: {identifier}')
        quests={value.strip() for value in entry['quest_ids'].split(';') if value.strip()}
        required=set(targets[identifier]['ledger_ids'].split('|'))
        if not quests or not all(
            any(record['教材の状態']=='検証済み' and
                quests.intersection(value.strip() for value in record['冒険の依頼ID'].split(';'))
                for record in by_candidate[candidate])
            for candidate in required
        ):
            raise ValueError(f'対象に対応する検証済み評価が揃っていません: {identifier}')
        for key in ('content_evidence','test_evidence','browser_evidence'):
            path=Path(entry[key])
            if path.is_absolute() or '..' in path.parts or not (root/path).is_file():
                raise ValueError(f'{identifier}: 根拠ファイルがありません: {entry[key]}')
        verified.add(identifier)

    results=defaultdict(Counter)
    for identifier,row in targets.items():
        counts=results[row['area'],row['kind']]
        counts['total']+=1
        if identifier in verified:
            counts['verified']+=1
        elif any(record['教材の状態'] in {'部分対応','検証済み'}
                 for candidate in set(row['ledger_ids'].split('|'))|aliases[identifier]
                 for record in by_candidate[candidate]):
            counts['partial']+=1
        else:
            counts['unassessed']+=1
    return results


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--root',type=Path,default=Path(__file__).resolve().parents[1])
    args=parser.parse_args()
    docs=args.root/'docs'
    result=summarize(read_csv(docs/'curriculum-scope.csv'),read_csv(docs/'adventure-curriculum-assessment.csv'),
                     read_csv(docs/'curriculum-verification.csv'),args.root)
    print('| 分野 | トピック 検証済み / 対象 | 学習成果 検証済み / 対象 | トピック 部分対応 | 学習成果 部分対応 |')
    print('| --- | ---: | ---: | ---: | ---: |')
    grand_total=defaultdict(Counter)
    for area in sorted({area for area,_ in result}):
        topic,outcome=(result[area,kind] for kind in ('topic','outcome'))
        for kind,counts in (('topic',topic),('outcome',outcome)):
            grand_total[kind].update(counts)
        print(f'| {area} | {topic["verified"]} / {topic["total"]} | {outcome["verified"]} / {outcome["total"]} | '
              f'{topic["partial"]} | {outcome["partial"]} |')
    topic,outcome=grand_total['topic'],grand_total['outcome']
    print(f'| 合計 | {topic["verified"]} / {topic["total"]} | {outcome["verified"]} / {outcome["total"]} | '
          f'{topic["partial"]} | {outcome["partial"]} |')


if __name__=='__main__':
    main()
