import test from 'node:test';
import assert from 'node:assert/strict';
import {WorkshopGraphicalInference} from '../src/workshop-infer-a-hidden-cause-and-compare-two-probabilistic-graph-types.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=WorkshopGraphicalInference;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0,2]);
 assert.deepEqual(trials.directed.run([trials.directed.answer].flat()).plot.rows.map(r=>r[3]),["0.6","0.1"]);
 assert.deepEqual(trials.inference.run([trials.inference.answer].flat()).plot.rows.map(r=>r[2]),["0.12","0.015"]);
 assert.deepEqual(trials.undirected.run([trials.undirected.answer].flat()).plot.rows.map(r=>r[2]),["各変数は親に条件を付けた確率","Bを固定するとAとCが分かれる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-infer-a-hidden-cause-and-compare-two-probabilistic-graph-types';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-ai-machine-learning')?.available.includes(id)??false;
 assert.equal(visible(["workshop-predict-nearby-with-uncertainty-and-see-how-dimensions-spread-data"]),false);
 assert.equal(visible(["workshop-update-a-naive-bayes-decision-and-generate-two-clues-from-a-class"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(WorkshopGraphicalInference).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
