import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopLendTheToolsInASafeOrderTrials} from '../src/workshop-lend-the-tools-in-a-safe-order.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopLendTheToolsInASafeOrderTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,0]);
 assert.deepEqual(trials.conditions.run([trials.conditions.answer].flat()).plot.rows.map(r=>r[0]),["排他","持ったまま待つ","強制的に取り上げない","循環して待つ"]);
 assert.deepEqual(trials.prevention.run([trials.prevention.answer].flat()).plot.rows.map(r=>r[1]),["事前に条件を崩す","新しく貸す前","止まってから"]);
 assert.deepEqual(trials.safe.run([trials.safe.answer].flat()).plot.rows.map(r=>r[2]),["B→A","見つからない"]);
 assert.deepEqual(trials.fairness.run([trials.fairness.answer].flat()).plot.rows.map(r=>r[0]),["待つ時間で優先度を上げる","順に工具を渡す","期限を見て古い依頼を送る"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-lend-the-tools-in-a-safe-order';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='work-together-without-losing-count')?.available.includes(id)??false;
 assert.equal(visible(["workshop-keep-two-forges-working-safely"]),false);
 assert.equal(visible(["workshop-wait-for-the-apprentice-to-finish"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopLendTheToolsInASafeOrderTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
