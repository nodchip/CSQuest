import test from 'node:test';
import assert from 'node:assert/strict';
import {countFewerSharedUpdates} from '../src/workshop-count-many-signals-with-fewer-shared-updates.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=countFewerSharedUpdates;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,1,2]);
 assert.deepEqual(trials.updates.run([trials.updates.answer].flat()).plot.rows.map(r=>r[2]),["10,000","10,000"]);
 assert.deepEqual(trials.fresh.run([trials.fresh.answer].flat()).plot.rows.map(r=>r[1]),["1,200","900","0"]);
 assert.deepEqual(trials.repeat.run([trials.repeat.answer].flat()).plot.rows.map(r=>r[2]),["5,000","5,000","5,000"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-count-many-signals-with-fewer-shared-updates';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='split-and-coordinate-work-in-the-workshop')?.available.includes(id)??false;
 assert.equal(visible(["workshop-start-the-right-work-when-a-request-arrives"]),false);
 assert.equal(visible(["workshop-keep-both-ledgers-correct-when-a-room-closes"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(countFewerSharedUpdates).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
