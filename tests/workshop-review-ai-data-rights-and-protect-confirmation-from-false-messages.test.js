import test from 'node:test';
import assert from 'node:assert/strict';
import {reviewAiDataAndImpersonation} from '../src/workshop-review-ai-data-rights-and-protect-confirmation-from-false-messages.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=reviewAiDataAndImpersonation;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["別地区の用語が少ない","別地区の報告は独立の正解でも件数が少ない","使う言い回しで、同じ危険でも保留率に差がある","二つの挿絵の許諾の記録が見つからない"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["内容の真正性までは判断できない","別の既知の経路で確認できる","来航の誤判断や混乱が生じた"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-review-ai-data-rights-and-protect-confirmation-from-false-messages';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-sec-foundations')?.available.includes(id)??false;
 assert.equal(visible(["workshop-restore-a-lost-pass-with-an-accessible-private-help-desk"]),false);
 assert.equal(visible(["workshop-audit-a-fog-model-for-provenance-independent-testing-and-unintended-harm"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(reviewAiDataAndImpersonation).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
