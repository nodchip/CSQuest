import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopKeepBothLedgerIncrementsTrials} from '../src/workshop-keep-both-ledger-increments.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopKeepBothLedgerIncrementsTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[2,0,1,2]);
 assert.deepEqual(trials.readwrite.run([trials.readwrite.answer].flat()).plot.rows.map(r=>r[3]),["4","5","5"]);
 assert.deepEqual(trials.measured.run([trials.measured.answer].flat()).plot.rows.map(r=>r[2]),["5","6"]);
 assert.deepEqual(trials.critical.run([trials.critical.answer].flat()).plot.rows.map(r=>r[0]),["現在の件数を取り出す","現在の件数に増分を足す","新しい件数を保存する"]);
 assert.deepEqual(trials.interrupt.run([trials.interrupt.answer].flat()).plot.rows.map(r=>r[0]),["元の作業が鍵を持っている","複数のコアが同じ記録を使う","通知の処理を短くする"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-keep-both-ledger-increments';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='work-together-without-losing-count')?.available.includes(id)??false;
 assert.equal(visible(["workshop-check-who-may-change-the-ledger"]),false);
 assert.equal(visible(["workshop-share-the-bench-or-send-a-note"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopKeepBothLedgerIncrementsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-keep-both-ledger-increments";
 const trials=[[[["east:read","west:read","east:write","west:write","run"],"台帳 5個"],[["reset","east:read","east:write","west:read","west:write","run"],"台帳 6個"]],[[["east:add","run"],"台帳 5個"],[["west:add","run"],"台帳 6個"]],[[["east:read","west:read","east:write","west:write","run"],"台帳 5個"],[["whole","east:read","west:read","run"],"鍵 東の受付が預かっている"],[["east:write","west:read","west:write","run"],"台帳 6個"]],[[["arrive","finish","run"],"机の様子 鍵を待ったまま"],[["defer","arrive","finish","post","run"],"台帳 6個"],[["local","arrive","finish","run"],"台帳 5個"],[["both","arrive","finish","post","run"],"台帳 6個"]]];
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
