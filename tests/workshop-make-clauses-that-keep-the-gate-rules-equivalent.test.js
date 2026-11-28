import test from 'node:test';
import assert from 'node:assert/strict';
import {firstOrderAndClauseCases} from '../src/workshop-make-clauses-that-keep-the-gate-rules-equivalent.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=firstOrderAndClauseCases;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0,2,1]);
 assert.deepEqual(trials.propositions.run([trials.propositions.answer].flat()).plot.rows.map(r=>r[1]),["いま北門が開いている","指定された門 g が開いている","指定された門 g に灯りがある"]);
 assert.deepEqual(trials.quantifier.run([trials.quantifier.answer].flat()).plot.rows.map(r=>r[1]),["開いていて、灯りがない門が一つ以上ある","開いている門にはすべて灯りがある","開いていない門が一つあるだけでも成り立つことがある"]);
 assert.deepEqual(trials.cnf.run([trials.cnf.answer].flat()).plot.rows.map(r=>r[1]),["P → (Q ∧ R)","¬P ∨ (Q ∧ R)","(¬P ∨ Q) ∧ (¬P ∨ R)"]);
 assert.deepEqual(trials.predicateClause.run([trials.predicateClause.answer].flat()).plot.rows.map(r=>r[1]),["∀x ((Door(x) ∧ Closed(x)) → Locked(x))","∀x (¬Door(x) ∨ ¬Closed(x) ∨ Locked(x))","¬Door(x) ∨ ¬Closed(x) ∨ Locked(x)"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-make-clauses-that-keep-the-gate-rules-equivalent';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='make-claims-and-follow-their-evidence')?.available.includes(id)??false;
 assert.equal(visible(["workshop-ask-what-five-guaranteed-crates-are-worth"]),false);
 assert.equal(visible(["workshop-choose-a-mixed-strategy-at-the-two-color-table"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(firstOrderAndClauseCases).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
