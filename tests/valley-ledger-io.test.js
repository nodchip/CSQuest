import test from 'node:test';
import assert from 'node:assert/strict';
import {checkNewEntrance,validNewEntranceDrafts} from '../src/new-entrances.js';
import {runValleyLedgerTrial} from '../src/valley-ledger-io.js';

test('a separate file write and reload are required to see the new value after restart',()=>{
 const good=runValleyLedgerTrial('file',[4,2,3,0,1]);
 assert.equal(good.ok,true);
 assert.match(good.lines.at(-1),/作業中：2、ファイル：2/);
 const unsaved=runValleyLedgerTrial('file',[4,2,0,1]);
 assert.equal(unsaved.ok,false);
 assert.match(unsaved.lines.at(-1),/作業中：1、ファイル：1/);
 assert.equal(runValleyLedgerTrial('file',[4,2,3,0]).ok,false);
 assert.equal(runValleyLedgerTrial('file',[4,0,2,3,1]).ok,false);
});

test('retrieval before and after update checks the intended resource',()=>{
 const good=runValleyLedgerTrial('api',[4,1,2]);
 assert.equal(good.ok,true);
 assert.deepEqual(good.lines,['赤を読む → 200。 数：2個','赤を書き換える → 200。 更新後の数：3個','赤を読む → 200。 数：3個']);
 const wrong=runValleyLedgerTrial('api',[4,3,2]);
 assert.equal(wrong.ok,false);
 assert.match(wrong.lines.at(-1),/数：2個/);
 assert.equal(runValleyLedgerTrial('api',[1,4,2]).ok,false);
 assert.equal(runValleyLedgerTrial('api',[4,1]).ok,false);
});

test('there are independent questions about reading, mutation and errors',()=>{
 const id='valley-ledger-io';
 const answers=[[4,2,3,0,1],[1],[2],[4,1,2],[0],[1],[2],[0]];
 const wrong=[[4,2,0,3,1],[0],[0],[4,3,2],[1],[0],[1],[1]];
 for(const [index,answer] of answers.entries()){
  assert.equal(checkNewEntrance(id,index,answer),true,index);
  assert.equal(checkNewEntrance(id,index,wrong[index]),false,index);
 }
 assert.equal(validNewEntranceDrafts({[id]:answers.slice(0,3)},{[id]:[4,3]}),true);
});
