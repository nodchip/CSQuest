import test from 'node:test';
import assert from 'node:assert/strict';
import {WorkshopVolumeRendering} from '../src/workshop-combine-what-you-see-through-the-front-and-back-of-a-volume.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=WorkshopVolumeRendering;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,0]);
 assert.deepEqual(trials.transfer.run([trials.transfer.answer].flat()).plot.rows.map(r=>r[2]),["0","1/2","1/2"]);
 assert.deepEqual(trials.composite.run([trials.composite.answer].flat()).plot.rows.map(r=>r[2]),["1/2","1/2","残った分を見せる"]);
 assert.deepEqual(trials.samples.run([trials.samples.answer].flat()).plot.rows.map(r=>r[2]),["細い層をまたいで見逃す","拾えるが、計算が増える"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-combine-what-you-see-through-the-front-and-back-of-a-volume';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-visualization')?.available.includes(id)??false;
 assert.equal(visible(["workshop-choose-a-map-projection-and-a-rate-that-matches-the-question"]),false);
 assert.equal(visible(["workshop-display-a-scalar-field-and-find-where-it-crosses-one-value"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(WorkshopVolumeRendering).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
