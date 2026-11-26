import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {divisionQuery,joinedQuery,projectedQuery,queryDeliveries,queryRequests,queryTowns,setQuery} from '../src/valley-query-cards.js';

const queries=[
 ...[3,4].flatMap(join=>[0,5].map(where=>joinedQuery([2,1,join,where]))),
 ...[0,1,2].map(projectedQuery),...[0,1,2,3].map(setQuery),
 ...[false,true].flatMap(empty=>[0,1,2].map(index=>({...divisionQuery(index,empty),empty}))),
];
const reference=spawnSync(process.platform==='win32'?'python':'python3',['-X','utf8','-c',`
import json, sqlite3, sys
data = json.load(sys.stdin)
db = sqlite3.connect(':memory:')
db.executescript("""
 CREATE TABLE town(id TEXT PRIMARY KEY, name TEXT);
 CREATE TABLE delivery(town_id TEXT, herb TEXT, quantity INTEGER);
 CREATE TABLE required(herb TEXT PRIMARY KEY);
 CREATE VIEW morning AS SELECT town_id FROM delivery WHERE herb = 'mint';
 CREATE VIEW evening AS SELECT town_id FROM delivery WHERE herb = 'sage';
""")
db.executemany('INSERT INTO town VALUES (?, ?)', data['towns'])
db.executemany('INSERT INTO delivery VALUES (?, ?, ?)', data['deliveries'])
def run(query):
    db.execute('DELETE FROM required')
    if not query.get('empty'):
        db.executemany('INSERT INTO required VALUES (?)', [[herb] for herb in data['requests']])
    return list(db.execute(query['sql']))
print(json.dumps({'version': sqlite3.sqlite_version, 'results': [run(query) for query in data['queries']]}))
`],{input:JSON.stringify({towns:queryTowns,deliveries:queryDeliveries,requests:queryRequests,queries}),encoding:'utf8'});
if(reference.status!==0)throw new Error(reference.stderr||'SQLite comparison failed');
const {version,results}=JSON.parse(reference.stdout);
const unordered=rows=>rows.map(row=>JSON.stringify(row)).sort();
for(const [i,query] of queries.entries())assert.deepEqual(unordered(query.rows),unordered(results[i]),query.sql);
console.log(`SQLite ${version}: ${queries.length} SQL statements matched.`);
