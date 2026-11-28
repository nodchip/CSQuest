import test from 'node:test';
import assert from 'node:assert/strict';
import {deliveryRecordLifetimeOwners} from '../src/workshop-assign-owners-and-protect-a-delivery-record-through-retirement.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=deliveryRecordLifetimeOwners;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["配達人、受け取る旅人、工房","担当者、配送先の世帯、組合","組合、別の配達担当、記録に含まれる人"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["管理者には原則を守り、守っていると示せる説明責任がある","目的に必要な範囲、アクセス、保存などを考える","法的な管理者かは名前だけでは決まらない"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-assign-owners-and-protect-a-delivery-record-through-retirement';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-hci-accountability')?.available.includes(id)??false;
 assert.equal(visible(["workshop-keep-a-library-token-useful-without-publishing-reader-records"]),false);
 assert.equal(visible(["workshop-audit-a-route-ranking-model-with-two-groups-of-travelers"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(deliveryRecordLifetimeOwners).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
