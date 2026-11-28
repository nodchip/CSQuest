import test from 'node:test';
import assert from 'node:assert/strict';
import {fogBayesianGraphCases} from '../src/workshop-combine-the-bell-and-dew-using-the-fog-as-a-common-cause.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=fogBayesianGraphCases;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,0]);
 assert.deepEqual(trials.factor.run([trials.factor.answer].flat()).plot.rows.map(r=>r[3]),["0.75","0.25","鐘と露は互いに独立"]);
 assert.deepEqual(trials.marginal.run([trials.marginal.answer].flat()).plot.rows.map(r=>r[1]),["0.20×0.80 + 0.80×0.10 = 0.24","0.20×0.75 + 0.80×0.25 = 0.35","0.20×0.80×0.75 + 0.80×0.10×0.25 = 0.14","0.24×0.35 = 0.084"]);
 assert.deepEqual(trials.threeTerms.run([trials.threeTerms.answer].flat()).plot.rows.map(r=>r[1]),["0.20×0.80×0.75 = 0.12","0.80×0.10×0.25 = 0.02","0.12 + 0.02 = 0.14"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-combine-the-bell-and-dew-using-the-fog-as-a-common-cause';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='choose-how-to-represent-and-update-knowledge')?.available.includes(id)??false;
 assert.equal(visible(["workshop-update-the-iris-estimate-after-measuring-a-petal"]),false);
 assert.equal(visible(["workshop-count-shared-coin-outcomes-only-once"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(fogBayesianGraphCases).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
