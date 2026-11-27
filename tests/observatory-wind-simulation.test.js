import test from 'node:test';
import assert from 'node:assert/strict';
import {windIntegralTrace,coolingTrace,windRotationTrace,monteCarloWind,windSimulationTrials} from '../src/observatory-wind-simulation.js';
import {observationRandom} from '../src/observation-random.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('オイラー法で積分し、冷却に対する刻み幅の安定性を確認する',()=>{
 assert.deepEqual(windIntegralTrace(4),[0,0,1/64,5/64,14/64]);
 assert.equal(windIntegralTrace(8).at(-1),140/512);
 assert.deepEqual(coolingTrace(1),[1,-2]);
 assert.deepEqual(coolingTrace(2),[1,-0.5,0.25]);
 assert.equal(coolingTrace(4).at(-1),1/256);
 assert.ok(Math.abs(coolingTrace(4).at(-1)-Math.exp(-3))<Math.abs(coolingTrace(2).at(-1)-Math.exp(-3)));
});

test('回転では両成分を古い位置から計算し、抽選では平方の平均を取る',()=>{
 assert.deepEqual(windRotationTrace(2),[{x:1,y:0},{x:1,y:0.5},{x:0.75,y:1}]);
 const end=windRotationTrace(4).at(-1);
 assert.equal(Math.hypot(end.x,end.y),(1+1/16)**2);
 const random=observationRandom(7048);
 let total=0;
 for(let i=0;i<16;i++){
  const t=random();
  total+=t*t;
 }
 assert.equal(monteCarloWind(7048,16),total/16);
 assert.deepEqual(windSimulationTrials.sampling.run([0]).plot.rows,[[4,0.493753,0.212331],[16,0.34572,0.299565],[64,0.293307,0.383227]]);
 assert.match(windSimulationTrials.uncertainty.run([2]).lines[1],/4\/45/);
});

test('勾配と制約の依頼のあとに開き、六つの場面で正答だけが進む',()=>{
 const id='observatory-wind-simulation';
 const visible=done=>unlockedQuestGroups(lateRegionQuestGroups('observatory',done,false),questGroupPlans.observatory,done).flatMap(group=>group.available).includes(id);
 assert.equal(visible(['observatory-beam-gradient']),false);
 assert.equal(visible(['observatory-beam-gradient','observatory-lens-balance']),true);
 const trials=Object.values(windSimulationTrials);
 assert.equal(newEntrances[id].scenarios.length,trials.length);
 for(const [stage,trial] of trials.entries())for(const selection of [[],[0],[1],[2],[3],[0,1],[1,1]]){
  assert.equal(trial.run(selection).ok,checkNewEntrance(id,stage,selection));
 }
});
