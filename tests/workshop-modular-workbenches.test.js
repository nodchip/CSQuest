import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopModularWorkbenchesTrials} from '../src/workshop-modular-workbenches.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopModularWorkbenchesTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2]);
 assert.deepEqual(trials.examples.run([trials.examples.answer].flat()).plot.rows.map(r=>r[2]),["15","15","12"]);
 assert.deepEqual(trials.examples.run([trials.examples.answer].flat()).plot.rows.map(r=>r[1]),["1、5、9","1、5、9","0、4、8"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-modular-workbenches';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='language-choices')?.available.includes(id)??false;
 assert.equal(visible(["workshop-expression-rules"]),false);
 assert.equal(visible(["workshop-delayed-decisions"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(workshopModularWorkbenchesTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
