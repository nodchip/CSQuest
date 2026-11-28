import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopAClockToKeepBitsTrials} from '../src/workshop-a-clock-to-keep-bits.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopAClockToKeepBitsTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,2,0,2]);
 assert.deepEqual(trials.gateTrace.run([trials.gateTrace.answer].flat()).plot.rows.map(r=>r[1]),["0","0","0","0","0","1","1","1"]);
 assert.deepEqual(trials.gateTrace.run([trials.gateTrace.answer].flat()).plot.rows.map(r=>r[2]),["0","0","0","0","0","1","1","1"]);
 assert.deepEqual(trials.storage.run([trials.storage.answer].flat()).plot.rows.map(r=>r[3]),["0","1","1","0"]);
 assert.deepEqual(trials.sequential.run([trials.sequential.answer].flat()).plot.rows.map(r=>r[1]),["00","01","10","11","00"]);
 assert.deepEqual(trials.memory.run([trials.memory.answer].flat()).plot.rows.map(r=>r[3]),["00","00","11","11"]);
 assert.deepEqual(trials.memory.run([trials.memory.answer].flat()).plot.rows.map(r=>r[4]),["00","10","10","10"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-a-clock-to-keep-bits';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='clock-state-and-work')?.available.includes(id)??false;
 assert.equal(visible(["workshop-more-hands-more-panels"]),false);
 assert.equal(visible(["workshop-signals-and-marks"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopAClockToKeepBitsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
