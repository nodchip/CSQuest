import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {communicateWithSponsorCustomerAndUsers} from '../src/workshop-choose-how-to-communicate-with-a-sponsor-a-customer-and-users.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=communicateWithSponsorCustomerAndUsers;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["短い進捗、費用の仮定、困ったときの連絡先","利用場面と試験した結果、判断が要る選択肢","使う状況を聞き、試作品で作業を試す"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["変更は夕方にまとめたい","閉鎖はその時点で知らせてほしい","緊急の手順と通常の更新を分ける承認が必要"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-choose-how-to-communicate-with-a-sponsor-a-customer-and-users';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-se-teamwork')?.available.includes(id)??false;
 assert.equal(visible(["workshop-run-a-planning-meeting-and-revise-a-dependent-work-schedule"]),false);
 assert.equal(visible(["workshop-remove-barriers-so-more-guild-members-can-review-a-change"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(communicateWithSponsorCustomerAndUsers).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-choose-how-to-communicate-with-a-sponsor-a-customer-and-users";
 const trials=[[[["run"],"引き継ぐ日を相談できた"],[["person:guild","note:guild","run"],"受け取りの条件を確かめられた"],[["person:traveler","run"],"この人の問いに答えられない"],[["note:traveler","run"],"東門を見つけた"]],[[["run"],"閉まった西門まで行ってしまった"],[["plan:split","run"],"東門へ向かえた"],[["event:ordinary","run"],"通れる道は変わらない"]]];
 for(const [stage,comparisons] of trials.entries()){
  const actions=[];
  assert.equal(replayWorkshopExperiment(id,stage,actions).done,false);
  for(const [i,[trial,expected]] of comparisons.entries()){
   actions.push(...trial);
   const view=replayWorkshopExperiment(id,stage,actions);
   assert.ok(view.observations.at(-1).includes(expected),view.observations.at(-1));
   assert.equal(view.done,i===comparisons.length-1);
  }
 }
});
