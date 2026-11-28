import test from 'node:test';
import assert from 'node:assert/strict';
import {embeddedResourceManagement} from '../src/workshop-reserve-real-time-resources-and-limit-blocking-from-a-shared-record.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=embeddedResourceManagement;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["使う周期と、長くなった時の上限を考える","必要な容量を前もって決め、収まらない場合の動作を決める","書き換えの時間を短くし、他の仕事はその間の待ちを調べる"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["記録が空くまで進めない","記録を持つが、別の仕事に先を譲る","書く時間を短くし、適切な方式で一時的に優先を上げられる場合がある"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-reserve-real-time-resources-and-limit-blocking-from-a-shared-record';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-spd-embedded')?.available.includes(id)??false;
 assert.equal(visible(["workshop-design-a-real-time-lantern-response-from-an-end-to-end-latency-budget"]),false);
 assert.equal(visible(["workshop-schedule-two-periodic-jobs-and-interpret-deadline-misses-and-jitter"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(embeddedResourceManagement).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
