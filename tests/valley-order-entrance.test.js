import test from 'node:test';
import assert from 'node:assert/strict';
import {runValleyOrderIO,runValleyOrderRules} from '../src/valley-order-entrance.js';
import {checkNewEntrance,validNewEntranceDrafts} from '../src/new-entrances.js';

test('exactly one input, output and decision plan satisfies each part of the exercise',()=>{
 for(const [length,winner,run] of [[4,6,runValleyOrderIO],[8,101,runValleyOrderRules]]){
  for(let mask=0;mask<2**length;mask++){
   const cards=Array.from({length},(_,i)=>i).filter(i=>mask&(1<<i));
   assert.equal(run(cards).ok,mask===winner,mask);
  }
 }
 assert.match(runValleyOrderIO([0,2]).lines[0],/読み込んだ注文は 太陽草。/);
 assert.match(runValleyOrderIO([1,3]).lines[1],/残り 0個/);
});

test('first and subsequent orders read updated values, and zero differs from missing',()=>{
 const {ok,lines}=runValleyOrderRules([0,2,5,6]);
 assert.equal(ok,true);
 assert.match(lines[0],/太陽草は渡した（在庫1 → 0）.*太陽草は在庫切れ（在庫0 → 0）/);
 assert.match(lines[1],/月草は在庫切れ.*星草は未登録/);
 assert.match(lines[2],/処理なし/);
});

test('corrupt stock, wrong outcomes and lack of progress are shown separately',()=>{
 assert.match(runValleyOrderRules([0,3,5,6]).lines[0],/在庫0 → -1/);
 assert.match(runValleyOrderRules([0,2,4,6]).lines[1],/星草は在庫切れ/);
 assert.match(runValleyOrderRules([0,2,5,7]).lines[0],/同じ注文から先に進めないため、途中で止めました/);
 assert.equal(runValleyOrderRules([0,2,5,7]).ok,false);
});

test('input, assignment, cases and loops are assessed independently',()=>{
 const id='valley-prepare-orders',answers=[[1,2],[0],[0,2,5,6],[2],[1],[0]];
 for(const [index,answer] of answers.entries())assert.equal(checkNewEntrance(id,index,answer),true,index);
 assert.equal(checkNewEntrance(id,1,[1]),false);
 assert.equal(checkNewEntrance(id,2,[0,2,5,7]),false);
 assert.equal(validNewEntranceDrafts({[id]:answers.slice(0,2)},{[id]:[0,2]}),true);
});
