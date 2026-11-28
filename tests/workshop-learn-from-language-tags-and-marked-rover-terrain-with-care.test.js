import test from 'node:test';
import assert from 'node:assert/strict';
import {WorkshopLanguageAndRoverML} from '../src/workshop-learn-from-language-tags-and-marked-rover-terrain-with-care.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=WorkshopLanguageAndRoverML;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,0]);
 assert.deepEqual(trials.language.run([trials.language.answer].flat()).plot.rows.map(r=>r[2]),["語ごとの品詞","語ごとの品詞"]);
 assert.deepEqual(trials.terrain.run([trials.terrain.answer].flat()).plot.rows.map(r=>r[2]),["人が印を付けた地形の区画","試験用に保った地形の印"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["前後の文と人が付けた注釈","別の観測、乗り越えられるかの判断"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-learn-from-language-tags-and-marked-rover-terrain-with-care';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-ai-machine-learning')?.available.includes(id)??false;
 assert.equal(visible(["workshop-choose-evaluation-for-support-allocation-and-cost-forecasting"]),false);
 assert.equal(visible(["workshop-compare-educational-knowledge-tracing-with-real-visual-classification"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(WorkshopLanguageAndRoverML).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
