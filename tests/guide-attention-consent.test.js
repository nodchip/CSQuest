import test from 'node:test';
import assert from 'node:assert/strict';
import {guideAttentionConsentTrials} from '../src/guide-attention-consent.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=guideAttentionConsentTrials;
 assert.deepEqual(Object.values(trials).map(trial=>trial.answer),[0,1,2,0,1,2]);
 assert.match(trials.attention.run([0]).lines[0],/誘因/);
 assert.equal(trials.purpose.run([1]).plot.rows.length,4);
 assert.match(trials.terms.run([2]).lines[0],/後で変更/);
 assert.deepEqual(trials.measure.run([0]).plot.rows.map(row=>row.slice(1)),[['100','70','70','28'],['100','72','26','81']]);
 assert.match(trials.measure.run([1]).lines[0],/重なりを示しません/);
 assert.equal(trials.measure.run([1]).ok,false);
 assert.match(trials.withdraw.run([1]).lines[0],/以前に集めた記録/);
 assert.match(trials.review.run([2]).lines[0],/別の欄/);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='guide-attention-consent';
 const visible=done=>unlockedQuestGroups(lateRegionQuestGroups('guide',done,false),questGroupPlans.guide,done).find(group=>group.id==='local-52')?.available.includes(id)??false;
 assert.equal(visible(["guide-notice-exposure"]),false);
 assert.equal(visible(["guide-notice-exposure","guide-accessible-services"]),true);
 assert.equal(newEntrances[id].scenarios.length,6);
 Object.values(guideAttentionConsentTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
