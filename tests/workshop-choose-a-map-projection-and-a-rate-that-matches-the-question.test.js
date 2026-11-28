import test from 'node:test';
import assert from 'node:assert/strict';
import {WorkshopGeospatialValues} from '../src/workshop-choose-a-map-projection-and-a-rate-that-matches-the-question.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=WorkshopGeospatialValues;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0,2]);
 assert.deepEqual(trials.projection.run([trials.projection.answer].flat()).plot.rows.map(r=>r[3]),["約0.549","約1.146"]);
 assert.deepEqual(trials.use.run([trials.use.answer].flat()).plot.rows.map(r=>r[2]),["図の見かけだけに頼らない","広い地域の面積は別に調べる"]);
 assert.deepEqual(trials.rate.run([trials.rate.answer].flat()).plot.rows.map(r=>r[3]),["40","20"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-choose-a-map-projection-and-a-rate-that-matches-the-question';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-visualization')?.available.includes(id)??false;
 assert.equal(visible(["workshop-pick-a-statistical-view-and-keep-a-peak-when-cutting-chart-points"]),false);
 assert.equal(visible(["workshop-compare-word-rates-and-select-formats-that-preserve-the-data"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(WorkshopGeospatialValues).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
