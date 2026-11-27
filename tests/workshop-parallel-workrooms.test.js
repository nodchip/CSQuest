import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopParallelWorkroomsTrials} from '../src/workshop-parallel-workrooms.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopParallelWorkroomsTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,2,0,1]);
 assert.deepEqual(trials.round.run([trials.round.answer].flat()).plot.rows.map(r=>r[2]),["30","174","204"]);
 assert.deepEqual(trials.networks.run([trials.networks.answer].flat()).plot.rows.map(r=>r[1]),["7段階","3段階"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-parallel-workrooms';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='advanced-constructs')?.available.includes(id)??false;
 assert.equal(visible(["workshop-checked-stock-rules"]),false);
 assert.equal(visible(["workshop-task-languages"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopParallelWorkroomsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
