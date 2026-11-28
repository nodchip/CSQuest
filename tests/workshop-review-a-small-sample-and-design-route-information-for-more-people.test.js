import test from 'node:test';
import assert from 'node:assert/strict';
import {doorNoticeSamplingAndUniversalDesign} from '../src/workshop-review-a-small-sample-and-design-route-information-for-more-people.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=doorNoticeSamplingAndUniversalDesign;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["西門の階段を上がった所","昼の30分","参加した5人全員が通れる道を選べた"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["明るい文字と線の形で情報を示し、近づきやすい場所で使える","段差の先の地図に色の差だけで表示する","別の札に情報を分け、一部の内容だけ電話で使える"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-review-a-small-sample-and-design-route-information-for-more-people';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-hci-user')?.available.includes(id)??false;
 assert.equal(visible(["workshop-set-a-festival-time-and-format-it-for-each-reader"]),false);
 assert.equal(visible(["workshop-check-what-a-route-symbol-means-to-each-traveler"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(doorNoticeSamplingAndUniversalDesign).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
