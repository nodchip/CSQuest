import test from 'node:test';
import assert from 'node:assert/strict';
import {serviceRequestAndTransactions} from '../src/workshop-accept-each-warehouse-order-only-once.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=serviceRequestAndTransactions;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2]);
 assert.deepEqual(trials.retry.run([trials.retry.answer].flat()).plot.rows.map(r=>r[2]),["3","3","変更しない"]);
 assert.deepEqual(trials.transaction.run([trials.transaction.answer].flat()).plot.rows.map(r=>r[1]),["0以上","初回の注文と結果を確かめる","取り置きの記録と同じ確定に含める"]);
 assert.deepEqual(trials.services.run([trials.services.answer].flat()).plot.rows.map(r=>r[1]),["予約と在庫の一貫性","残高や確定した移動が重ならない条件","採用する行動の順と、各人に見える状態"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-accept-each-warehouse-order-only-once';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='build-parallel-and-distributed-algorithms')?.available.includes(id)??false;
 assert.equal(visible(["workshop-trace-four-rays-against-the-glass-sphere"]),false);
 assert.equal(visible(["workshop-move-waiting-jobs-to-the-first-free-workbench"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(serviceRequestAndTransactions).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
