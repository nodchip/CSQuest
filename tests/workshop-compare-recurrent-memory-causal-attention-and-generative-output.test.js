import test from 'node:test';
import assert from 'node:assert/strict';
import {WorkshopArchitectureCompare} from '../src/workshop-compare-recurrent-memory-causal-attention-and-generative-output.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=WorkshopArchitectureCompare;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0,2]);
 assert.deepEqual(trials.recurrent.run([trials.recurrent.answer].flat()).plot.rows.map(r=>r[2]),["前の状態を半分にし、今の値を足す","同じ規則"]);
 assert.deepEqual(trials.attention.run([trials.attention.answer].flat()).plot.rows.map(r=>r[2]),["4","8","20"]);
 assert.deepEqual(trials.architecture.run([trials.architecture.answer].flat()).plot.rows.map(r=>r[2]),["連続する測定から先を予測","離れた語を読み、次の語の得点を作る","指示や途中の入力を手掛かりに出力"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-compare-recurrent-memory-causal-attention-and-generative-output';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-ai-machine-learning')?.available.includes(id)??false;
 assert.equal(visible(["workshop-check-real-handwriting-data-for-bias-at-each-decision-stage"]),false);
 assert.equal(visible(["workshop-read-a-convolution-filter-and-reuse-it-across-an-image"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(WorkshopArchitectureCompare).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
