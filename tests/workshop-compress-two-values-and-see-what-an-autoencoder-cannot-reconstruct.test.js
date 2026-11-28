import test from 'node:test';
import assert from 'node:assert/strict';
import {WorkshopCodeAndReconstruction} from '../src/workshop-compress-two-values-and-see-what-an-autoencoder-cannot-reconstruct.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=WorkshopCodeAndReconstruction;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,0]);
 assert.deepEqual(trials.code.run([trials.code.answer].flat()).plot.rows.map(r=>r[2]),["4","4","4"]);
 assert.deepEqual(trials.loss.run([trials.loss.answer].flat()).plot.rows.map(r=>r[2]),["2、2","2、2"]);
 assert.deepEqual(trials.uses.run([trials.uses.answer].flat()).plot.rows.map(r=>r[2]),["表現で近くなるか","圧縮で傷を失わないか"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-compress-two-values-and-see-what-an-autoencoder-cannot-reconstruct';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-ai-machine-learning')?.available.includes(id)??false;
 assert.equal(visible(["workshop-compare-recurrent-memory-causal-attention-and-generative-output"]),false);
 assert.equal(visible(["workshop-compare-a-frozen-neural-tangent-with-a-changing-training-path"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(WorkshopCodeAndReconstruction).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
