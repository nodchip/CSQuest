import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopNamedMethodsTrials} from '../src/workshop-named-methods.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopNamedMethodsTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.hash.run([1]).plot.rows.map(r=>r[2]),['1 light','1 light → 2 heal','1 light → 2 heal → 3 空']);
 assert.deepEqual(trials.traversal.run([0]).plot.rows.map(r=>r.slice(2)),[
  ['1','1'],['2','2'],['3','3'],['合図','3'],['動作がない','3'],
 ]);
 assert.deepEqual(trials.identity.run([2]).plot.rows.map(r=>r.slice(1)),[['3','5'],['3','5'],['1','1']]);
 assert.equal(trials.comparison.run([1]).plot.rows.length,2);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-named-methods';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='runtime-craft')?.available.includes(id)??false;
 assert.equal(visible(["workshop-call-frames"]),false);
 assert.equal(visible(["workshop-machine-shelves"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopNamedMethodsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
