import test from 'node:test';
import assert from 'node:assert/strict';
import {WorkshopScalarField} from '../src/workshop-display-a-scalar-field-and-find-where-it-crosses-one-value.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=WorkshopScalarField;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2,1]);
 assert.deepEqual(trials.field.run([trials.field.answer].flat()).plot.rows.map(r=>r[2]),["濃淡や等温線","ある高さの断面、同じ温度の面"]);
 assert.deepEqual(trials.edge.run([trials.edge.answer].flat()).plot.rows.map(r=>r[2]),["二点の間で値が直線的に変わる","境目を値５にする"]);
 assert.deepEqual(trials.surface.run([trials.surface.answer].flat()).plot.rows.map(r=>r[2]),["下の断面","上の断面","全部の列が同じなら同じ値の面"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-display-a-scalar-field-and-find-where-it-crosses-one-value';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-visualization')?.available.includes(id)??false;
 assert.equal(visible(["workshop-compare-word-rates-and-select-formats-that-preserve-the-data"]),false);
 assert.equal(visible(["workshop-choose-a-map-projection-and-a-rate-that-matches-the-question"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(WorkshopScalarField).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
