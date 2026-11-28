import test from 'node:test';
import assert from 'node:assert/strict';
import {WorkshopHighDimensionalViews} from '../src/workshop-reduce-many-measurements-and-read-them-with-parallel-axes.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=WorkshopHighDimensionalViews;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2,1]);
 assert.deepEqual(trials.features.run([trials.features.answer].flat()).plot.rows.map(r=>r[2]),["大きい違い","次に大きい違い","小さめの変化","まれな警告の手掛かり"]);
 assert.deepEqual(trials.parallel.run([trials.parallel.answer].flat()).plot.rows.map(r=>r[4]),["2","2","9"]);
 assert.deepEqual(trials.small.run([trials.small.answer].flat()).plot.rows.map(r=>r[2]),["共通の尺度の小さな図を二つ並べる","表示する軸や地点の選択、関心のある線を強調"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-reduce-many-measurements-and-read-them-with-parallel-axes';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-visualization')?.available.includes(id)??false;
 assert.equal(visible(["workshop-combine-what-you-see-through-the-front-and-back-of-a-volume"]),false);
 assert.equal(visible(["workshop-read-vector-fields-and-identify-visualization-applications"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(WorkshopHighDimensionalViews).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
