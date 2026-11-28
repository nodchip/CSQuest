import test from 'node:test';
import assert from 'node:assert/strict';
import {WorkshopVisualizationAccuracy} from '../src/workshop-pick-a-statistical-view-and-keep-a-peak-when-cutting-chart-points.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=WorkshopVisualizationAccuracy;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2,1]);
 assert.deepEqual(trials.which.run([trials.which.answer].flat()).plot.rows.map(r=>r[2]),["折れ線で時間順を保つ","散布図で二つの数を位置に置く","ヒストグラムで値の幅ごとに数える","棒の長さを比較する"]);
 assert.deepEqual(trials.buckets.run([trials.buckets.answer].flat()).plot.rows.map(r=>r[2]),["2、2、3","4、5、8"]);
 assert.deepEqual(trials.sample.run([trials.sample.answer].flat()).plot.rows.map(r=>r[2]),["表示","省略","表示","省略","表示","省略","表示","省略"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-pick-a-statistical-view-and-keep-a-peak-when-cutting-chart-points';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-visualization')?.available.includes(id)??false;
 assert.equal(visible(["workshop-choose-a-gpu-or-a-tpu-by-comparing-parallel-compute-and-transfer"]),false);
 assert.equal(visible(["workshop-show-a-spatial-measurement-and-a-category-count-in-different-views"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(WorkshopVisualizationAccuracy).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
