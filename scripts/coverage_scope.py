"""Locate corresponding source and ledger entries for the CS2023 range audit."""
import argparse
from collections import Counter, defaultdict
import csv
import hashlib
import io
import json
from pathlib import Path
import re

from coverage_inventory import unit_list

KINDS = {'トピック': 'topic', '学習成果': 'outcome'}
UNSPECIFIED = {'未記載', '明示なし', '記載なし', '原典に明記なし'}
NUMBER = re.compile(r'^([0-9]+)(.*)$')
MANIFEST_COLUMNS = ('source_id', 'area', 'unit', 'kind', 'tier', 'number', 'page',
                    'parent_id', 'role', 'equivalent_to', 'ledger_ids', 'source_sha256')

# These parents include material distinct from their child entries. The existing
# ledgers discuss the topic bodies separately, even when using the same source number.
TOPIC_BODIES = {
    ('DM-Internals', '4'), ('DM-Unstructured', '2'), ('DM-Unstructured', '2.c'),
    ('FPL-Aspect', '4'), ('FPL-Pragmatics', '3'),
    ('GIT-Simulation', '1'), ('GIT-Immersion', '5'), ('GIT-Immersion', '6'),
    ('SE-Teamwork', '4'), ('SE-Reliability', '8'), ('SPD-Common', '1'),
    ('SPD-Web', '2'), ('SPD-Embedded', '1'), ('SPD-Embedded', '5'),
    ('SPD-Interactive', '1.b'),
}
OUTCOME_BODIES = {('AL-Models', '20'), ('GIT-Physical', '5'), ('HCI-Design', '2')}

# Source entries combined or supplemented in the existing ledger.
SPLIT_LEAVES = {('GIT-Shading', '2'), ('OS-Advanced-Files', '6'),
                *(('SEC-Crypto', str(number)) for number in range(12, 16))}
COMBINED_CHILDREN = {
    ('FPL-Scripting', '3.a'),
    ('SE-Design', '5.a.i'), ('SE-Design', '5.a.ii'),
    ('SE-Design', '5.c.i'), ('SE-Design', '5.c.ii'),
    ('SE-Design', '5.e.i'), ('SE-Design', '5.e.ii'), ('SE-Design', '5.e.iii'),
}
SUPPLEMENTED_BODIES = {('GIT-Simulation', '1'), ('GIT-Immersion', '5'), ('GIT-Immersion', '6')}
UNNUMBERED_EXAMPLE = 'OS-SEP:トピック:KA Core・例:例示-プライバシー'
DUPLICATES = {
    'FPL-Types:topic:cs-core:6.f': 'FPL-Types:topic:cs-core:6.c',
    'FPL-Pragmatics:topic:non-core:6': 'FPL-Pragmatics:topic:non-core:3.b',
    'GIT-Animation:topic:ka-core:2.d': 'GIT-Animation:topic:ka-core:2.b',
    'PDC-Evaluation:outcome:ka-core:11': 'PDC-Evaluation:outcome:ka-core:10',
}


def entry_paths(entries):
    path = ()
    previous_kind = None
    used = set()
    base_level = None
    for index, entry in enumerate(entries):
        kind, marker = entry['kind'], entry['marker']
        if marker.isdecimal():
            path = (marker,)
            levels = []
            for child in entries[index + 1:]:
                if child['marker'].isdecimal():
                    break
                if child['list_level'] is not None:
                    levels.append(child['list_level'])
            base_level = min(levels, default=None)
        elif previous_kind != kind or not path:
            raise ValueError(f'No parent for {kind} {marker} on page {entry["page"]}')
        else:
            parent_length = 2 if base_level == 2 and entry['list_level'] == 3 and len(path) >= 2 else 1
            path = path[:parent_length] + (marker,)
        previous_kind = kind
        key = (kind, entry['tier'], path)
        if key in used:
            raise ValueError(f'Repeated source entry {key} on page {entry["page"]}')
        if len(path) > 1 and (kind, entry['tier'], path[:-1]) not in used:
            raise ValueError(f'Missing parent for source entry {key} on page {entry["page"]}')
        used.add(key)
        yield entry, path


def read_ledger(inventory):
    units = defaultdict(lambda: defaultdict(list))
    with inventory.open(encoding='utf-8-sig', newline='') as stream:
        for entry in csv.DictReader(stream):
            unit, kind = entry['知識単位'], KINDS[entry['種別']]
            match = NUMBER.match(entry['原典番号'])
            if match:
                suffix = re.sub(r'[.\-]|本体|例|応答', '', match[2])
                label = (match[1], suffix)
            else:
                label = ('', entry['原典番号'])
            units[unit][kind].append((entry, label))
    return units


