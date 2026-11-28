import test from 'node:test';
import assert from 'node:assert/strict';
import {WorkshopMaximumLikelihood} from '../src/workshop-choose-parameters-that-make-the-observed-records-most-likely.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=WorkshopMaximumLikelihood;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,0]);
 assert.deepEqual(trials.likelihood.run([trials.likelihood.answer].flat()).plot.rows.map(r=>r[1]),["約0.000531","約0.001194","約0.000419"]);
 assert.deepEqual(trials.gaussian.run([trials.gaussian.answer].flat()).plot.rows.map(r=>r[2]),["4","0","4"]);
 assert.deepEqual(trials.uncertain.run([trials.uncertain.answer].flat()).plot.rows.map(r=>r[2]),["少数の試行","より多くの試行"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-choose-parameters-that-make-the-observed-records-most-likely';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-ai-machine-learning')?.available.includes(id)??false;
 assert.equal(visible(["workshop-check-data-and-model-license-conditions-before-using-or-sharing-them"]),false);
 assert.equal(visible(["workshop-compare-shapley-contributions-with-a-local-model-explanation"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(WorkshopMaximumLikelihood).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
