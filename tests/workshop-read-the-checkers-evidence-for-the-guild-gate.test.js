import test from 'node:test';
import assert from 'node:assert/strict';
import {inspectFormalModelCounterexamples} from '../src/workshop-read-the-checkers-evidence-for-the-guild-gate.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=inspectFormalModelCounterexamples;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2]);
 assert.deepEqual(trials.state.run([trials.state.answer].flat()).plot.rows.map(r=>r[2]),["AまたはBが入る","Aが出る","Bが出る"]);
 assert.deepEqual(trials.counterexample.run([trials.counterexample.answer].flat()).plot.rows.map(r=>r[1]),["AとBが同時に入り、一人までの不変条件の反例","Bが繰り返し入り、Aが入る活性の反例","三状態で今回の条件を満たす"]);
 assert.deepEqual(trials.requirements.run([trials.requirements.answer].flat()).plot.rows.map(r=>r[1]),["どの操作がどの状態から起きるか","不変条件、活性、公平性、調べる有限の範囲","模型に含めなかった容量や運用を別に検査する"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-read-the-checkers-evidence-for-the-guild-gate';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='test-the-workshops-parallel-designs')?.available.includes(id)??false;
 assert.equal(visible(["workshop-keep-the-original-order-while-work-finishes-out-of-order"]),false);
 assert.equal(visible(["workshop-check-what-must-stay-true-before-publishing-the-total"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(inspectFormalModelCounterexamples).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