def related_rows(entry, path, ledger):
    root, *child = path
    suffix = ''.join(child)
    same_root = [(row, label[1]) for row, label in ledger if label[0] == root]
    direct = [row for row, tail in same_root if tail == suffix]
    if direct:
        same_tier = []
        for row in direct:
            tiers = {None if tier in UNSPECIFIED else tier.removesuffix('・例')
                     for tier in row['区分'].split(' / ')}
            if entry['tier'] in tiers:
                same_tier.append(row)
        if len(same_tier) == 1:
            return 'exact', same_tier
        return 'tier-or-label-review', same_tier or direct
    more_specific = [row for row, tail in same_root if tail.startswith(suffix)]
    ancestor_suffixes = {''.join(child[:size]) for size in range(len(child))}
    less_specific = [row for row, tail in same_root if tail in ancestor_suffixes]
    if more_specific:
        return 'parent-review', more_specific
    if less_specific:
        return 'child-review', less_specific
    return 'missing', []


def audit_rows(source, inventory):
    for unit, entries in source.items():
        for entry, path in entry_paths(entries):
            kind = entry['kind']
            status, candidates = related_rows(entry, path, inventory[unit][kind])
            yield unit, entry, path, status, candidates


def source_id(unit, kind, tier, path):
    return ':'.join((unit, kind, (tier or 'unspecified').replace(' ', '-').lower(), '.'.join(path)))


def make_manifest(source, inventory, areas):
    if source.keys() != areas.keys() or inventory.keys() != areas.keys():
        raise ValueError('The source, knowledge unit catalog, and ledger have different units')
    parents = {
        source_id(unit, entry['kind'], entry['tier'], path[:-1])
        for unit, entries in source.items()
        for entry, path in entry_paths(entries) if len(path) > 1
    }
    rows = []
    linked = set()
    source_text = {}
    standalone = {'topic': set(), 'outcome': set()}
    exceptions = defaultdict(set)
    for unit, entry, path, status, candidates in audit_rows(source, inventory):
        number = '.'.join(path)
        kind, tier = entry['kind'], entry['tier']
        identifier = source_id(unit, kind, tier, path)
        namespace = (unit, number)
        source_text[identifier] = entry['text']
        if identifier not in parents:
            role = 'target'
        elif namespace in (TOPIC_BODIES if kind == 'topic' else OUTCOME_BODIES):
            role = 'target'
            standalone[kind].add(namespace)
        else:
            role = 'parent'
        equivalent_to = DUPLICATES.get(identifier, '')
        if equivalent_to:
            if role != 'target' or identifier in parents:
                raise ValueError(f'{identifier}: repeated entry is not a leaf target')
            role = 'duplicate'
        if status == 'parent-review' and identifier in parents:
            status = 'children'
        if status not in {'exact', 'children'}:
            exceptions[status].add(namespace)
        candidate_ids = [candidate['候補ID'] for candidate in candidates]
        if not candidate_ids:
            raise ValueError(f'{identifier}: no ledger linkage')
        linked.update(candidate_ids)
        rows.append({
            'source_id': identifier, 'area': areas[unit], 'unit': unit, 'kind': kind,
            'tier': tier or '', 'number': number, 'page': str(entry['page']),
            'parent_id': source_id(unit, kind, tier, path[:-1]) if len(path) > 1 else '',
            'role': role, 'equivalent_to': equivalent_to, 'ledger_ids': '|'.join(candidate_ids),
            'source_sha256': hashlib.sha256(entry['text'].encode('utf-8')).hexdigest(),
        })
    if standalone != {'topic': TOPIC_BODIES, 'outcome': OUTCOME_BODIES}:
        raise ValueError('A source parent with an independent body has changed')
    if exceptions != {'parent-review': SPLIT_LEAVES, 'child-review': COMBINED_CHILDREN,
                      'tier-or-label-review': SUPPLEMENTED_BODIES}:
        raise ValueError(f'Unexpected ledger links: {dict(exceptions)}')
    ledger_ids = {row['候補ID'] for kinds in inventory.values()
                  for entries in kinds.values() for row, _ in entries}
    if ledger_ids - linked != {UNNUMBERED_EXAMPLE}:
        raise ValueError(f'Unexpected unmatched ledger IDs: {sorted(ledger_ids - linked)}')
    by_id = {row['source_id']: row for row in rows}
    for duplicate, canonical in DUPLICATES.items():
        first = by_id[canonical]
        second = by_id[duplicate]
        # Keep each source hash exact. Allow the two spellings of ad hoc in the repeat.
        first_text = source_text[canonical].replace('ad-hoc', 'ad hoc')
        second_text = source_text[duplicate].replace('ad-hoc', 'ad hoc')
        fields = ('unit', 'kind', 'tier')
        if (first['role'] != 'target' or first_text != second_text
                or any(first[field] != second[field] for field in fields)):
            raise ValueError(f'{duplicate}: source no longer matches {canonical}')
    # This example is described in the prose between the lists on printed p. 215.
    # Preserve the ledger link without adding an independent numbered target.
    rows.append({'source_id': 'OS-SEP:topic:ka-core:privacy-example', 'area': areas['OS-SEP'],
                 'unit': 'OS-SEP', 'kind': 'topic', 'tier': 'KA Core', 'number': '',
                 'page': '215', 'parent_id': '', 'role': 'example',
                 'equivalent_to': '', 'ledger_ids': UNNUMBERED_EXAMPLE, 'source_sha256': ''})
    return rows


