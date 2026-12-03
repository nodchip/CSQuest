import test from 'node:test';
import assert from 'node:assert/strict';
import {guideCivicReviewTrials,civicTrials} from '../src/guide-civic-review.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=guideCivicReviewTrials;
 const trialsByLocation=civicTrials.map(({same,rejected,other,accepted})=>[rejected/same,accepted/other]);
 assert.deepEqual(trialsByLocation,[[0.05,1/30],[0.3,0.2]]);
 assert.equal(trials.biometric.run([0]).ok,false);
 assert.equal(trials.review.run([1]).ok,false);
 assert.match(trials.ballots.run([1]).lines[0],/紙の記録/);
 assert.match(newEntrances['guide-civic-review'].lesson,/Securing the Vote/);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='guide-civic-review';
 const visible=done=>unlockedQuestGroups(lateRegionQuestGroups('guide',done,false),questGroupPlans.guide,done).find(group=>group.id==='local-38')?.available.includes(id)??false;
 assert.equal(visible(["guide-notice-exposure"]),false);
 assert.equal(visible(["guide-notice-exposure","guide-accessible-services"]),true);
 assert.equal(newEntrances[id].scenarios.length,6);
 Object.values(guideCivicReviewTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
