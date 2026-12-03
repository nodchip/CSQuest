import test from 'node:test';
import assert from 'node:assert/strict';
import {RoverWorkshopSystems} from '../src/workshop-choose-the-sensors-and-motion-for-two-real-robot-tasks.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {allQuestGroups} from '../src/quest-registry.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=RoverWorkshopSystems;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,0]);
 assert.deepEqual(trials.rovers.run([trials.rovers.answer].flat()).plot.rows.map(r=>r[2]),["地形の三次元地図と回避経路を更新しながら走行","処理して経路を選んでから走行を続ける"]);
 assert.deepEqual(trials.floating.run([trials.floating.answer].flat()).plot.rows.map(r=>r[2]),["前方カメラと慣性計測装置","空気を押すファン","手すりをつかむ腕"]);
 assert.deepEqual(trials.signals.run([trials.signals.answer].flat()).plot.rows.map(r=>r[2]),["反射や材質で測れない場合","静止したままの場所は変化が少ない","接触前の遠くの形は分からない"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-choose-the-sensors-and-motion-for-two-real-robot-tasks';
 const visible=done=>unlockedQuestGroups(allQuestGroups({completed:done,executed:true},true).windmill,questGroupPlans.windmill,done)
  .find(group=>group.id==='curriculum-ai-robotics')?.available.includes(id)??false;
 const first='workshop-choose-a-robot-platform-by-its-tools-and-where-it-must-move';
 assert.equal(visible([first]),false);
 assert.equal(visible([first,'workshop-connect-sensor-controller-and-indicator-for-a-small-cart-application']),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(RoverWorkshopSystems).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
