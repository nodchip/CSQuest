import test from 'node:test';
import assert from 'node:assert/strict';
import {robotSimulationAndHardwareConnections} from '../src/workshop-connect-the-same-cart-planner-to-a-simulator-and-an-instrumented-model.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=robotSimulationAndHardwareConnections;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["決めた距離や時刻を、試験が再現できる順で返す","値と時点を読み、必要なら決めた単位へ変換する","同じ単位と座標、時刻の意味で受け取る"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["観測の誤差、通信の遅れ、摩擦と動き方","指示を出した後に、実際にどう動いたかを確かめる","使う場所と、動かないことや停止を確認する条件"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-connect-the-same-cart-planner-to-a-simulator-and-an-instrumented-model';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-spd-robot')?.available.includes(id)??false;
 assert.equal(visible(["workshop-connect-robot-nodes-with-topics-services-and-a-cancellable-movement-action"]),false);
 assert.equal(visible(["workshop-choose-a-robot-plan-within-tick-budget-clearance-and-battery-limits"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(robotSimulationAndHardwareConnections).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
