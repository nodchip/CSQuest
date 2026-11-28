import test from 'node:test';
import assert from 'node:assert/strict';
import {NeuralTangentWorkshop} from '../src/workshop-compare-a-frozen-neural-tangent-with-a-changing-training-path.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=NeuralTangentWorkshop;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2,1]);
 assert.deepEqual(trials.kernel.run([trials.kernel.answer].flat()).plot.rows.map(r=>r[2]),["1","−1"]);
 assert.deepEqual(trials.step.run([trials.step.answer].flat()).plot.rows.map(r=>r[3]),["0.25","0.25"]);
 assert.deepEqual(trials.limit.run([trials.limit.answer].flat()).plot.rows.map(r=>r[2]),["更新後に反応が大きく変わらないか","別の幅や学習時間で実測する"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-compare-a-frozen-neural-tangent-with-a-changing-training-path';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-ai-machine-learning')?.available.includes(id)??false;
 assert.equal(visible(["workshop-read-a-convolution-filter-and-reuse-it-across-an-image"]),false);
 assert.equal(visible(["workshop-compare-recurrent-memory-causal-attention-and-generative-output"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(NeuralTangentWorkshop).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
