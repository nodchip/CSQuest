import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {modelSamples,nestedDocumentSchema,nestedSchemaResults,villageMintSummary} from '../src/valley-document-model.js';

const trials=Array.from({length:64},(_,mask)=>{
 const choice=[0,1,2,3,4,5].filter(i=>mask&(1<<i));
 return {schema:nestedDocumentSchema(choice),expected:nestedSchemaResults(choice).map(({issues})=>!issues.length)};
});
const documents=modelSamples.map(([,document])=>document);
const comparison=spawnSync(process.platform==='win32'?'python':'python3',['-X','utf8','-c',`
from contextlib import closing
from importlib.metadata import version
from jsonschema import Draft202012Validator
import json, sqlite3, sys
data = json.load(sys.stdin)
results = []
for schema in data['schemas']:
    Draft202012Validator.check_schema(schema)
    validator = Draft202012Validator(schema)
    results.append([validator.is_valid(doc) for doc in data['documents']])
with closing(sqlite3.connect(':memory:')) as db:
    db.execute('CREATE TABLE villages (seq INTEGER, doc TEXT)')
    db.executemany('INSERT INTO villages VALUES (?, ?)', enumerate(map(json.dumps, data['documents'][:2])))
    summary = list(db.execute("""
      SELECT villages.doc ->> '$.village', SUM(item.value ->> '$.count')
      FROM villages JOIN json_each(villages.doc, '$.deliveries') AS item
      WHERE item.value ->> '$.herb' = '薄荷'
      GROUP BY villages.seq ORDER BY villages.seq
    """))
print(json.dumps({'version': version('jsonschema'), 'sqlite':sqlite3.sqlite_version,'results':results,'summary':summary}))
`],{input:JSON.stringify({schemas:trials.map(({schema})=>schema),documents}),encoding:'utf8'});
if(comparison.status!==0)throw new Error(comparison.stderr||'JSON Schema comparison failed');
const reference=JSON.parse(comparison.stdout);
assert.deepEqual(reference.results,trials.map(({expected})=>expected));
assert.deepEqual(reference.summary,villageMintSummary());
console.log(`jsonschema ${reference.version}: ${trials.length*documents.length} validations matched. SQLite ${reference.sqlite}: nested JSON totals matched.`);
