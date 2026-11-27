import assert from 'node:assert/strict';
import test from 'node:test';
import {newEntrances} from '../src/new-entrances.js';
import {
 estimateShipmentConjunction,estimateShipmentJoin,estimateShipmentRange,executeShipmentPlan,
 runConjunctionEstimate,runOuterShipmentRewrite,runRangeEstimate,runShipmentAccess,
 runShipmentJoinEstimate,runShipmentRewrite,selectShipmentPages,
} from '../src/valley-query-plans.js';

test('range access keeps every matching row and switches relative cost as the range grows',()=>{
 for(let min=0;min<=21;min++)assert.deepEqual(selectShipmentPages(min,1).rows,selectShipmentPages(min,0).rows);
 assert.deepEqual(selectShipmentPages(18,1),{rows:[15],heapReads:1,reads:2});
 assert.deepEqual(selectShipmentPages(20,1),{rows:[],heapReads:0,reads:1});
 assert.deepEqual(selectShipmentPages(18,2),{rows:[],heapReads:8,reads:9});
 assert.equal(selectShipmentPages(2,0).reads,8);
 assert.equal(selectShipmentPages(2,1).reads,9);
});

test('range and conjunction estimates differ from exact counts for skewed and correlated fields',()=>{
 const range=estimateShipmentRange(17);
 assert.deepEqual(range.bins.map(bin=>bin.count),[3,5,5,3]);
 assert.equal(range.estimate,1.8);
 assert.equal(range.actual,1);
 for(const [threshold,expected] of [[0,16],[5,13],[10,8],[15,3],[20,0]]){
  assert.equal(estimateShipmentRange(threshold).estimate,expected);
  assert.equal(estimateShipmentRange(threshold).actual,expected);
 }
 assert.deepEqual(estimateShipmentConjunction(),{left:8,right:8,total:16,estimate:4,actual:7});
});

test('join estimates use the distinct count and exact joins multiply only matching frequencies',()=>{
 assert.deepEqual(estimateShipmentJoin(),{allPairs:36,distinct:3,estimate:12,actual:17});
});

test('left-deep execution emits the first result before pulling its next input and preserves all results',()=>{
 const quick=executeShipmentPlan(0),prior=executeShipmentPlan(1);
 assert.deepEqual(quick.parcels,['甲','丙']);
 assert.deepEqual(quick.parcels,prior.parcels);
 assert.deepEqual([quick.townChecks,quick.districtChecks,quick.stored],[9,3,0]);
 assert.deepEqual([prior.townChecks,prior.districtChecks,prior.stored],[18,6,3]);
 assert.deepEqual(quick.events.slice(0,3),['甲 が村 A と一致','甲 を結果へ渡す','乙 が村 B と一致']);
 assert.deepEqual(executeShipmentPlan(2).parcels,[]);
});

test('all seven stages reject incomplete and wrong attempts and explain the outcome',()=>{
 const trials=[choice=>runShipmentAccess(choice,18,1),choice=>runShipmentAccess(choice,2,0),
  runRangeEstimate,runConjunctionEstimate,runShipmentJoinEstimate,runShipmentRewrite,runOuterShipmentRewrite];
 const quest=newEntrances['valley-query-plans'];
 assert.equal(quest.scenarios.length,trials.length);
 for(const [index,trial] of trials.entries()){
  const stage=quest.scenarios[index];
  const expected=[1,0,0,1,1,0,0][index];
  assert.equal(trial([]).ok,false);
  assert.equal(trial([0,1]).ok,false);
  for(const candidate of [0,1,2]){
   const attempt=trial([candidate]);
   assert.equal(attempt.ok,candidate===expected);
   assert.ok(attempt.lines.every(line=>typeof line==='string' && line.length>0),stage.operationTrial);
  }
 }
 assert.match(runOuterShipmentRewrite([0]).lines.join('\n'),/A・甲 ／ B・なし ／ C・なし ／ D・丁/);
 assert.match(runOuterShipmentRewrite([1]).lines.join('\n'),/結合後に絞る方法　A・甲 ／ D・丁/);
});
