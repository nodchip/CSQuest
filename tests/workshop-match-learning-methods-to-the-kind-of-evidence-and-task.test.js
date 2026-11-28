import test from 'node:test';
import assert from 'node:assert/strict';
import {WorkshopMethodsByDomain} from '../src/workshop-match-learning-methods-to-the-kind-of-evidence-and-task.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=WorkshopMethodsByDomain;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,0]);
 assert.deepEqual(trials.trees.run([trials.trees.answer].flat()).plot.rows.map(r=>r[2]),["小さな決定木","ロジスティック回帰"]);
 assert.deepEqual(trials.probability.run([trials.probability.answer].flat()).plot.rows.map(r=>r[2]),["少数の回数から速く学べる","条件の関係を残し、別々の証拠を扱える"]);
 assert.deepEqual(trials.evidence.run([trials.evidence.answer].flat()).plot.rows.map(r=>r[2]),["89","90"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-match-learning-methods-to-the-kind-of-evidence-and-task';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-ai-machine-learning')?.available.includes(id)??false;
 assert.equal(visible(["workshop-use-expected-reward-to-improve-a-policy-and-handle-many-states"]),false);
 assert.equal(visible(["workshop-copy-a-demonstration-and-test-two-possible-reward-explanations"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(WorkshopMethodsByDomain).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
