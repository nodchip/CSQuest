import test from 'node:test';
import assert from 'node:assert/strict';
import {polarLightPoint,orbitPoint,rollingLightPoint,orbitLightTrials} from '../src/observatory-orbit-lights.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('媒介変数で楕円と車輪の縁の進み方を求める',()=>{
 for(const t of [0,Math.PI/4,Math.PI/2,Math.PI,2*Math.PI]){
  const [x,y]=orbitPoint(t);
  assert.ok(Math.abs((x/3)**2+(y/2)**2-1)<1e-12);
  const reversed=orbitPoint(-t);
  assert.equal(x,reversed[0]);
  assert.ok(Math.abs(y+reversed[1])<1e-12);
 }
 assert.deepEqual(rollingLightPoint(0),[0,0]);
 assert.deepEqual(rollingLightPoint(Math.PI),[Math.PI,2]);
 assert.deepEqual(rollingLightPoint(2*Math.PI),[2*Math.PI,0]);
});

test('極座標の負の半径と繰り返す角度を扱い、輪の式を照合する',()=>{
 assert.deepEqual(polarLightPoint(-2,Math.PI/2),[0,-2]);
 assert.deepEqual(polarLightPoint(2,3*Math.PI/2),[0,-2]);
 assert.deepEqual(polarLightPoint(0,3),[0,0]);
 assert.deepEqual(polarLightPoint(2*Math.PI,2*Math.PI),[2*Math.PI,0]);
 for(const theta of [0,0.4,Math.PI/2,2.7,Math.PI]){
  const [x,y]=polarLightPoint(2*Math.sin(theta),theta);
  assert.ok(Math.abs(x*x+(y-1)**2-1)<1e-12);
 }
 const plot=orbitLightTrials.ellipse.run([1]).plot;
 assert.equal(plot.equalScale,true);
 assert.equal(plot.series[0].points.length,97);
 assert.deepEqual(plot.series[1].points,[[7/8,1/2],[1/2,3/4],[1/8,1/2],[1/2,1/4]]);
});

test('速さと道のりの依頼のあとに開き、五つの場面で正答だけが進む',()=>{
 const id='observatory-orbit-lights';
 const visible=done=>unlockedQuestGroups(lateRegionQuestGroups('observatory',done,false),questGroupPlans.observatory,done).flatMap(group=>group.available).includes(id);
 assert.equal(visible(['observatory-pulse-rates']),false);
 assert.equal(visible(['observatory-pulse-rates','observatory-stream-integrals']),true);
 const trials=Object.values(orbitLightTrials);
 assert.equal(newEntrances[id].scenarios.length,trials.length);
 for(const [stage,trial] of trials.entries())for(const selection of [[],[0],[1],[2],[3],[0,1],[1,1]]){
  assert.equal(trial.run(selection).ok,checkNewEntrance(id,stage,selection));
 }
});
