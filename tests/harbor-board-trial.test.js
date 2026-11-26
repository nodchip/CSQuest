import {test} from 'node:test';
import assert from 'node:assert/strict';
import {checkNewEntrance,validNewEntranceDrafts} from '../src/new-entrances.js';
import {runHarborBoardTrial,runHarborFormatTrial} from '../src/harbor-board-trial.js';

test('all formatter and dispatch plans either match the specification or remain unverified',()=>{
 for(const [count,run,success] of [[6,runHarborFormatTrial,21],[4,runHarborBoardTrial,5]]){
  for(let mask=0;mask<2**count;mask++){
   const choice=Array.from({length:count},(_,i)=>i).filter(i=>mask&(1<<i));
   assert.equal(run(choice).ok,mask===success,mask);
  }
 }
});

test('the formatter exposes a wrong locale, rounding or a missing numeric argument',()=>{
 assert.match(runHarborFormatTrial([0,2,4]).lines[0],/掲示は「1.234,50」/);
 assert.match(runHarborFormatTrial([1,2,4]).lines[0],/掲示は「1,234.50」/);
 assert.match(runHarborFormatTrial([0,3,4]).lines[2],/掲示は「17」/);
 assert.match(runHarborFormatTrial([0,2,5]).lines[0],/掲示は「NaN」/);
});

test('the dispatcher calls registered callbacks in event order and skips missing handlers',()=>{
 assert.deepEqual(runHarborBoardTrial([0,2]).lines,[
  '到着の通知 → 到着欄を書いた。出発の通知 → 出発欄を書いた。',
  '出発の通知 → 出発欄を書いた。到着の通知 → 到着欄を書いた。',
 ]);
 assert.match(runHarborBoardTrial([0]).lines[1],/^出発の通知 → 掲示なし/);
 assert.match(runHarborBoardTrial([1,3]).lines[0],/^到着の通知 → 出発欄を書いた/);
});

test('selecting and diagnosing the tools are graded separately and incomplete plans restore',()=>{
 const id='harbor-board-tools',answers=[[0],[0,2,4],[1],[0,2],[2],[0]];
 for(const [index,answer] of answers.entries())assert.equal(checkNewEntrance(id,index,answer),true,index);
 assert.equal(checkNewEntrance(id,1,[1,2,4]),false);
 assert.equal(checkNewEntrance(id,3,[1,3]),false);
 assert.equal(validNewEntranceDrafts({[id]:answers.slice(0,3)},{[id]:[0]}),true);
});
