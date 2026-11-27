import test from 'node:test';
import assert from 'node:assert/strict';
import {guideCrossBorderRightsTrials} from '../src/guide-cross-border-rights.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=guideCrossBorderRightsTrials;
 assert.equal(trials.roles.run([1,3,0,2]).plot.rows.length,4);
 assert.equal(trials.local.run([0]).ok,false);
 assert.equal(trials.piracy.run([0]).ok,false);
 assert.match(trials.evidence.run([1]).lines[0],/約0.9回/);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='guide-cross-border-rights';
 const visible=done=>unlockedQuestGroups(lateRegionQuestGroups('guide',done,false),questGroupPlans.guide,done).find(group=>group.id==='local-46')?.available.includes(id)??false;
 assert.equal(visible(["guide-reading-permissions","guide-source-review"]),false);
 assert.equal(visible(["guide-reading-permissions","guide-source-review","guide-training-sources"]),true);
 assert.equal(newEntrances[id].scenarios.length,6);
 Object.values(guideCrossBorderRightsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
