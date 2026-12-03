import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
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

test('trial results determine advancement',()=>{
 const id="workshop-who-guards-each-room-of-the-machine";
 const trials=[[[["direct","run"],"窓口の返事 奥の戸棚は開けられない"],[["window","verify","copy","run"],"荷札の写し 1枚"]],[[["run"],"依頼の結果 東の部屋の札を整理した"],[["target:west","run"],"依頼の結果 管理を頼まれた部屋の外"],[["target:rent","run"],"依頼の結果 部屋を貸す係の仕事"],[["actor:host","run"],"依頼の結果 部屋の貸し先を変更した"]],[[["window","run"],"開店前の状態 点検待ち"],[["mechanic","inspect","run"],"開店前の状態 点検済み"],[["council","run"],"来た頼み 部屋を貸す係が受け取った"]],[[["run"],"写しの受け渡し 1枚"],[["part:unknown","run"],"開店 出所を確かめられず休止"],[["part:sealed","room:west","run"],"部屋の確認 割り当て外"],[["room:east","book:closed","run"],"荷札の確認 読む許しがない"]]];
 for(const [stage,comparisons] of trials.entries()){
  const actions=[];
  assert.equal(replayWorkshopExperiment(id,stage,actions).done,false);
  for(const [i,[trial,expected]] of comparisons.entries()){
   actions.push(...trial);
   const view=replayWorkshopExperiment(id,stage,actions);
   assert.ok(view.observations.at(-1).includes(expected),view.observations.at(-1));
   assert.equal(view.done,i===comparisons.length-1);
  }
 }
});
