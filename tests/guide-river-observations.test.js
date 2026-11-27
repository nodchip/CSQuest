import test from 'node:test';
import assert from 'node:assert/strict';
import {guideRiverObservationsTrials,riverMonitoringOptions} from '../src/guide-river-observations.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=guideRiverObservationsTrials;
 assert.deepEqual(riverMonitoringOptions.filter(plan=>plan.energy<=28&&plan.observed>=5).map(plan=>plan.energy),[26]);
 assert.equal(riverMonitoringOptions[1].observed,3);
 assert.equal(riverMonitoringOptions[1].missing,0);
 assert.equal(trials.sample.run([1]).ok,false);
 assert.equal(trials.deployment.run([2,1,0]).ok,false);
 assert.match(trials.maintenance.run([1]).lines[0],/契約や地域の制度/);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='guide-river-observations';
 const visible=done=>unlockedQuestGroups(lateRegionQuestGroups('guide',done,false),questGroupPlans.guide,done).find(group=>group.id==='local-34')?.available.includes(id)??false;
 assert.equal(visible(["guide-lantern-lifecycle"]),false);
 assert.equal(visible(["guide-lantern-lifecycle","guide-system-footprint"]),true);
 assert.equal(newEntrances[id].scenarios.length,7);
 Object.values(guideRiverObservationsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
