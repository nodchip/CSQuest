import test from 'node:test';
import assert from 'node:assert/strict';
import {ferryAlertAuthenticity} from '../src/workshop-verify-an-urgent-ferry-message-through-a-known-independent-channel.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=ferryAlertAuthenticity;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["見かけから出所は確定しない","知らせと同じ出所に依存","伝言とは別に内容を確認できる"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["個人に影響する開示。相手を確認する必要がある","時刻と内容の要点で確認を頼める","誤った内容を広げたり、受け手の情報が含まれたりする"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-verify-an-urgent-ferry-message-through-a-known-independent-channel';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-sec-society')?.available.includes(id)??false;
 assert.equal(visible(["workshop-design-a-harbor-timetable-service-with-security-built-in"]),false);
 assert.equal(visible(["workshop-read-a-useful-path-counter-without-collecting-travel-histories"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(ferryAlertAuthenticity).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
