import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {externalItems} from '../src/external-sort.js';
import {mergeLeft,mergeRight} from '../src/merge-join-lab.js';
import {externalSortTrace,projectedVillages,queryJoin,queryProjection} from '../src/valley-query-operators.js';

const comparison=spawnSync(process.platform==='win32'?'python':'python3',['-X','utf8','-c',`
from contextlib import closing
import json, sqlite3, sys
data = json.load(sys.stdin)
with closing(sqlite3.connect(':memory:')) as db:
    db.executescript('CREATE TABLE orders (seq INTEGER, village TEXT); CREATE TABLE pages (id INTEGER); CREATE TABLE people (person_id TEXT, key INTEGER); CREATE TABLE jobs (job_id TEXT, key INTEGER);')
    db.executemany('INSERT INTO orders VALUES (?,?)', enumerate(data['villages']))
    db.executemany('INSERT INTO pages VALUES (?)', [[page] for page in data['pages']])
    db.executemany('INSERT INTO people VALUES (:id,:key)', data['left'])
    db.executemany('INSERT INTO jobs VALUES (:id,:key)', data['right'])
    queries = ['SELECT village FROM orders ORDER BY seq', 'SELECT DISTINCT village FROM orders ORDER BY village',
      "SELECT person_id || '・' || job_id FROM people NATURAL JOIN jobs", 'SELECT id FROM pages ORDER BY id']
    results = [[row[0] for row in db.execute(query)] for query in queries]
print(json.dumps({'version':sqlite3.sqlite_version,'results':results}))
`],{input:JSON.stringify({villages:projectedVillages,pages:externalItems,left:mergeLeft,right:mergeRight}),encoding:'utf8'});
if(comparison.status!==0)throw new Error(comparison.stderr||'SQLite comparison failed');
const {version,results:[projection,distinct,join,sorted]}=JSON.parse(comparison.stdout);
assert.deepEqual(queryProjection(0),projection);
assert.deepEqual(queryProjection(1),distinct);
for(const index of [0,1,2])assert.deepEqual(queryJoin(index).pairs.sort(),join.slice().sort());
for(const mode of ['small','large'])assert.deepEqual(externalSortTrace(mode).order,sorted);
console.log(`SQLite ${version}: projection, distinct, three joins and both sort widths matched.`);
