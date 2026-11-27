import test from 'node:test';
import assert from 'node:assert/strict';
import {guideAccessLawTrials} from '../src/guide-access-law.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=guideAccessLawTrials;
 assert.deepEqual(Object.values(trials).map(trial=>trial.answer),[0,1,2,1,0,2]);
 assert.equal(trials.judge.run([1]).ok,false);
 assert.match(trials.judge.run([0]).lines[0],/一つの解釈/);
 assert.equal(trials.purpose.run([1]).plot.rows.length,3);
 assert.match(trials.purpose.run([1]).lines[0],/倫理・組織の規則/);
 assert.match(trials.different.run([2]).lines[0],/本人がそれを知っている/);
 assert.match(trials.policy.run([0]).lines[0],/利用の許可そのもの/);
 assert.match(trials.policy.run([1]).lines[0],/事前に同意/);
 assert.equal(trials.proposals.run([0]).plot.rows.length,3);
 assert.match(trials.decision.run([2]).lines[0],/次の規則がもたらす/);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='guide-access-law';
 const visible=done=>unlockedQuestGroups(lateRegionQuestGroups('guide',done,false),questGroupPlans.guide,done).find(group=>group.id==='local-64')?.available.includes(id)??false;
 assert.equal(visible(["guide-service-continuity"]),false);
 assert.equal(visible(["guide-service-continuity","guide-incident-evidence"]),true);
 assert.equal(newEntrances[id].scenarios.length,6);
 Object.values(guideAccessLawTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
