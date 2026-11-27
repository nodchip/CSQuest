import assert from 'node:assert/strict';
import test from 'node:test';
import {counterOrder,counterTrials,counterVisits,herbStock,requestAndLocal,runCounterOrder} from '../src/guide-web-counter.js';
import {newEntrances} from '../src/new-entrances.js';

test('display, business rules and data preserve stock across acceptance and shortage',()=>{
 const [accepted,short]=herbStock();
 assert.deepEqual([accepted.stage,accepted.displayed,accepted.inventory],['done','accept',1]);
 assert.deepEqual([short.stage,short.displayed,short.inventory],['done','short',2]);
 assert.equal(runCounterOrder([counterOrder[0],7]).ok,false);
 assert.equal(runCounterOrder(counterOrder.slice(0,-1)).ok,false);
 assert.equal(runCounterOrder([...counterOrder,7]).ok,false);
 assert.equal(runCounterOrder(counterOrder).ok,true);
 assert.match(runCounterOrder(counterOrder).lines.at(-1),/残りは 1 個/);
});

test('two browser bookmarks select separate records and preserve a returning visitor',()=>{
 const {before}=counterVisits('none');
 assert.deepEqual(before.cookies,{A:'S1',B:'S2'});
 assert.deepEqual(before.shown,{A:1,B:0});
 assert.equal(before.evidence.resume,true);
 assert.equal(before.evidence.isolation,true);
 assert.match(counterTrials.identify.run([0]).lines[0],/Ｂの表示 1 件/);
});

test('losing a browser bookmark and expiring a server record have different effects',()=>{
 const cleared=counterVisits('clear'),expired=counterVisits('expire');
 for(const result of [cleared,expired]){
  assert.equal(result.after.cookies.A,'S3');
  assert.equal(result.after.shown.A,0);
  assert.equal(result.after.cookies.B,'S2');
 }
 assert.equal(cleared.oldRecord,true);
 assert.equal(expired.oldRecord,false);
});

test('local computation remains possible without asserting a remote decision',()=>{
 assert.deepEqual(requestAndLocal(true),{local:20,remote:'受理'});
 assert.deepEqual(requestAndLocal(false),{local:20,remote:'未確認'});
});

test('the three-tier and state choices are checked in eight consecutive stages',()=>{
 const {scenarios}=newEntrances['guide-web-counter'];
 assert.equal(scenarios.length,8);
 for(const scenario of scenarios){
  const id=scenario.operationTrial.replace('spd-counter-','');
  if(id==='order'){
   assert.deepEqual(scenario.answer,counterOrder);
   continue;
  }
  const trial=counterTrials[id];
  assert.equal(scenario.choices.length,3);
  assert.deepEqual(scenario.answer,[trial.answer]);
  assert.deepEqual([0,1,2].filter(index=>trial.run([index]).ok),[trial.answer]);
  assert.equal(trial.run([]).ok,false);
  assert.equal(trial.run([0,1]).ok,false);
 }
});
