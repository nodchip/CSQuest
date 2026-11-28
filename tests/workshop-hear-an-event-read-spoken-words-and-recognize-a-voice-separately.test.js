import test from 'node:test';
import assert from 'node:assert/strict';
import {WorkshopAudioTasks} from '../src/workshop-hear-an-event-read-spoken-words-and-recognize-a-voice-separately.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=WorkshopAudioTasks;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,0]);
 assert.deepEqual(trials.tasks.run([trials.tasks.answer].flat()).plot.rows.map(r=>r[2]),["ミナの声","ユリの声","呼び鈴"]);
 assert.deepEqual(trials.signal.run([trials.signal.answer].flat()).plot.rows.map(r=>r[2]),["音が鳴った時点を探す","発話の順序を追う","異なる言葉でも同じ声か比べる"]);
 assert.deepEqual(trials.missing.run([trials.missing.answer].flat()).plot.rows.map(r=>r[2]),["発話の後半と声の主が不明","全文や声の主の根拠は足りない"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-hear-an-event-read-spoken-words-and-recognize-a-voice-separately';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-ai-vision')?.available.includes(id)??false;
 assert.equal(visible(["workshop-track-a-cart-in-two-frames-and-remove-background-motion"]),false);
 assert.equal(visible(["workshop-compare-generated-repairs-with-the-details-that-survived"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(WorkshopAudioTasks).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