def print_summary(rows, areas):
    totals = Counter((row['area'], row['kind']) for row in rows if row['role'] == 'target')
    print('area,topics,outcomes')
    for area in dict.fromkeys(areas.values()):
        print(f'{area},{totals[area, "topic"]},{totals[area, "outcome"]}')
    full = Counter(row['kind'] for row in rows if row['role'] == 'target')
    print(f'TOTAL,{full["topic"]},{full["outcome"]}')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('source', type=Path, help='JSON from coverage_source.py --cross-check')
    parser.add_argument('inventory', type=Path, help='Existing inventory CSV')
    parser.add_argument('--review', type=Path, help='Write entries requiring review to a local CSV')
    manifest = parser.add_mutually_exclusive_group()
    manifest.add_argument('--manifest', type=Path, help='Save the verified source-to-ledger scope CSV')
    manifest.add_argument('--check-manifest', type=Path, help='Check an existing source-to-ledger scope CSV')
    args = parser.parse_args()
    source = json.loads(args.source.read_text(encoding='utf-8'))
    inventory = read_ledger(args.inventory)
    if args.manifest or args.check_manifest:
        catalog = Path(__file__).resolve().parents[1] / 'docs' / 'knowledge-units.md'
        areas = {unit: area for area, unit in unit_list(catalog)}
        rows = make_manifest(source, inventory, areas)
        output = io.StringIO(newline='')
        writer = csv.DictWriter(output, fieldnames=MANIFEST_COLUMNS, lineterminator='\n')
        writer.writeheader()
        writer.writerows(rows)
        if args.manifest:
            args.manifest.write_text(output.getvalue(), encoding='utf-8', newline='\n')
        elif args.check_manifest.read_text(encoding='utf-8') != output.getvalue():
            raise ValueError(f'{args.check_manifest}: scope manifest differs from the source and ledger')
        print_summary(rows, areas)
    counts = Counter()
    review = []
    linked = set()
    for unit, entry, path, status, rows in audit_rows(source, inventory):
        kind = entry['kind']
        counts[kind, status] += 1
        linked.update(row['候補ID'] for row in rows)
        if status != 'exact':
            review.append((unit, kind, entry['tier'], '.'.join(path), entry['page'], status,
                           entry['text'], ' / '.join(row['候補ID'] for row in rows)))
    for (kind, status), count in sorted(counts.items()):
        print(f'{kind} {status}: {count}')
    for unit, kinds in inventory.items():
        for kind, entries in kinds.items():
            for row, _ in entries:
                if row['候補ID'] not in linked:
                    counts[kind, 'ledger-only'] += 1
                    review.append((unit, kind, row['区分'], row['原典番号'], None, 'ledger-only',
                                   '', row['候補ID']))
    for kind in KINDS.values():
        print(f'{kind} ledger-only: {counts[kind, "ledger-only"]}')
    if args.review:
        with args.review.open('w', encoding='utf-8-sig', newline='') as stream:
            writer = csv.writer(stream)
            writer.writerow(('unit', 'kind', 'tier', 'number', 'page', 'status', 'source', 'candidate_ids'))
            writer.writerows(review)


if __name__ == '__main__':
    main()
