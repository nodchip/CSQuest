import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopTwoMachineCodesTrials} from '../src/workshop-two-machine-codes.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopTwoMachineCodesTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,2,0]);
 assert.deepEqual(trials.linked.run([0]).plot.rows.map(r=>r[2]),['0','0','7']);
 assert.match(trials.paths.run([2]).plot.rows[1][1],/b\.gt/);
 assert.match(trials.stages.run([1]).plot.rows[2][2],/条件分岐/);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-two-machine-codes';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='machine-code')?.available.includes(id)??false;
 assert.equal(visible(["workshop-joined-definitions"]),false);
 assert.equal(visible(["workshop-branching-machine","workshop-travelling-code"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(workshopTwoMachineCodesTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
