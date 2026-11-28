import test from 'node:test';
import assert from 'node:assert/strict';
import {IntersectionalCouncilAudit} from '../src/workshop-evaluate-a-real-facial-classification-audit-and-question-the-need-to-use-it.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=IntersectionalCouncilAudit;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2,1]);
 assert.deepEqual(trials.study.run([trials.study.answer].flat()).plot.rows.map(r=>r[2]),["論文の試験資料と当時の製品","同じ試験資料と製品群"]);
 assert.deepEqual(trials.use.run([trials.use.answer].flat()).plot.rows.map(r=>r[2]),["本人が行き先を指で選ぶ","率だけでなく異議と負担を調査"]);
 assert.deepEqual(trials.explain.run([trials.explain.answer].flat()).plot.rows.map(r=>r[2]),["個別の予測の理由とは異なる","判断に実際に効いたかは別に検証が必要","初めから分類が必要かも考える"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-evaluate-a-real-facial-classification-audit-and-question-the-need-to-use-it';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-ai-social-effects')?.available.includes(id)??false;
 assert.equal(visible(["workshop-follow-local-and-global-attention-while-generating-a-long-notice"]),false);
 assert.equal(visible(["workshop-adapt-a-shared-foundation-model-without-assuming-its-training-fits-everyone"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(IntersectionalCouncilAudit).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
