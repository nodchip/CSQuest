import test from 'node:test';
import assert from 'node:assert/strict';
import {mirrorArm,mirrorArmJacobian,lampLineStep,squareLightCdf,mirrorArmTrials} from '../src/observatory-mirror-arm.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

const near=(actual,expected,tolerance=1e-12)=>assert.ok(Math.abs(actual-expected)<tolerance);
const h=0.00001;

test('二つの関節角で同じ位置へ届き、特異姿勢と偏微分を確認する',()=>{
 for(const [a,b] of [[0,Math.PI/2],[Math.PI/2,-Math.PI/2]]){
  const [,tip]=mirrorArm(a,b);
  near(tip[0],1);near(tip[1],1);
  const dx=mirrorArmJacobian(a,b);
  for(const coordinate of [0,1]){
   near(dx[coordinate][0],(mirrorArm(a+h,b)[1][coordinate]-mirrorArm(a-h,b)[1][coordinate])/(2*h),1e-8);
   near(dx[coordinate][1],(mirrorArm(a,b+h)[1][coordinate]-mirrorArm(a,b-h)[1][coordinate])/(2*h),1e-8);
  }
 }
 const extended=mirrorArmJacobian(0,0);
 for(const value of extended[0])near(value,0);
 assert.deepEqual(extended[1],[2,1]);
});

test('平均二乗誤差の勾配で二つの係数を更新し、確率を元の範囲へ戻す',()=>{
 const start=lampLineStep(0,0,0.25);
 assert.equal(start.loss,35/3);
 near(start.gradient[0],-6);
 near(start.gradient[1],-8/3);
 near(start.next[0],1.5);
 near(start.next[1],2/3);
 near(lampLineStep(...start.next,0.25).loss,371/108);
 assert.deepEqual([-1,0,0.25,1,2].map(squareLightCdf),[0,0,0.5,1,1]);
});

test('勾配と最適化の依頼のあとに開き、六つの場面で正答だけが進む',()=>{
 const id='observatory-mirror-arm';
 const visible=done=>unlockedQuestGroups(lateRegionQuestGroups('observatory',done,false),questGroupPlans.observatory,done).flatMap(group=>group.available).includes(id);
 assert.equal(visible(['observatory-beam-gradient']),false);
 assert.equal(visible(['observatory-beam-gradient','observatory-lens-balance']),true);
 const trials=Object.values(mirrorArmTrials);
 assert.equal(newEntrances[id].scenarios.length,trials.length);
 for(const [stage,trial] of trials.entries())for(const selection of [[],[0],[1],[2],[3],[0,1],[1,1]]){
  assert.equal(trial.run(selection).ok,checkNewEntrance(id,stage,selection));
 }
});
