import test from 'node:test';
import assert from 'node:assert/strict';
import {calibrationFit,calibrationTrials} from '../src/observatory-curve-fit.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('最尤の残差は各列に直交し、最大事後の係数は正則化した方程式を満たす',()=>{
 const mle=calibrationFit(0),map=calibrationFit(14);
 assert.deepEqual(mle.coefficients,[5,2,1]);
 assert.deepEqual(mle.fitted,[3,2,3,6,11]);
 assert.deepEqual(mle.residuals,[1,-2,0,2,-1]);
 assert.deepEqual(mle.innerProducts,[0,0,0]);
 assert.equal(mle.sse,10);
 assert.deepEqual(map.coefficients,[5,2,0.5]);
 assert.equal(map.innerProducts[2],14*map.coefficients[2]);
 assert.equal(map.sse,13.5);
 assert.equal(map.loss,17);
 assert.deepEqual([mle.prediction,map.prediction],[18,14.5]);
 assert.match(calibrationTrials.map.run([1]).lines[3],/24、最大事後の係数では 17/);
});

test('多項式の二つの推定は、列の計算、学習、取り置いた測定の順で実行する',()=>{
 const id='observatory-curve-fit';
 const stage=newEntrances[id].scenarios.length-1;
 for(const a of [0,1,2,3])for(const b of [0,1,2,3])for(const c of [0,1,2,3]){
  const selected=[a,b,c];
  assert.equal(calibrationTrials.order.run(selected).ok,checkNewEntrance(id,stage,selected));
 }
 assert.match(calibrationTrials.order.run([1,0,2]).lines[1],/18、最大事後で 14.5.*9 と 0.25/);
});

test('最尤推定と区間の依頼を終えると開き、各場面の正答が一致する',()=>{
 const id='observatory-curve-fit',prior=['observatory-forecast-tools','observatory-wind-records'];
 const visible=done=>unlockedQuestGroups(lateRegionQuestGroups('observatory',done,false),questGroupPlans.observatory,done).flatMap(group=>group.available).includes(id);
 assert.equal(visible(prior),false);
 assert.equal(visible([...prior,'observatory-brightness-inference']),true);
 const trials=Object.values(calibrationTrials);
 assert.equal(newEntrances[id].scenarios.length,trials.length);
 for(const [stage,trial] of trials.entries())for(const selection of [[],[0],[1],[2],[3],[0,1],[1,1],[1,0,2]]){
  assert.equal(trial.run(selection).ok,checkNewEntrance(id,stage,selection));
 }
});
