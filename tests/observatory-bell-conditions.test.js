import test from 'node:test';
import assert from 'node:assert/strict';
import {bellDensities,earlyBellGivenLate,bellTrials} from '../src/observatory-bell-conditions.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('鐘の順番から同時密度、周辺密度と条件付き分布を求める',()=>{
 assert.deepEqual(bellDensities(1/4,3/4),{joint:2,early:3/2,late:3/2});
 assert.deepEqual(bellDensities(3/4,1/4),{joint:0,early:1/2,late:1/2});
 assert.deepEqual(earlyBellGivenLate(3/4,1/4),{density:4/3,probability:1/3,mean:3/8});
 for(const y of [1/8,1/4,1/2,3/4,7/8]){
  assert.equal(earlyBellGivenLate(y,-1).probability,0);
  assert.equal(earlyBellGivenLate(y,y+1).probability,1);
  assert.equal(earlyBellGivenLate(y,y/2).probability,1/2);
 }
 assert.equal(earlyBellGivenLate(0,1/4),null);
});

test('雨の分布と条件付き期待値を列の合計を使って求める',()=>{
 assert.deepEqual(bellTrials.discrete.run([0]).plot.cells,[[3,1],[4,12]]);
 assert.match(bellTrials.discrete.run([0]).lines[1],/7\/20.*13\/20.*3\/7.*1\/13/);
 assert.match(bellTrials.stock.run([2]).lines[1],/16\/7.*16\/13.*8\/5/);
 assert.match(bellTrials.given.run([0]).lines[0],/3\/2.*合計は１/);
});

test('鐘の依頼は離散と連続の両方を調べると開き、正答だけで進む',()=>{
 const id='observatory-bell-conditions';
 const visible=done=>unlockedQuestGroups(lateRegionQuestGroups('observatory',done,false),questGroupPlans.observatory,done).flatMap(group=>group.available).includes(id);
 assert.equal(visible(['observatory-lamp-counts']),false);
 assert.equal(visible(['observatory-lamp-counts','observatory-clock-waits']),true);
 const trials=Object.values(bellTrials);
 assert.equal(newEntrances[id].scenarios.length,trials.length);
 for(const [stage,trial] of trials.entries())for(const selection of [[],[0],[1],[2],[3],[0,1],[1,1]]){
  assert.equal(trial.run(selection).ok,checkNewEntrance(id,stage,selection));
 }
});
