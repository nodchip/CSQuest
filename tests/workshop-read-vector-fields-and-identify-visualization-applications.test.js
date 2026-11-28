import test from 'node:test';
import assert from 'node:assert/strict';
import {WorkshopVectorFieldViews} from '../src/workshop-read-vector-fields-and-identify-visualization-applications.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=WorkshopVectorFieldViews;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0,2]);
 assert.deepEqual(trials.arrows.run([trials.arrows.answer].flat()).plot.rows.map(r=>r[2]),["北へ１","0","南へ１"]);
 assert.deepEqual(trials.stream.run([trials.stream.answer].flat()).plot.rows.map(r=>r[2]),["(0,1)","(−1,1)"]);
 assert.deepEqual(trials.uses.run([trials.uses.answer].flat()).plot.rows.map(r=>r[2]),["等温線","指定した断面","面や高さが同じ線","矢印や流線","地域別に色と凡例"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-read-vector-fields-and-identify-visualization-applications';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-visualization')?.available.includes(id)??false;
 assert.equal(visible(["workshop-display-a-scalar-field-and-find-where-it-crosses-one-value"]),false);
 assert.equal(visible(["workshop-combine-what-you-see-through-the-front-and-back-of-a-volume"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(WorkshopVectorFieldViews).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
