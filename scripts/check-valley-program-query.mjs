import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {stockRows,stockTowns} from '../src/valley-schema-cards.js';
import {correlateStock,embeddedCards,embeddedOrder,embeddedTrials,hostBinding,hostQuery,hostTrials,rowsForOrder,sumOrderRows} from '../src/valley-program-query.js';

const positional=hostTrials.flatMap(([town,minimum])=>[0,1,2].map(mode=>hostBinding(mode,town,minimum)));
const loop=hostTrials.flatMap(([town,minimum])=>[0,1,2].map(mode=>({town,minimum,mode,...sumOrderRows(rowsForOrder(town,minimum),mode)})));
const nested=[false,true].flatMap(empty=>[0,1,2].map(mode=>({empty,...correlateStock(mode,empty)})));
const named=embeddedCards.flatMap((card,index)=>embeddedTrials.map(([town,minimum])=>({
 sql:card.replace('EXEC SQL DECLARE parcels CURSOR FOR ',''),args:{town,minimum},rows:embeddedOrder(index,town,minimum),
})));
const reference=spawnSync(process.platform==='win32'?'python':'python3',['-X','utf8','-c',`
import json, sqlite3, sys
data = json.load(sys.stdin)
db = sqlite3.connect(':memory:')
db.executescript("CREATE TABLE town(id TEXT); CREATE TABLE stock(id TEXT, town_id TEXT, herb TEXT, quantity INTEGER);")
db.executemany('INSERT INTO town VALUES (?)', [[town] for town in data['towns']])
db.executemany('INSERT INTO stock VALUES (?, ?, ?, ?)', data['stock'])
def bind(case):
    try:
        return list(db.execute(data['query'], case['args']))
    except sqlite3.ProgrammingError:
        return None

def read(case):
    cursor = db.cursor()
    try:
        cursor.execute(data['query'], (case['town'], case['minimum']))
        if case['mode'] == 0:
            row = cursor.fetchone()
            taken = [] if row is None else [row]
        else:
            taken = list(cursor)
    finally:
        cursor.close()
    total = len(taken) if case['mode'] == 2 else sum(row[1] for row in taken)
    return {'taken': taken, 'total': total}

results = {
    'version': sqlite3.sqlite_version,
    'positional': [bind(case) for case in data['positional']],
    'loop': [read(case) for case in data['loop']],
    'named': [list(db.execute(case['sql'], case['args'])) for case in data['named']],
    'nested': [],
}
for case in data['nested']:
    if case['empty']:
        db.execute('DELETE FROM stock')
    results['nested'].append(list(db.execute(case['sql'])))
print(json.dumps(results))
`],{input:JSON.stringify({query:hostQuery,stock:stockRows,towns:stockTowns,positional,loop,named,nested}),encoding:'utf8'});
if(reference.status!==0)throw new Error(reference.stderr||'SQLite comparison failed');
const result=JSON.parse(reference.stdout);
assert.deepEqual(result.positional,positional.map(({rows})=>rows));
assert.deepEqual(result.loop,loop.map(({taken,total})=>({taken,total})));
assert.deepEqual(result.named,named.map(({rows})=>rows));
assert.deepEqual(result.nested,nested.map(({rows})=>rows));
console.log(`SQLite ${result.version}: ${positional.length+loop.length+named.length+nested.length} binding, iteration and query trials matched.`);
