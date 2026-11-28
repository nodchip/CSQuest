import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopWhoGuardsEachRoomOfTheMachineTrials} from '../src/workshop-who-guards-each-room-of-the-machine.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopWhoGuardsEachRoomOfTheMachineTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.history.run([trials.history.answer].flat()).plot.rows.map(r=>r[0]),["Multics","x86の通常動作","仮想化されたx86"]);
 assert.deepEqual(trials.guests.run([trials.guests.answer].flat()).plot.rows.map(r=>r[0]),["ゲストのアプリ","ゲストのOS","ハイパーバイザー"]);
 assert.deepEqual(trials.terms.run([trials.terms.answer].flat()).plot.rows.map(r=>r[0]),["通常のx86のリング0〜3","俗にリング−1と呼ばれる仮想化の管理側","リング−2などの非公式な呼び方","Intel CSMEやAMDのPSP・Secure Processor"]);
 assert.deepEqual(trials.limits.run([trials.limits.answer].flat()).plot.rows.map(r=>r[2]),["アプリに正規に与えた権限の使い方は別に確認する","仮想化を管理する側の設定や更新を確認する","信頼する更新と保護されている範囲を確認する"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-who-guards-each-room-of-the-machine';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='protect-the-workshop-and-its-records')?.available.includes(id)??false;
 assert.equal(visible(["workshop-restore-after-a-maintenance-notice"]),false);
 assert.equal(visible(["workshop-read-the-credential-and-check-the-permission"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopWhoGuardsEachRoomOfTheMachineTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
