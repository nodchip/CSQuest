import test from 'node:test';
import assert from 'node:assert/strict';
import {reviewAChangeWithReproductionEvidence} from '../src/workshop-review-a-route-change-together-using-an-observable-regression.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=reviewAChangeWithReproductionEvidence;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["新規の操作で合格","時刻の無い旧保存でその表示ができない","旧記録の挙動を調べる条件とは別"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["旧保存に欄が無い場合の扱いを直す","新規・旧保存・満員の試験と差分を読む","合意したことと、別の変更にすることを区別"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-review-a-route-change-together-using-an-observable-regression';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-se-validation')?.available.includes(id)??false;
 assert.equal(visible(["workshop-compare-opaque-box-and-transparent-box-tests-for-a-ticket-check"]),false);
 assert.equal(visible(["workshop-choose-validation-tools-for-branch-evidence-static-checks-and-safe-input-generation"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(reviewAChangeWithReproductionEvidence).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
