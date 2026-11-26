"""Extract numbered curriculum lists from the official CS2023 report."""
import argparse
from collections import Counter
import csv
import html
import json
from pathlib import Path
import re
import unicodedata

from coverage_inventory import unit_list


HEADINGS = re.compile(r'<(h[1-6])\b[^>]*>(.*?)</\1>', re.I | re.S)
PARAGRAPHS = re.compile(r'<(p|li)\b([^>]*)>(.*?)</\1>', re.I | re.S)
WORD_MARKER = re.compile(r'<!\[if !supportLists\]>(.*?)<!\[endif\]>', re.S)
WORD_LEVEL = re.compile(r'mso-list:\s*l\d+\s+level(\d+)\s+lfo\d+')
OUTCOMES = re.compile(r'Illustrative Learning Outcomes[\s:;]*', re.I)
CORE = re.compile(r'(CS[ -]Core|KA[ -]Core|None?-core)(?:\s+Topics)?[\s:;]*'
                  r'(?:\((?:See also:|including) .+\))?', re.I)
CORE_NAMES = {'cs core': 'CS Core', 'cs-core': 'CS Core', 'ka core': 'KA Core',
              'ka-core': 'KA Core', 'non-core': 'Non-core', 'none-core': 'Non-core'}
PDF_MARKER = re.compile(r'^(\d{1,2}|[a-z]|[ivx]{2,5})[.)](?:\s+|$)', re.I)
CATALOG_ROW = re.compile(r'^\| [A-Z]+ \| ([A-Z]+-[A-Za-z/\-]+) \| [^|]*\| (\d+) \|', re.M)
END_OF_UNIT_LISTS = {'Professional Dispositions', 'Mathematics Requirements',
                     'Course Packaging Suggestions', 'References'}


def text(fragment):
    return ' '.join(html.unescape(re.sub(r'<[^>]+>', '', fragment)).split())


def extract_units(report, units):
    headings = list(HEADINGS.finditer(report))
    wanted = set(units)
    sections = {}
    for heading, next_heading in zip(headings, headings[1:]):
        if heading[1].lower() != 'h3':
            continue
        label = text(heading[2])
        match = re.match(r'[A-Z]+-[A-Za-z/\-]+', label)
        if not match or match[0] not in wanted:
            continue
        unit = match[0]
        if unit in sections:
            raise ValueError(f'{unit}: repeated source heading')
        sections[unit] = report[heading.end():next_heading.start()]
    if wanted != sections.keys():
        raise ValueError(f'Missing source headings: {sorted(wanted - sections.keys())}')
    return sections


def extract_rows(section):
    kind = 'topic'
    tier = None
    rows = []
    for paragraph in PARAGRAPHS.finditer(section):
        tag, attributes, body = paragraph.groups()
        marker = WORD_MARKER.search(body)
        level = WORD_LEVEL.search(attributes)
        label = text(body[marker.end():] if marker else body)
        inline_number = re.match(r'([0-9]{1,2})\.\s+(.*)', label) if not marker else None
        if not label:
            continue
        if not marker and not inline_number and not level and tag.lower() == 'p':
            if OUTCOMES.fullmatch(label):
                kind = 'outcome'
                tier = None
            elif match := CORE.fullmatch(label):
                tier = CORE_NAMES[match[1].lower()]
            continue
        number = text(marker[1]).rstrip('.)') if marker else None
        list_level = int(level[1]) if level else None
        if inline_number:
            number, label = inline_number.groups()
            list_level = 1
        rows.append({
            'kind': kind,
            'tier': tier,
            'list_level': list_level,
            'marker': number,
            'text': label,
        })
    return rows


def pdf_lines(report):
    import pymupdf

    with pymupdf.open(report) as document:
        for page in document:
            lines = []
            for block in page.get_text('dict')['blocks']:
                for line in block.get('lines', []):
                    label = ''.join(span['text'] for span in line['spans']).strip()
                    if label:
                        x, y, _, _ = line['bbox']
                        lines.append((round(y, 1), x, label))
            for y, x, label in sorted(lines):
                yield page.number + 1, y, x, label


def extract_pdf_rows(report, catalog):
    unit_pages = {unit: int(page) for unit, page in CATALOG_ROW.findall(catalog)}
    expected = set(unit_pages)
    units = {}
    current = None
    tier = None
    kind = 'topic'
    previous_marker = None
    for page, y, x, label in pdf_lines(report):
        if page >= 317:
            break
        heading = re.match(r'[A-Z]+-[A-Za-z/\-]+', label)
        if heading and unit_pages.get(heading[0]) == page and x < 100:
            current = heading[0]
            if current in units:
                raise ValueError(f'{current}: repeated PDF heading')
            units[current] = []
            tier, kind = None, 'topic'
            previous_marker = None
            continue
        if current is None or y > 720:
            continue
        if x <= 82 and label in END_OF_UNIT_LISTS:
            current = None
        elif x <= 82 and OUTCOMES.fullmatch(label):
            tier, kind = None, 'outcome'
        elif x <= 82 and (match := CORE.fullmatch(label)):
            tier = CORE_NAMES[match[1].lower()]
        elif ((match := PDF_MARKER.match(label))
              and (x <= 150 or x <= 175 and re.fullmatch(r'[ivx]+', match[1]))):
            row = {'kind': kind, 'tier': tier, 'page': page, 'x': round(x, 2),
                   'marker': match[1], 'text': label[match.end():]}
            units[current].append(row)
            previous_marker = (page, y, x, row)
        elif previous_marker:
            line_page, line_y, line_x, row = previous_marker
            if page == line_page and y == line_y and x > line_x and not row['text']:
                row['text'] = label
    if expected != units.keys():
        raise ValueError(f'Missing PDF headings: {sorted(expected - units.keys())}')
    return units


