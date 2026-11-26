import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {modelCases,modelInsertTrials,modelParents,modelSchema} from '../src/valley-er-model.js';

const cases=Object.entries(modelCases).flatMap(([kind,{table,other,rows}])=>[0,1,2].map(index=>({
 kind,table,other,rows,schema:modelSchema(kind,index),result:modelInsertTrials(kind,index),
})));
const reference=spawnSync(process.platform==='win32'?'python':'python3',['-X','utf8','-c',`
import json, sqlite3, sys
from contextlib import closing
data = json.load(sys.stdin)
def trial(case):
    with closing(sqlite3.connect(':memory:')) as db:
        db.execute('PRAGMA foreign_keys = ON')
        other = case['other']
        db.execute('CREATE TABLE ' + other + ' (id TEXT PRIMARY KEY)')
        db.executemany('INSERT INTO ' + other + ' VALUES (?)', [[value] for value in data['parents'][other]])
        if case['kind'] != 'village':
            db.execute('CREATE TABLE member (member_id TEXT PRIMARY KEY)')
            db.executemany('INSERT INTO member VALUES (?)', [[value] for value in data['parents']['member']])
        db.execute(case['schema'])
        table = case['table']
        markers = ', '.join(['?'] * len(case['rows'][0]))
        accepted = []
        for row in case['rows']:
            try:
                db.execute('INSERT INTO ' + table + ' VALUES (' + markers + ')', row)
                accepted.append(True)
            except sqlite3.IntegrityError:
                accepted.append(False)
        return {'accepted': accepted, 'rows': list(db.execute('SELECT * FROM ' + table + ' ORDER BY rowid'))}
print(json.dumps({'version': sqlite3.sqlite_version, 'results': [trial(case) for case in data['cases']]}))
`],{input:JSON.stringify({parents:modelParents,cases}),encoding:'utf8'});
if(reference.status!==0)throw new Error(reference.stderr||'SQLite comparison failed');
const {version,results}=JSON.parse(reference.stdout);
for(const [index,model] of cases.entries())assert.deepEqual(results[index],model.result,model.schema);
console.log(`SQLite ${version}: ${cases.length} schemas and ${cases.flatMap(item=>item.rows).length} insertions matched.`);
