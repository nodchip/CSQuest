import test from 'node:test';
import assert from 'node:assert/strict';
import {guideRightsExhibitTrials} from '../src/guide-rights-exhibit.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=guideRightsExhibitTrials;
 assert.equal(trials.digital.run([2]).ok,false);
 assert.equal(trials.classify.run([2,0,3,1]).plot.rows.length,4);
 assert.equal(trials.classify.run([0,2,3,1]).ok,false);
 assert.match(trials.emblem.run([1]).lines[0],/どこの工房の品.*絵を写して配れる/);
 assert.match(newEntrances['guide-rights-exhibit'].lesson,/著作権.*特許.*商標.*営業秘密/);
 assert.match(trials.publication.run([2]).lines[0],/独立して作った/);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='guide-rights-exhibit';
 const visible=done=>unlockedQuestGroups(lateRegionQuestGroups('guide',done,false),questGroupPlans.guide,done).find(group=>group.id==='local-40')?.available.includes(id)??false;
 assert.equal(visible(["guide-civic-review"]),false);
 assert.equal(visible(["guide-civic-review","guide-network-access"]),true);
 assert.equal(newEntrances[id].scenarios.length,6);
 Object.values(guideRightsExhibitTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
