import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {exampleNames,injectionExample,injectionSamples,replayInjection} from '../src/endgame-injection.js';
test('a parameterized lookup treats ordinary names and punctuation as literal values',()=>{
 const code=`import sqlite3,json,sys
with sqlite3.connect(':memory:') as db:
 db.execute('create table people(name text)')
 db.executemany('insert into people values (?)',[('アオ',),('ビー',),("オ'ハル",)])
 values = json.loads(sys.argv[1])
 rows = [db.execute('select name from people where name = ?', (value,)).fetchall() for value in values]
 print(json.dumps([{'rows':[row[0] for row in matches]} for matches in rows],ensure_ascii=False))`;
 const run=spawnSync(process.platform==='win32'?'python':'python3',['-c',code,JSON.stringify(injectionSamples)],{encoding:'utf8',env:{...process.env,PYTHONIOENCODING:'utf-8'}});
 assert.equal(run.status,0,run.stderr);
 assert.deepEqual(JSON.parse(run.stdout),[{rows:['アオ']},{rows:["オ'ハル"]},{rows:[]}]);
 assert.deepEqual(injectionSamples.map((_,i)=>injectionExample('bound',i)),JSON.parse(run.stdout));
});
test('the fixed concatenation demonstration distinguishes a matching name, invalid syntax, and an overbroad search',()=>{
 assert.deepEqual([0,1,2].map(i=>injectionExample('concat',i)),[{rows:['アオ']},{error:'構文エラー'},{rows:exampleNames}]);
});
test('all examples must be tried, and the explanation can be corrected',()=>{
 assert.equal(replayInjection('concat',['try:0','answer:structure','check']),null);
 const wrong=['try:0','try:1','try:2','answer:literal'];assert.equal(replayInjection('concat',[...wrong,'check']),null);
 const saved=JSON.parse(JSON.stringify(wrong));assert.deepEqual(replayInjection('concat',saved).tested,[0,1,2]);
 const done=[...saved,'answer:structure','check'];assert.equal(replayInjection('concat',done).done,true);assert.equal(replayInjection('concat',[...done,'try:0']),null);
 assert.equal(replayInjection('bound',['try:0','try:1','try:2','answer:literal','check']).done,true);
});
test('switching method clears trials and the comparison requires bound values',()=>{
 const wrong=['mode:concat','try:0','try:1','try:2'];assert.equal(replayInjection('choose',[...wrong,'check']),null);
 const changed=[...wrong,'mode:bound'];assert.deepEqual(replayInjection('choose',changed).tested,[]);
 assert.equal(replayInjection('choose',[...changed,'try:0','try:1','try:2','check']).done,true);
});
