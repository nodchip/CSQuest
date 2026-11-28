import test from 'node:test';
import assert from 'node:assert/strict';
import {WorkshopMarginsAndKernels} from '../src/workshop-use-a-wider-margin-and-separate-cards-with-a-kernel.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=WorkshopMarginsAndKernels;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0,2]);
 assert.deepEqual(trials.margin.run([trials.margin.answer].flat()).plot.rows.map(r=>r[3]),["0","0.5"]);
 assert.deepEqual(trials.kernel.run([trials.kernel.answer].flat()).plot.rows.map(r=>r[2]),["1","4","9"]);
 assert.deepEqual(trials.penalty.run([trials.penalty.answer].flat()).plot.rows.map(r=>r[2]),["間隔と誤りの両方を比較","未知の札でもよいか別に試す"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-use-a-wider-margin-and-separate-cards-with-a-kernel';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-ai-machine-learning')?.available.includes(id)??false;
 assert.equal(visible(["workshop-compare-shapley-contributions-with-a-local-model-explanation"]),false);
 assert.equal(visible(["workshop-choose-parameters-that-make-the-observed-records-most-likely"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(WorkshopMarginsAndKernels).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
