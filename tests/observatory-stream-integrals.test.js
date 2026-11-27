import test from 'node:test';
import assert from 'node:assert/strict';
import {boatFlow,boatRiemann,boatDisplacement,rainDensityProbability,integralWorkTrials} from '../src/observatory-stream-integrals.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('変位と道のりを区別し、分割を細かくした近似を比較する',()=>{
 assert.deepEqual([0,1,3].map(boatFlow),[-2,0,4]);
 assert.deepEqual([0,1,3].map(boatDisplacement),[0,-1,3]);
 assert.deepEqual([2,6,12].map(n=>[boatRiemann(n,'left'),boatRiemann(n,'right')]),[[-1.5,7.5],[1.5,4.5],[2.25,3.75]]);
 assert.match(integralWorkTrials.signed.run([2]).lines[1],/変位は 3.*道のりは 5/);
});

test('密度の積分を確率として読み、支えの外も含めて確かめる',()=>{
 assert.equal(rainDensityProbability(0,1),1);
 assert.equal(rainDensityProbability(1/4,3/4),0.5);
 assert.equal(rainDensityProbability(-1,1/2),0.25);
 assert.equal(rainDensityProbability(1/2,2),0.75);
 assert.equal(rainDensityProbability(0.9,0.1),0);
 assert.equal(rainDensityProbability(1,3),0);
 assert.match(integralWorkTrials.substitution.run([1]).lines[1],/約 0\.8415/);
 assert.match(integralWorkTrials.parts.run([2]).lines[1],/0 − \(−1\) = 1/);
});

test('変化率の依頼のあとで開き、七つの場面で正答だけが進む',()=>{
 const id='observatory-stream-integrals';
 const visible=done=>unlockedQuestGroups(lateRegionQuestGroups('observatory',done,false),questGroupPlans.observatory,done).flatMap(group=>group.available).includes(id);
 const required=['observatory-lamp-test','observatory-light-limits'];
 assert.equal(visible(required),false);
 assert.equal(visible([...required,'observatory-pulse-rates']),true);
 const trials=Object.values(integralWorkTrials);
 assert.equal(newEntrances[id].scenarios.length,trials.length);
 for(const [stage,trial] of trials.entries())for(const selection of [[],[0],[1],[2],[3],[0,1],[1,1]]){
  assert.equal(trial.run(selection).ok,checkNewEntrance(id,stage,selection));
 }
});
