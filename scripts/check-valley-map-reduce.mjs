import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {farmAggregation,gatheredBatches,lateCards,updatedAggregation,villageSmallTotals} from '../src/valley-map-reduce.js';

const comparison=spawnSync(process.platform==='win32'?'python':'python3',['-X','utf8','-c',`
from contextlib import closing
import json, sqlite3, sys
data = json.load(sys.stdin)
with closing(sqlite3.connect(':memory:')) as db:
    db.execute('CREATE TABLE receipts (id TEXT PRIMARY KEY, village TEXT, herb TEXT, qty INTEGER)')
    db.executemany('INSERT INTO receipts VALUES (?, ?, ?, ?)', data['initial'])
    by_herb = 'SELECT herb, SUM(qty), COUNT(*) FROM receipts GROUP BY herb'
    totals = list(db.execute(by_herb))
    first = list(db.execute("SELECT village || '・' || herb, SUM(qty), COUNT(*) FROM receipts GROUP BY village, herb"))
    second = list(db.execute('SELECT village, SUM(qty), COUNT(*) FROM receipts GROUP BY village'))
    db.executemany('INSERT INTO receipts VALUES (?, ?, ?, ?) ON CONFLICT(id) DO NOTHING', data['late'])
    updated = list(db.execute(by_herb))
print(json.dumps({'version':sqlite3.sqlite_version,'results':[totals,first,second,updated]}))
`],{input:JSON.stringify({initial:gatheredBatches.flat(),late:lateCards}),encoding:'utf8'});
if(comparison.status!==0)throw new Error(comparison.stderr||'SQLite comparison failed');
const {version,results}=JSON.parse(comparison.stdout);
const {first,second}=villageSmallTotals();
const expected=[farmAggregation().full,first,second,updatedAggregation(2).totals];
for(const [index,reference] of results.entries()){
 const actual=[...expected[index]].map(([key,{sum,count}])=>[key,sum,count]);
 assert.deepEqual(actual.sort(),reference.sort());
}
console.log(`SQLite ${version}: all ${results.length} aggregation stages matched.`);
