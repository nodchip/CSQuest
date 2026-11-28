import test from 'node:test';
import assert from 'node:assert/strict';
import {arduinoModelMazeRoute} from '../src/workshop-plan-a-route-for-a-model-arduino-cart-and-stop-when-the-way-is-blocked.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=arduinoModelMazeRoute;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["通れると確かめたマス、観測が新しいかを渡す","今の位置から通れる経路を調べ、次の指示を決める","計画と観測が合えば次の一マスへ。道や状態を確認できなければ停止を伝える"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["(1,1)から(5,2)まで最小７歩","この図では出発から到着への経路がなくなる","道が残るかと、次に通るマスを調べる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-plan-a-route-for-a-model-arduino-cart-and-stop-when-the-way-is-blocked';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-spd-robot')?.available.includes(id)??false;
 assert.equal(visible(["workshop-compute-the-end-of-a-two-link-arm-and-find-two-ways-to-reach-it"]),false);
 assert.equal(visible(["workshop-compare-how-the-same-force-accelerates-two-different-model-cart-loads"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(arduinoModelMazeRoute).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

import {traceCartMaze} from '../src/workshop-plan-a-route-for-a-model-arduino-cart-and-stop-when-the-way-is-blocked.js';

test('the fixed cart can take seven moves, and an obstruction leaves no route',()=>{
 assert.deepEqual(traceCartMaze(false),[[1,1],[1,2],[1,3],[2,3],[3,3],[4,3],[5,3],[5,2]]);
 assert.equal(traceCartMaze(true),null);
});
