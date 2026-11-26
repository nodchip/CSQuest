import test from 'node:test';
import assert from 'node:assert/strict';
import {checkNewEntrance,newEntrances,validNewEntranceDrafts} from '../src/new-entrances.js';
import {converseResult} from '../src/regular-pumping.js';
import {contextPumpSplits,regularPumpSplits,runPumpContext,runPumpContrast,runPumpConverse,runPumpOrder,runPumpRegular} from '../src/archive-pumping.js';

test('every legal one-part and two-part decomposition fails when pumped down',()=>{
 for(const p of [2,3,4]){
  const regular=regularPumpSplits(p);
  assert.equal(regular.length,p*(p+1)/2);
  assert.ok(regular.every(trial=>trial.y.length>0&&trial.a<p&&trial.b===p&&!trial.inLanguage));
 }
 for(let p=1;p<=5;p++){
  const splits=contextPumpSplits(p);
  assert.ok(splits.length>0);
  for(const trial of splits){
   assert.equal(trial.u+trial.v+trial.x+trial.y+trial.z,trial.word);
   assert.ok(trial.v.length+trial.y.length>0&&trial.span.length<=p);
   assert.ok(Object.values(trial.counts).some(count=>count===p));
   assert.ok(Object.values(trial.counts).some(count=>count<p));
   assert.equal(trial.inLanguage,false);
  }
 }
 assert.equal(contextPumpSplits(3).length,121);
});

test('a viable decomposition and the converse example depend on counts and order',()=>{
 const contrast=runPumpContrast([1,2]).lines;
 assert.match(contrast[0],/abb。条件から外れる/);
 assert.match(contrast[2],/ab。条件に合う/);
 const wrong=converseResult('one',2,2);
 assert.equal(wrong.result,'ababbcc');
 assert.notEqual(wrong.counts.a,1);
 assert.equal(wrong.inLanguage,false);
 assert.equal(converseResult('one',1,2).inLanguage,true);
});

test('all ordered choices match the quest and incorrect draft selections can resume',()=>{
 const id='archive-pumping',runners=[runPumpOrder,runPumpRegular,runPumpContext,runPumpContrast,runPumpConverse];
 for(const [index,run] of runners.entries()){
  const choices=newEntrances[id].scenarios[index].choices.map((_,i)=>i);
  const orders=[[]];
  for(const previous of orders)for(const value of choices){
   if(!previous.includes(value))orders.push([...previous,value]);
  }
  for(const selection of orders)assert.equal(run(selection).ok,checkNewEntrance(id,index,selection),index+':'+selection);
 }
 assert.equal(validNewEntranceDrafts({[id]:[]},{[id]:[1,0,2,3]}),true);
});
