import test from 'node:test';
import assert from 'node:assert/strict';
import {guideNoticeReview,guideReviewTrials} from '../src/guide-notice-review.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('拒否と不明を区別し、評価は観点別の根拠から計算する',()=>{
 const evidence={outside:true,nightVerified:true,contact:true,changeVerified:true};
 assert.deepEqual(guideNoticeReview({...evidence,permission:'denied'}),{status:'blocked'});
 assert.deepEqual(guideNoticeReview({...evidence,permission:'unknown'}),{status:'hold'});
 assert.deepEqual(guideNoticeReview(evidence),{status:'hold'});
 assert.deepEqual(guideNoticeReview({permission:'confirmed'}),{status:'review',access:0,correction:0});
 assert.deepEqual(guideNoticeReview({...evidence,permission:'confirmed'}),{status:'review',access:2,correction:2});
 assert.deepEqual(guideReviewTrials.reevaluate.run([0]).plot.rows,[['初め',1,2],['点検のあと',2,1]]);
});

test('比較を終えて開き、確認欄の順に依存せず、六場面で判定を照合する',()=>{
 const id='guide-notice-review';
 const visible=done=>unlockedQuestGroups(lateRegionQuestGroups('guide',done,false),questGroupPlans.guide,done).flatMap(group=>group.available).includes(id);
 assert.equal(visible(['guide-community-notices']),false);
 assert.equal(visible(['guide-community-notices','guide-ethical-lenses']),true);
 assert.equal(newEntrances[id].scenarios.length,6);
 Object.values(guideReviewTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],[0,1],[3,0,2],[1,0,2],[0,0,2]])assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice));
 });
});
