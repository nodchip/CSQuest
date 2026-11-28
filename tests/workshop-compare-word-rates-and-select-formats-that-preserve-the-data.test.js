import test from 'node:test';
import assert from 'node:assert/strict';
import {WorkshopTextFormats} from '../src/workshop-compare-word-rates-and-select-formats-that-preserve-the-data.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=WorkshopTextFormats;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,0]);
 assert.deepEqual(trials.words.run([trials.words.answer].flat()).plot.rows.map(r=>r[2]),["８","12"]);
 assert.deepEqual(trials.context.run([trials.context.answer].flat()).plot.rows.map(r=>r[2]),["増水を否定","増水を理由にした"]);
 assert.deepEqual(trials.formats.run([trials.formats.answer].flat()).plot.rows.map(r=>r[2]),["列の名と並び","項目と配列","座標、形と属性","画素と地理参照","多次元配列と付加情報"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-compare-word-rates-and-select-formats-that-preserve-the-data';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-visualization')?.available.includes(id)??false;
 assert.equal(visible(["workshop-show-a-spatial-measurement-and-a-category-count-in-different-views"]),false);
 assert.equal(visible(["workshop-pick-a-statistical-view-and-keep-a-peak-when-cutting-chart-points"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(WorkshopTextFormats).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
