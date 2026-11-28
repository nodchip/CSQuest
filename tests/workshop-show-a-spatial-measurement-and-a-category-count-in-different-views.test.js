import test from 'node:test';
import assert from 'node:assert/strict';
import {WorkshopVisualizationPipeline} from '../src/workshop-show-a-spatial-measurement-and-a-category-count-in-different-views.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=WorkshopVisualizationPipeline;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0,2,1]);
 assert.deepEqual(trials.maps.run([trials.maps.answer].flat()).plot.rows.map(r=>r[2]),["4","2","6","9","8、3、5"]);
 assert.deepEqual(trials.structure.run([trials.structure.answer].flat()).plot.rows.map(r=>r[2]),["同じ測定の複製なら一つにする","未測定の印を残す","受け取り所ごとに同じ荷物を一度数える"]);
 assert.deepEqual(trials.scale.run([trials.scale.answer].flat()).plot.rows.map(r=>r[2]),["地図の座標を保つ","未測定を最小値と混同しない","受け取り所の名前を添える"]);
 assert.deepEqual(trials.view.run([trials.view.answer].flat()).plot.rows.map(r=>r[2]),["見える範囲を変える","視点の大きさを変える","表示する対象を選ぶ","関連する表の行を示す"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-show-a-spatial-measurement-and-a-category-count-in-different-views';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-visualization')?.available.includes(id)??false;
 assert.equal(visible(["workshop-compare-popularity-and-personalized-recommendations-on-later-movie-ratings"]),false);
 assert.equal(visible(["workshop-choose-a-gpu-or-a-tpu-by-comparing-parallel-compute-and-transfer"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(WorkshopVisualizationPipeline).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
