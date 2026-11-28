import test from 'node:test';
import assert from 'node:assert/strict';
import {gameCollisionAndSimulationLoop} from '../src/workshop-keep-game-simulation-consistent-and-reduce-collision-candidates-with-a-grid.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=gameCollisionAndSimulationLoop;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["同じ刻みで入力、考えて動く道具や物理を更新","見える範囲と遠近に合わせて描く量を調整","同じ規則と乱数の初期値なら同じ条件を再現できるようにする"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[2]),["1,024","1,024","この模型では区画をまたがない"]);
 assert.deepEqual(trials.apply.run([trials.apply.answer].flat()).plot.rows.map(r=>r[1]),["当たり得る組を漏らさない","形の条件を実際に確認する","重なりや速度をどのように変えるかを別に試す"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-keep-game-simulation-consistent-and-reduce-collision-candidates-with-a-grid';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-spd-game')?.available.includes(id)??false;
 assert.equal(visible(["workshop-match-cpu-and-gpu-work-in-a-game-frame-and-read-the-memory-path"]),false);
 assert.equal(visible(["workshop-order-physics-update-vertex-processing-rasterization-and-fragment-shading"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(gameCollisionAndSimulationLoop).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
