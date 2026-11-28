import test from 'node:test';
import assert from 'node:assert/strict';
import {WorkshopPathSampleProperties} from '../src/workshop-estimate-light-transport-from-sampled-paths-and-check-its-guarantees.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=WorkshopPathSampleProperties;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,0]);
 assert.deepEqual(trials.paths.run([trials.paths.answer].flat()).plot.rows.map(r=>r[2]),["影の柔らかさやぼけを平均から作る","さまざまな道を通る光の合計を見積もる"]);
 assert.deepEqual(trials.average.run([trials.average.answer].flat()).plot.rows.map(r=>r[2]),["1/2","1/4","1/4"]);
 assert.deepEqual(trials.properties.run([trials.properties.answer].flat()).plot.rows.map(r=>r[2]),["光路をカバーし、不偏","回数を増やしても寄与１を失う","標本数を増やしたときの一致性"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-estimate-light-transport-from-sampled-paths-and-check-its-guarantees';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-shading')?.available.includes(id)??false;
 assert.equal(visible(["workshop-choose-mesh-detail-from-screen-error-and-compare-modeling-costs"]),false);
 assert.equal(visible(["workshop-build-a-small-surface-from-real-laser-scan-points"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(WorkshopPathSampleProperties).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
