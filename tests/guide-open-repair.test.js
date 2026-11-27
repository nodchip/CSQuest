import test from 'node:test';
import assert from 'node:assert/strict';
import {guideOpenRepairTrials} from '../src/guide-open-repair.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=guideOpenRepairTrials;
 assert.equal(trials.freedoms.run([0]).ok,false);
 assert.equal(trials.definition.run([1]).ok,false);
 assert.equal(trials.library.run([2]).plot.rows.length,3);
 assert.match(trials.network.run([0]).lines[0],/13節/);
 assert.equal(trials.repair.run([2]).plot.rows.length,3);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='guide-open-repair';
 const visible=done=>unlockedQuestGroups(lateRegionQuestGroups('guide',done,false),questGroupPlans.guide,done).find(group=>group.id==='local-42')?.available.includes(id)??false;
 assert.equal(visible(["guide-rights-exhibit","guide-invention-policy"]),false);
 assert.equal(visible(["guide-rights-exhibit","guide-invention-policy","guide-license-choices"]),true);
 assert.equal(newEntrances[id].scenarios.length,6);
 Object.values(guideOpenRepairTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
