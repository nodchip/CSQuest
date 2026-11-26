import test from 'node:test';
import assert from 'node:assert/strict';
import {runDispenserTrial} from '../src/workshop-dispenser-trial.js';
import {checkNewEntrance,validNewEntranceDrafts} from '../src/new-entrances.js';

test('all four design decisions are necessary to pass the trial',()=>{
 for(let mask=0;mask<256;mask++){
  const cards=Array.from({length:8},(_,i)=>i).filter(i=>mask&(1<<i));
  assert.equal(runDispenserTrial(cards).ok,mask===153,mask);
 }
});

test('two calls to the constructor create their own inventories and operations preserve them',()=>{
 const {ok,lines}=runDispenserTrial([0,3,4,7]);
 assert.equal(ok,true);
 assert.deepEqual(lines,[
  '作成直後の在庫はＡ 5本、Ｂ 2本。',
  'Ａから３本は成功。在庫はＡ 2本、Ｂ 2本。',
  'Ｂから３本は拒否。Ｂの残りは2本。',
  'Ｂから２本は成功。Ｂの残りは0本。',
  '０本・負の数・小数の取り出しはすべて拒否。Ｂの残りは0本。',
  'Ａの在庫を外から直接変更する試行は在庫に影響なし。Ａの残りは2本。',
  '在庫０本で作る試行は成功。',
  '負の数・小数を初期在庫にした作成は両方拒否。',
 ]);
});

test('the wrong class reveals shared state, public mutation and invalid amounts independently',()=>{
 assert.match(runDispenserTrial([1,3,4,7]).lines[0],/Ａ 2本、Ｂ 2本/);
 assert.match(runDispenserTrial([0,2,4,7]).lines[5],/在庫が変化/);
 assert.match(runDispenserTrial([0,3,4,6]).lines[4],/拒否できない値がある/);
 assert.match(runDispenserTrial([0,3,5,7]).lines.at(-1),/拒否できない値がある/);
 assert.equal(runDispenserTrial([0,3,4,7]).ok,true);
});

test('constructor, reference identity and interface can be assessed independently of the trial',()=>{
 const id='workshop-two-dispensers',answers=[[1],[0,3,4,7],[2],[0],[1],[2]];
 for(const [index,answer] of answers.entries())assert.equal(checkNewEntrance(id,index,answer),true,index);
 assert.equal(checkNewEntrance(id,1,[1,3,4,7]),false);
 assert.equal(checkNewEntrance(id,4,[0]),false);
 assert.equal(validNewEntranceDrafts({[id]:answers.slice(0,1)},{[id]:[3,4,7]}),true);
});
