import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {indexFixture,ledgerSqlIndex} from '../src/valley-ledger-indexes.js';

const cases=[0,1,2].map(index=>({
 local:ledgerSqlIndex(index,false),wide:ledgerSqlIndex(index,true),
}));
const comparison=spawnSync(process.platform==='win32'?'python':'python3',['-X','utf8','-c',`
from contextlib import closing
import json, sqlite3, sys
data = json.load(sys.stdin)
def trial(sql):
    with closing(sqlite3.connect(':memory:')) as db:
        db.execute('CREATE TABLE delivery(id INTEGER PRIMARY KEY, village TEXT, quantity INTEGER)')
        db.executemany('INSERT INTO delivery VALUES (?, ?, ?)', data['rows'])
        db.execute(sql)
        columns = [row[2] for row in db.execute("PRAGMA index_info('delivery_search')")]
        local = "SELECT id FROM delivery INDEXED BY delivery_search WHERE village = 'E' AND quantity >= 10 ORDER BY id"
        wide = 'SELECT id FROM delivery INDEXED BY delivery_search WHERE quantity >= 10 ORDER BY id'
        return {'columns':columns,'local': [row[0] for row in db.execute(local)], 'wide': [row[0] for row in db.execute(wide)],
                'planLocal': [row[3] for row in db.execute('EXPLAIN QUERY PLAN '+local)],
                'planWide': [row[3] for row in db.execute('EXPLAIN QUERY PLAN '+wide)]}
print(json.dumps({'version':sqlite3.sqlite_version,'results':[trial(sql) for sql in data['sql']]}))
`],{input:JSON.stringify({rows:indexFixture,sql:cases.map(({local})=>local.sql)}),encoding:'utf8'});
if(comparison.status!==0)throw new Error(comparison.stderr||'SQLite comparison failed');
const {version,results}=JSON.parse(comparison.stdout);
for(const [index,item] of results.entries()){
 const {local,wide}=cases[index];
 assert.deepEqual(item.columns,local.fields);
 assert.deepEqual(item.local,local.rows);
 assert.deepEqual(item.wide,wide.rows);
}
assert.match(results[1].planLocal.join(' '),/village=\? AND quantity>\?/);
assert.match(results[0].planWide.join(' '),/quantity>\?/);
console.log(`SQLite ${version}: ${results.length} CREATE INDEX statements and ${results.length*2} query results matched.`);
