import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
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

test('trial results determine advancement',()=>{
 const id="workshop-lend-the-tools-in-a-safe-order";
 const trials=[[[["A","B","A","run"],"待つ職人 東"],[["B","run"],"待つ職人 東、西"]],[[["rollback","A","A","B","B","B","run"],"完了した職人 2人"],[["ordered","A","B","A","A","B","B","B","run"],"完了した職人 2人"]],[[["east","run"],"終えられる順 まだ見つからない"],[["reset","west","run"],"終えられる順 西 → 東"],[["finishWest","east","east","finishEast","run"],"返った工具 3本"]],[[["run"],"先に来た職人 まだ借りられない"],[["rule:first","run"],"先に来た職人 1刻目に借りた"],[["return:held","run"],"次に貸した回数 0回"]]];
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
