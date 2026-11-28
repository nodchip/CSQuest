import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopSendTheSameOrderWithoutDoublingItTrials} from '../src/workshop-send-the-same-order-without-doubling-it.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopSendTheSameOrderWithoutDoublingItTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[2,0,1,2]);
 assert.deepEqual(trials.types.run([trials.types.answer].flat()).plot.rows.map(r=>r[0]),["空間の冗長性","時間の冗長性","両方を使う"]);
 assert.deepEqual(trials.once.run([trials.once.answer].flat()).plot.rows.map(r=>r[2]),["6","6","6"]);
 assert.deepEqual(trials.mechanisms.run([trials.mechanisms.answer].flat()).plot.rows.map(r=>r[0]),["CPU上の処理が止まる","一時の通信が切れる","同じ機械で複数の記録が失われる"]);
 assert.deepEqual(trials.cost.run([trials.cost.answer].flat()).plot.rows.map(r=>r[0]),["別の装置へ毎回複製する","必要なときにやり直す","定期的に状態を保存する"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-send-the-same-order-without-doubling-it';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='keep-the-workshop-running-through-trouble')?.available.includes(id)??false;
 assert.equal(visible(["workshop-keep-the-harbor-lights-available"]),false);
 assert.equal(visible(["workshop-rebuild-one-missing-shelf"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopSendTheSameOrderWithoutDoublingItTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
