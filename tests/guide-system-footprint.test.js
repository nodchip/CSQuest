import test from 'node:test';
import assert from 'node:assert/strict';
import {guideSystemFootprintTrials,footprintPlans,footprintTotal} from '../src/guide-system-footprint.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=guideSystemFootprintTrials;
 assert.deepEqual(footprintPlans.map(footprintTotal),[41,23,16]);
 assert.equal(trials.waiting.run([0]).ok,false);
 assert.equal(3*footprintTotal(footprintPlans[2]),48);
 assert.match(trials.aiCenter.run([1]).lines[0],/学習と推論/);
 assert.equal(trials.shifted.run([0]).plot.rows.length,4);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='guide-system-footprint';
 const visible=done=>unlockedQuestGroups(lateRegionQuestGroups('guide',done,false),questGroupPlans.guide,done).find(group=>group.id==='local-32')?.available.includes(id)??false;
 assert.equal(visible(["guide-technology-values","guide-ewaste-policy"]),false);
 assert.equal(visible(["guide-technology-values","guide-ewaste-policy","guide-lantern-lifecycle"]),true);
 assert.equal(newEntrances[id].scenarios.length,7);
 Object.values(guideSystemFootprintTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
