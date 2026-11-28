import test from 'node:test';
import assert from 'node:assert/strict';
import {supplyAgentHandoffCases} from '../src/workshop-account-for-the-crates-already-due-before-ordering-more.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=supplyAgentHandoffCases;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,0]);
 assert.deepEqual(trials.inventory.run([trials.inventory.answer].flat()).plot.rows.map(r=>r[1]),["その日に3箱の注文を出す","明日の目標は5箱。未到着はない","4箱を翌朝受け取り、予定在庫を5箱にする"]);
 assert.deepEqual(trials.pending.run([trials.pending.answer].flat()).plot.rows.map(r=>r[1]),[1,4,5,"前の便がそのまま届くと、予定在庫は9"]);
 assert.deepEqual(trials.handoff.run([trials.handoff.answer].flat()).plot.rows.map(r=>r[1]),["係に、予定との差と使える箱数を知らせる","自動で決めてよい範囲を確認する。必要なら担当者が決定","人が修正でき、どの値で注文を提案したか調べられる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-account-for-the-crates-already-due-before-ordering-more';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='build-agents-that-can-work-with-others')?.available.includes(id)??false;
 assert.equal(visible(["workshop-update-every-bird-from-the-same-neighbor-snapshot"]),false);
 assert.equal(visible(["workshop-learn-to-pick-the-same-lamp-while-the-other-helper-learns-too"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(supplyAgentHandoffCases).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
