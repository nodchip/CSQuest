import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopCompilerChecksTrials} from '../src/workshop-compiler-checks.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopCompilerChecksTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2]);
 assert.deepEqual(trials.preserve.run([1]).plot.rows.map(r=>r.slice(1)),[
  ['受理、灯り 4','受理、灯り 4','一致'],['受理、灯り 0','受理、灯り 0','一致'],
  ['受理、灯り 8','受理、灯り 8','一致'],['拒否、灯り 2','拒否、灯り 2','一致'],
  ['拒否、灯り 2','拒否、灯り 2','一致'],['拒否、灯り 2','拒否、灯り 2','一致'],
 ]);
 assert.equal(trials.build.run([2]).plot.rows.length,4);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-compiler-checks';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='machine-workshop')?.available.includes(id)??false;
 assert.equal(visible(["workshop-cross-targets"]),false);
 assert.equal(visible(["workshop-runtime-holders"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(workshopCompilerChecksTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
