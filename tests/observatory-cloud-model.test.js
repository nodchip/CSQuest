import test from 'node:test';
import assert from 'node:assert/strict';
import {weatherWeights,weatherTrials} from '../src/observatory-cloud-model.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('事前確率ごとの同時確率と雲の印の周辺確率を求める',()=>{
 assert.deepEqual(weatherWeights(1),{cells:[[3,1],[4,12]],signal:7,total:20});
 assert.deepEqual(weatherWeights(3),{cells:[[9,3],[2,6]],signal:11,total:20});
 assert.deepEqual(weatherWeights(1,0,0),{cells:[[0,4],[0,16]],signal:0,total:20});
 for(let prior=0;prior<=5;prior++)for(let rain=0;rain<=4;rain++)for(let dry=0;dry<=4;dry++){
  const {cells,signal,total}=weatherWeights(prior,rain,dry);
  assert.equal(cells.flat().reduce((sum,weight)=>sum+weight,0),total);
  assert.ok(cells.flat().every(weight=>weight>=0));
  assert.equal(signal,cells[0][0]+cells[1][0]);
 }
});

test('条件による分母の変化、指示変数、零の分母を説明する',()=>{
 assert.match(weatherTrials.update.run([0]).lines[0],/3\/4.*7\/20/);
 assert.match(weatherTrials.update.run([2]).lines[1],/\(3\/4\)×\(1\/5\)÷\(7\/20\)=3\/7/);
 assert.match(weatherTrials.newPrior.run([1]).lines[1],/\(9\/20\)÷\(11\/20\)=9\/11/);
 assert.match(weatherTrials.indicator.run([1]).lines[0],/1、0、0、0/);
 assert.match(weatherTrials.indicator.run([0]).lines[0],/1、0、1、0/);
 assert.match(weatherTrials.impossible.run([2]).lines[1],/0÷0/);
});

test('二つの観測依頼を終えると開き、六つの場面で正答が一致する',()=>{
 const id='observatory-cloud-model';
 const visible=done=>unlockedQuestGroups(lateRegionQuestGroups('observatory',done,false),questGroupPlans.observatory,done).flatMap(group=>group.available).includes(id);
 assert.equal(visible(['observatory-soft-clusters']),false);
 assert.equal(visible(['observatory-cluster-map','observatory-soft-clusters']),true);
 const trials=Object.values(weatherTrials);
 assert.equal(newEntrances[id].scenarios.length,trials.length);
 for(const [stage,trial] of trials.entries())for(const selection of [[],[0],[1],[2],[3],[0,1],[1,1]]){
  assert.equal(trial.run(selection).ok,checkNewEntrance(id,stage,selection));
 }
});
