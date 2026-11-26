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
 assert.match(lines[0],/注文0束.*道具は成功（0束）・在庫2束/);
 assert.match(lines[1],/注文3束.*道具は成功（3束）・在庫0束/);
 assert.match(lines[2],/注文3束.*道具は在庫不足・在庫1束/);
 assert.match(lines[3],/注文4束.*道具は受付範囲外・在庫4束/);
 assert.match(lines[4],/注文1.5束.*道具は受付範囲外・在庫2束/);
 const falsePromise=runWorkshopContractTrial([0,2,4,7]);
 assert.match(falsePromise.lines[2],/説明は在庫不足・在庫-2束.*道具は在庫不足・在庫1束.*不一致/);
});

test('program description, module contract, rationale and maintenance each have separate grading',()=>{
 const id='workshop-order-contract',answers=[[2],[0,2,4,6],[0],[1],[0]],wrong=[[1],[1,2,4,6],[1],[0],[2]];
 for(const [index,answer] of answers.entries()){
  assert.equal(checkNewEntrance(id,index,answer),true,index);
  assert.equal(checkNewEntrance(id,index,wrong[index]),false,index);
 }
 assert.equal(validNewEntranceDrafts({[id]:[[2]]},{[id]:[0,2]}),true);
});
