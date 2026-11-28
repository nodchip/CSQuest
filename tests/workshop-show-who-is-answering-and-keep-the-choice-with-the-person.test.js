import test from 'node:test';
import assert from 'node:assert/strict';
import {agentEthicsAndDisclosureCases} from '../src/workshop-show-who-is-answering-and-keep-the-choice-with-the-person.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=agentEthicsAndDisclosureCases;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0,2]);
 assert.deepEqual(trials.roles.run([trials.roles.answer].flat()).plot.rows.map(r=>r[2]),["情報源と時刻を確認して道を選べる","必要な情報だけを使い、予約前に確認する","相手が人か機械かを理解でき、別の支援も選べる"]);
 assert.deepEqual(trials.ethics.run([trials.ethics.answer].flat()).plot.rows.map(r=>r[1]),["スポンサーの条件と利用者の希望で判断が異なる場合がある","別の店も選べるか、勧めた理由や任せる範囲が分かるか","案内に関係しない私的な予定を集めず、人に相談する経路を用意"]);
 assert.deepEqual(trials.law.run([trials.law.answer].flat()).plot.rows.map(r=>r[1]),["AIと直接やり取りする人に知らせるよう提供者に求める。状況から明らかな場合などを条文に従って考える","普通の案内担当のように表示され、AIかどうか利用者に明らかでない","適用される規定と役割、対象、例外をそれぞれ確認する"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-show-who-is-answering-and-keep-the-choice-with-the-person';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='build-agents-that-can-work-with-others')?.available.includes(id)??false;
 assert.equal(visible(["workshop-learn-to-pick-the-same-lamp-while-the-other-helper-learns-too"]),false);
 assert.equal(visible(["workshop-account-for-the-crates-already-due-before-ordering-more"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(agentEthicsAndDisclosureCases).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
