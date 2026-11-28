import test from 'node:test';
import assert from 'node:assert/strict';
import {harborCloudScaleAndCost} from '../src/workshop-estimate-hosting-capacity-bottlenecks-and-cost-for-a-ferry-rush.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=harborCloudScaleAndCost;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["一分100件。３つで300件","一分240件まで","２分経って受付が増える。公開の案内は別の配信にできる"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["１台×２時間×２枚","２台×0.5時間×２枚","保存２枚、配信３枚"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-estimate-hosting-capacity-bottlenecks-and-cost-for-a-ferry-rush';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-spd-web')?.available.includes(id)??false;
 assert.equal(visible(["workshop-keep-public-schedules-separate-from-private-web-booking-records"]),false);
 assert.equal(visible(["workshop-turn-online-and-offline-traveler-needs-into-testable-web-requirements"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(harborCloudScaleAndCost).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
