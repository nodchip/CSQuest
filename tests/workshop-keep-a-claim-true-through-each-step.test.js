import test from 'node:test';
import assert from 'node:assert/strict';
import {threeProofInvariantsCases} from '../src/workshop-keep-a-claim-true-through-each-step.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=threeProofInvariantsCases;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2,1]);
 assert.deepEqual(trials.iteration.run([trials.iteration.answer].flat()).plot.rows.map(r=>r[2]),["最初の i 個の合計を持つ","最初の2個の合計を持つ","全3個を使ったので、目的の合計"]);
 assert.deepEqual(trials.recursive.run([trials.recursive.answer].flat()).plot.rows.map(r=>r[1]),["二つの列がそれぞれ昇順","残った二つの先頭の小さい方を結果の末尾につける","片側が空なら、残った列をそのまま返す"]);
 assert.deepEqual(trials.tree.run([trials.tree.answer].flat()).plot.rows.map(r=>r[1]),["7より小さい値を持つ左の部分木","前の部分木の中で4より大きい右の部分木","木の順序を保っていれば目的の札はその木にない"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-keep-a-claim-true-through-each-step';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='match-a-rule-to-a-machine')?.available.includes(id)??false;
 assert.equal(visible(["workshop-put-the-instructions-on-the-reading-bench"]),false);
 assert.equal(visible(["workshop-follow-any-accepting-branch-with-the-right-kind-of-memory"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(threeProofInvariantsCases).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
