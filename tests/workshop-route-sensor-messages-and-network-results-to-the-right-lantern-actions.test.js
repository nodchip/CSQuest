import test from 'node:test';
import assert from 'node:assert/strict';
import {lanternEventDispatch} from '../src/workshop-route-sensor-messages-and-network-results-to-the-right-lantern-actions.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=lanternEventDispatch;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.sensor.run([trials.sensor.answer].flat()).plot.rows.map(r=>r[2]),["40未満で点ける","40以上60以下は今の状態を保つ","60より大きいと消す"]);
 assert.deepEqual(trials.queue.run([trials.queue.answer].flat()).plot.rows.map(r=>r[2]),["番号と、受け付ける種類","処理結果も応答のデータも確かめる","失敗として案内し、やり直しを選べる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-route-sensor-messages-and-network-results-to-the-right-lantern-actions';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-interaction')?.available.includes(id)??false;
 assert.equal(visible(["workshop-turn-a-map-card-with-a-touch-gesture-without-blocking-page-scroll"]),false);
 assert.equal(visible(["workshop-confirm-a-voice-event-when-two-lantern-names-sound-alike"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(lanternEventDispatch).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
