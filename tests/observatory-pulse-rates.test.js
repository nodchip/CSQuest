import test from 'node:test';
import assert from 'node:assert/strict';
import {pulseSecant,pulsePositionAndRates,pulseRateTrials} from '../src/observatory-pulse-rates.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('差商は０で割らず、任意の時刻で元の差と一致する',()=>{
 assert.equal(pulseSecant(2,0),null);
 for(const t of [-3,0,1,3])for(const h of [-0.5,0.25,1]){
  assert.equal(pulseSecant(t,h),((t+h)**2-t**2)/h);
 }
});

test('複合関数の速度と加速度が中心差分と一致する',()=>{
 const h=0.00001;
 for(const t of [0,0.5,1.5,3]){
  const before=pulsePositionAndRates(t-h),at=pulsePositionAndRates(t),after=pulsePositionAndRates(t+h);
  assert.ok(Math.abs(at.velocity-(after.position-before.position)/(2*h))<1e-8);
  assert.ok(Math.abs(at.acceleration-(after.velocity-before.velocity)/(2*h))<1e-8);
 }
 assert.deepEqual(pulsePositionAndRates(0),{position:0,velocity:7,acceleration:-1});
});

test('極限を扱う依頼のあとに開き、証明の順番と各規則の答えを判定する',()=>{
 const id='observatory-pulse-rates';
 const visible=done=>unlockedQuestGroups(lateRegionQuestGroups('observatory',done,false),questGroupPlans.observatory,done).flatMap(group=>group.available).includes(id);
 assert.equal(visible(['observatory-lamp-test']),false);
 assert.equal(visible(['observatory-lamp-test','observatory-light-limits']),true);
 const trials=Object.values(pulseRateTrials);
 assert.equal(newEntrances[id].scenarios.length,trials.length);
 for(const [stage,trial] of trials.entries())for(const selection of [[],[0],[1],[2],[3],[0,1],[1,1],[2,0,3],[0,2,3],[2,0,0]]){
  assert.equal(trial.run(selection).ok,checkNewEntrance(id,stage,selection));
 }
});
