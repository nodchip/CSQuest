import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopKeepTwoForgesWorkingSafelyTrials} from '../src/workshop-keep-two-forges-working-safely.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopKeepTwoForgesWorkingSafelyTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.spin.run([trials.spin.answer].flat()).plot.rows.map(r=>r[2]),["0回","1回"]);
 assert.deepEqual(trials.waiting.run([trials.waiting.answer].flat()).plot.rows.map(r=>r[0]),["スピンして待つ","待機する"]);
 assert.deepEqual(trials.reentrant.run([trials.reentrant.answer].flat()).plot.rows.map(r=>r[2]),["B","A"]);
 assert.deepEqual(trials.rules.run([trials.rules.answer].flat()).plot.rows.map(r=>r[0]),["共有する状態にどの操作が触れるか","記憶の読書きが別のコアへ伝わる順番","関数を実行中にもう一度呼んだ場合"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-keep-two-forges-working-safely';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='work-together-without-losing-count')?.available.includes(id)??false;
 assert.equal(visible(["workshop-keep-both-ledger-increments"]),false);
 assert.equal(visible(["workshop-give-the-next-worker-a-turn"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopKeepTwoForgesWorkingSafelyTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
