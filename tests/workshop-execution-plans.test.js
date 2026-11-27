import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopExecutionPlansTrials} from '../src/workshop-execution-plans.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopExecutionPlansTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.equal(trials.models.run([1]).plot.rows.length,3);
 assert.deepEqual(trials.costs.run([0]).plot.rows,[['1','5','13','3','5'],['20','100','32','22','36']]);
 assert.deepEqual(trials.jit.run([1]).plot.rows.map(r=>r[2]),['15','15','35']);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-execution-plans';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='machine-workshop')?.available.includes(id)??false;
 assert.equal(visible(["workshop-program-tools","workshop-lantern-meanings"]),false);
 assert.equal(visible(["workshop-machine-runes"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopExecutionPlansTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
