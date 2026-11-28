import test from 'node:test';
import assert from 'node:assert/strict';
import {reviewOwnedLoopbackTraffic} from '../src/workshop-record-the-length-and-order-of-owned-loopback-ferry-messages.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=reviewOwnedLoopbackTraffic;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["同じ計算機の中の許可した接続だけ","今回の観測の対象でない","時点、種類、受けた大きさ。私的な情報は入れない"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[2]),["18バイト","11バイト","13バイト"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-record-the-length-and-order-of-owned-loopback-ferry-messages';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-sec-forensics')?.available.includes(id)??false;
 assert.equal(visible(["workshop-reconstruct-a-harbor-timeline-from-records-in-several-time-zones"]),false);
 assert.equal(visible(["workshop-recover-a-permitted-note-from-a-verified-training-disk-image"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(reviewOwnedLoopbackTraffic).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
