import test from 'node:test';
import assert from 'node:assert/strict';
import {committedWarehouseTransfer} from '../src/workshop-keep-both-ledgers-correct-when-a-room-closes.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=committedWarehouseTransfer;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2]);
 assert.deepEqual(trials.during.run([trials.during.answer].flat()).plot.rows.map(r=>r[3]),["16","13","16"]);
 assert.deepEqual(trials.crash.run([trials.crash.answer].flat()).plot.rows.map(r=>r[2]),["7","10"]);
 assert.deepEqual(trials.claim.run([trials.claim.answer].flat()).plot.rows.map(r=>r[1]),["他の活動と同時に更新しない","二つの更新を一緒に確定する","記録が残るか、どこから回復できるか"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-keep-both-ledgers-correct-when-a-room-closes';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='split-and-coordinate-work-in-the-workshop')?.available.includes(id)??false;
 assert.equal(visible(["workshop-prepare-the-benches-before-calling-more-workers"]),false);
 assert.equal(visible(["workshop-start-the-right-work-when-a-request-arrives"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(committedWarehouseTransfer).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
