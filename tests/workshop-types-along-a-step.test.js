import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopTypesAlongAStepTrials} from '../src/workshop-types-along-a-step.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopTypesAlongAStepTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[2,0,1,2]);
 assert.deepEqual(trials.typing.run([trials.typing.answer].flat()).plot.rows.map(r=>r[2]),["数","数","型の規則に合わない"]);
 assert.deepEqual(trials.trace.run([trials.trace.answer].flat()).plot.rows.map(r=>r[1]),["数","数","数"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-types-along-a-step';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='formal-rules')?.available.includes(id)??false;
 assert.equal(visible(["workshop-functions-with-free-names"]),false);
 assert.equal(visible(["workshop-induction-through-trees"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopTypesAlongAStepTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
