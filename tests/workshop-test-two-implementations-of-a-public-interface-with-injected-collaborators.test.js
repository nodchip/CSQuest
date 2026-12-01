import test from 'node:test';
import assert from 'node:assert/strict';
import {objectTestsAndMockDependencies} from '../src/workshop-test-two-implementations-of-a-public-interface-with-injected-collaborators.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=objectTestsAndMockDependencies;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["直接に渡す","持ち運ぶ担当に依頼する","呼ばれる先と失敗時の戻り方を分ける"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["受理のあとに必要な返事","渡す値、回数や同じ依頼を繰り返さないこと","途中の失敗を伝え、受付を安全に扱う"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-test-two-implementations-of-a-public-interface-with-injected-collaborators';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-se-validation')?.available.includes(id)??false;
 assert.equal(visible(["workshop-run-a-test-matrix-and-distinguish-branch-and-browser-coverage"]),false);
 assert.equal(visible(["workshop-automatically-repeat-a-test-first-cycle-when-a-manifest-changes"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(objectTestsAndMockDependencies).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
