import test from 'node:test';
import assert from 'node:assert/strict';
import {checkNewEntrance,validNewEntranceDrafts} from '../src/new-entrances.js';
import {runWorkshopContractTrial} from '../src/workshop-contract-trial.js';

test('only one card from each pair can make an agreement',()=>{
 for(let mask=0;mask<256;mask++){
  const cards=Array.from({length:8},(_,i)=>i).filter(i=>mask&(1<<i));
  const {ok,lines}=runWorkshopContractTrial(cards);
  assert.equal(ok,mask===85,mask);
  if(ok)assert.equal(lines.length,5);
 }
});

test('zero, exact stock, shortage and amounts outside the accepted range have distinct responses',()=>{
 const {lines}=runWorkshopContractTrial([0,2,4,6]);
 assert.match(lines[0],/在庫2束で0束.*「成功（0束）」と知らせ、在庫は2束/);
 assert.match(lines[1],/在庫3束で3束.*「成功（3束）」と知らせ、在庫は0束/);
 assert.match(lines[2],/在庫1束で3束.*「在庫不足」と知らせ、在庫は1束/);
 assert.match(lines[3],/在庫4束で4束.*「受付範囲外」と知らせ、在庫は4束/);
 assert.match(lines[4],/在庫2束で1\.5束.*「受付範囲外」と知らせ、在庫は2束/);
 const falsePromise=runWorkshopContractTrial([0,2,4,7]);
 assert.match(falsePromise.lines[2],/道具は「在庫不足」と知らせ、在庫は1束.*選んだ説明では、.*在庫は-2束/);
});

test('program description, module contract, rationale and maintenance each have separate grading',()=>{
 const id='workshop-order-contract',answers=[[2],[0,2,4,6],[0],[1],[0]],wrong=[[1],[1,2,4,6],[1],[0],[2]];
 for(const [index,answer] of answers.entries()){
  assert.equal(checkNewEntrance(id,index,answer),true,index);
  assert.equal(checkNewEntrance(id,index,wrong[index]),false,index);
 }
 assert.equal(validNewEntranceDrafts({[id]:[[2]]},{[id]:[0,2]}),true);
});