def normalized_text(value):
    return re.sub(r'[^a-z0-9]', '', unicodedata.normalize('NFKD', value).lower())


def reconcile_editions(html_rows, pdf_rows):
    result = {}
    for unit, entries in html_rows.items():
        if len(entries) != len(pdf_rows[unit]):
            raise ValueError(f'{unit}: PDF and HTML have different list lengths')
        result[unit] = []
        for index, (web, pdf) in enumerate(zip(entries, pdf_rows[unit]), start=1):
            a, b = (normalized_text(row['text']) for row in (web, pdf))
            if (web['kind'] != pdf['kind'] or web['tier'] != pdf['tier']
                    or web['marker'] not in (None, pdf['marker'])
                    or not a or not b or not (a.startswith(b[:18]) or b.startswith(a[:18]))):
                raise ValueError(f'{unit} row {index}: PDF and HTML disagree')
            row = {**web, 'marker': pdf['marker'], 'page': pdf['page'], 'pdf_x': pdf['x']}
            if match := re.search(r'\[(CS Core|KA Core|Non-core)\]\s*$', web['text'], re.I):
                row['tier'] = CORE_NAMES[match[1].lower()]
            result[unit].append(row)
    return result


def compare_counts(rows, inventory):
    counts = Counter()
    inventory_numbers = {}
    with inventory.open(encoding='utf-8-sig', newline='') as source:
        for row in csv.DictReader(source):
            kind = {'トピック': 'topic', '学習成果': 'outcome'}[row['種別']]
            key = (row['知識単位'], kind)
            counts[key] += 1
            if match := re.match(r'[0-9]+', row['原典番号']):
                inventory_numbers.setdefault(key, set()).add(int(match[0]))
    different = 0
    for unit, entries in rows.items():
        extracted = Counter(row['kind'] for row in entries)
        topics = counts[unit, 'topic']
        outcomes = counts[unit, 'outcome']
        if (extracted['topic'], extracted['outcome']) != (topics, outcomes):
            print(f"{unit}: topics {extracted['topic']}/{topics}, outcomes {extracted['outcome']}/{outcomes}")
            different += 1
    print(f'{different} knowledge units with different list and inventory row counts')
    print('Top-level numbers to check against the PDF:')
    for unit, entries in rows.items():
        for kind in ('topic', 'outcome'):
            source_numbers = Counter(int(row['marker']) for row in entries
                                     if row['kind'] == kind and (row['marker'] or '').isdecimal())
            inventory_set = inventory_numbers.get((unit, kind), set())
            source_set = set(source_numbers)
            repeated = sorted(number for number, count in source_numbers.items() if count > 1)
            if source_set != inventory_set or repeated:
                print(f'{unit} {kind}: source only {sorted(source_set - inventory_set)}, '
                      f'inventory only {sorted(inventory_set - source_set)}, repeated {repeated}')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('report', type=Path, help='Official CS2023-Report.htm file or CS2023 PDF (requires PyMuPDF)')
    parser.add_argument('output', type=Path, help='Local JSON extraction for comparison')
    parser.add_argument('--inventory', type=Path, help='Print unit-level list counts against the inventory CSV')
    parser.add_argument('--cross-check', type=Path, metavar='PDF', help='Reconcile HTML list entries against the official PDF')
    args = parser.parse_args()
    catalog = Path(__file__).resolve().parents[1] / 'docs' / 'knowledge-units.md'
    units = unit_list(catalog)
    if args.report.suffix.lower() == '.pdf':
        if args.cross_check:
            parser.error('--cross-check requires the HTML report as the first argument')
        rows = extract_pdf_rows(args.report, catalog.read_text(encoding='utf-8'))
    else:
        report = args.report.read_text(encoding='cp1252')
        source = extract_units(report, [unit for _, unit in units])
        rows = {unit: extract_rows(section) for unit, section in source.items()}
        if args.cross_check:
            pdf = extract_pdf_rows(args.cross_check, catalog.read_text(encoding='utf-8'))
            rows = reconcile_editions(rows, pdf)
            print('PDF and HTML list entries agree on order, kind, tier, and matched text prefixes')
    empty = [unit for unit, items in rows.items() if not items]
    if empty:
        raise ValueError(f'No list entries extracted: {empty}')
    args.output.write_text(json.dumps(rows, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    counts = Counter(row['kind'] for items in rows.values() for row in items)
    print(f'{len(rows)} knowledge units; {counts["topic"]} topic and {counts["outcome"]} outcome list rows')
    if args.inventory:
        compare_counts(rows, args.inventory)


if __name__ == '__main__':
    main()
