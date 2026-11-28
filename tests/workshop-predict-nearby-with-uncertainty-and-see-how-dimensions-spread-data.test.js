import test from 'node:test';
import assert from 'node:assert/strict';
import {WorkshopGaussianPrediction} from '../src/workshop-predict-nearby-with-uncertainty-and-see-how-dimensions-spread-data.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=WorkshopGaussianPrediction;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2,1]);
 assert.deepEqual(trials.mean.run([trials.mean.answer].flat()).plot.rows.map(r=>r[2]),["0.6","0"]);
 assert.deepEqual(trials.variance.run([trials.variance.answer].flat()).plot.rows.map(r=>r[2]),["0.75","０"]);
 assert.deepEqual(trials.dimensions.run([trials.dimensions.answer].flat()).plot.rows.map(r=>r[2]),["25","15,625"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-predict-nearby-with-uncertainty-and-see-how-dimensions-spread-data';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-ai-machine-learning')?.available.includes(id)??false;
 assert.equal(visible(["workshop-choose-parameters-that-make-the-observed-records-most-likely"]),false);
 assert.equal(visible(["workshop-use-a-wider-margin-and-separate-cards-with-a-kernel"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(WorkshopGaussianPrediction).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
