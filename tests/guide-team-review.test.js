import test from 'node:test';
import assert from 'node:assert/strict';
import {guideTeamReviewTrials} from '../src/guide-team-review.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=guideTeamReviewTrials;
 assert.deepEqual(Object.values(trials).map(trial=>trial.answer),[1,0,2,0,1]);
 assert.equal(trials.perspectives.run([1]).plot.rows.length,3);
 assert.deepEqual(trials.compare.run([0]).plot.rows.map(row=>row.slice(1)),[['1','12 時間','18 時間'],['1','12 時間','19 時間'],['3','0 時間','9 時間']]);
 assert.equal(trials.compare.run([1]).ok,false);
 assert.match(trials.cost.run([2]).lines[0],/表は実際の見積りとは異なります/);
 assert.match(trials.response.run([0]).lines[0],/個人的な事情を話させず/);
 assert.match(trials.decide.run([1]).lines[0],/試験や判断/);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='guide-team-review';
 const visible=done=>unlockedQuestGroups(lateRegionQuestGroups('guide',done,false),questGroupPlans.guide,done).find(group=>group.id==='local-54')?.available.includes(id)??false;
 assert.equal(visible(["guide-attention-consent","guide-identity-registration"]),false);
 assert.equal(visible(["guide-attention-consent","guide-identity-registration","guide-access-workshop"]),true);
 assert.equal(newEntrances[id].scenarios.length,5);
 Object.values(guideTeamReviewTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
