import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopPassingLanternsTrials} from '../src/workshop-passing-lanterns.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopPassingLanternsTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,2,0,1,2]);
 assert.deepEqual(trials.pass.run([1]).plot.rows.map(r=>r[2]),['10','13','12','11']);
 assert.deepEqual(trials.reference.run([2]).plot.rows[0].slice(1),['99','11']);
 assert.deepEqual(trials.delayed.run([0]).plot.rows.map(r=>r.slice(1)),[['1','2','1'],['2','3','0'],['1','2','0']]);
 assert.deepEqual(trials.exits.run([1]).plot.rows.map(r=>r[2]),['11','10']);
 assert.equal(trials.interfaces.run([2]).plot.rows.length,4);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-passing-lanterns';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='programs-as-data')?.available.includes(id)??false;
 assert.equal(visible(["workshop-lantern-procedures"]),false);
 assert.equal(visible(["workshop-module-boundaries"]),true);
 assert.equal(newEntrances[id].scenarios.length,5);
 Object.values(workshopPassingLanternsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
