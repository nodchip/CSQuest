import test from 'node:test';
import assert from 'node:assert/strict';
import {WorkshopShapeModels} from '../src/workshop-build-two-dimensional-shapes-from-points-and-curve-controls.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=WorkshopShapeModels;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,0]);
 assert.deepEqual(trials.geometry.run([trials.geometry.answer].flat()).plot.rows.map(r=>r[2]),["三つの直線の辺","位置が連続して変わる曲線"]);
 assert.deepEqual(trials.commands.run([trials.commands.answer].flat()).plot.rows.map(r=>r[2]),["描く領域と原点を決める","最初の点から辺をつなぐ","最後と最初を閉じて塗る"]);
 assert.deepEqual(trials.detail.run([trials.detail.answer].flat()).plot.rows.map(r=>r[2]),["角が見えやすい","なめらかに近づき、描く点が増える"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-build-two-dimensional-shapes-from-points-and-curve-controls';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-rendering')?.available.includes(id)??false;
 assert.equal(visible(["workshop-group-a-chart-without-making-color-the-only-way-to-read-it"]),false);
 assert.equal(visible(["workshop-check-what-a-graph-shows-and-plan-a-test-with-its-readers"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(WorkshopShapeModels).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
