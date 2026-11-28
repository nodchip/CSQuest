import test from 'node:test';
import assert from 'node:assert/strict';
import {repeatPseudoRandomValidationTests} from '../src/workshop-repeat-a-bounded-random-test-with-the-same-seed-and-input-range.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=repeatPseudoRandomValidationTests;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["0〜8から24回","同じ実装と呼び方","同じ範囲と回数"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["必ず確認する値を別に試す","限定された範囲から多くの例を選ぶ","使った具体的な値、版、結果を再現"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-repeat-a-bounded-random-test-with-the-same-seed-and-input-range';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-se-validation')?.available.includes(id)??false;
 assert.equal(visible(["workshop-automate-bounded-input-tests-and-log-failures-for-replay"]),false);
 assert.equal(visible(["workshop-estimate-remaining-defects-from-density-and-seeded-toy-errors"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(repeatPseudoRandomValidationTests).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
