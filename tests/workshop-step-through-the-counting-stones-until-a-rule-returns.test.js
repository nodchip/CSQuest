import test from 'node:test';
import assert from 'node:assert/strict';
import {recursiveMinimizationCases} from '../src/workshop-step-through-the-counting-stones-until-a-rule-returns.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=recursiveMinimizationCases;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0,2]);
 assert.deepEqual(trials.building.run([trials.building.answer].flat()).plot.rows.map(r=>r[2]),["零(8)=0","後者(3)=4","第2(2, 5)=5","後者(第2(2, 5))=6"]);
 assert.deepEqual(trials.recursion.run([trials.recursion.answer].flat()).plot.rows.map(r=>r[2]),["2","3、4、5","残り3から0に着いて値5"]);
 assert.deepEqual(trials.minimize.run([trials.minimize.answer].flat()).plot.rows.map(r=>r[1]),["番号0から試して最初の0が番号2","0がなく、探索が止まらない","番号1の値の計算が終わらず、番号2には進めない"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-step-through-the-counting-stones-until-a-rule-returns';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='match-a-rule-to-a-machine')?.available.includes(id)??false;
 assert.equal(visible(["workshop-keep-a-claim-true-through-each-step"]),false);
 assert.equal(visible(["workshop-rename-the-tied-mark-before-substituting"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(recursiveMinimizationCases).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
