import test from 'node:test';
import assert from 'node:assert/strict';
import {blockingChannelStateGraph} from '../src/workshop-find-where-two-blocking-messengers-stop.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=blockingChannelStateGraph;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[2,0,1]);
 assert.deepEqual(trials.stop.run([trials.stop.answer].flat()).plot.rows.map(r=>r[2]),["乙から受ける","甲から受ける"]);
 assert.deepEqual(trials.repair.run([trials.repair.answer].flat()).plot.rows.map(r=>r[2]),["送る→受ける","受ける→送る"]);
 assert.deepEqual(trials.analysis.run([trials.analysis.answer].flat()).plot.rows.map(r=>r[2]),["未完了で次の移動なし","予定した受け渡し後に完了"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-find-where-two-blocking-messengers-stop';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='communicate-between-workshops-and-devices')?.available.includes(id)??false;
 assert.equal(visible(["workshop-make-room-for-the-letters-the-clerk-cannot-read-yet"]),false);
 assert.equal(visible(["workshop-watch-two-delivery-slots-with-one-dispatcher"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(blockingChannelStateGraph).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
