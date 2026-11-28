import test from 'node:test';
import assert from 'node:assert/strict';
import {CourierControllerModes} from '../src/workshop-wire-sensors-motors-and-rules-into-a-courier.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=CourierControllerModes;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0,2]);
 assert.deepEqual(trials.integration.run([trials.integration.answer].flat()).plot.rows.map(r=>r[2]),["距離または不明","次の動作や停止","車輪の回転"]);
 assert.deepEqual(trials.react.run([trials.react.answer].flat()).plot.rows.map(r=>r[3]),["左から 4","左から 1"]);
 assert.deepEqual(trials.combine.run([trials.combine.answer].flat()).plot.rows.map(r=>r[2]),["すぐに停止する","箱の位置を反映した経路を探す","まず停止し、再計画してから再開する"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-wire-sensors-motors-and-rules-into-a-courier';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-ai-robotics')?.available.includes(id)??false;
 assert.equal(visible(["workshop-choose-how-to-generate-a-notice-and-check-what-it-claims"]),false);
 assert.equal(visible(["workshop-choose-the-sensors-and-motion-for-two-real-robot-tasks"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(CourierControllerModes).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
