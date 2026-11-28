import test from 'node:test';
import assert from 'node:assert/strict';
import {supplyLotteryUtilityCases} from '../src/workshop-ask-what-five-guaranteed-crates-are-worth.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=supplyLotteryUtilityCases;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2,1]);
 assert.deepEqual(trials.lottery.run([trials.lottery.answer].flat()).plot.rows.map(r=>r[2]),[5,5]);
 assert.deepEqual(trials.utility.run([trials.utility.answer].flat()).plot.rows.map(r=>r[2]),["約2.24","約1.58","どちらも5"]);
 assert.deepEqual(trials.explain.run([trials.explain.answer].flat()).plot.rows.map(r=>r[1]),["大きい舟の成功率は何を根拠にしたか","5箱は確実に運びたいのか、多く運ぶ機会を望むのか","全効用を2倍して3を足しても、二つの期待効用の順序は変わらない"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-ask-what-five-guaranteed-crates-are-worth';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='reason-about-uncertainty-over-time-and-between-people')?.available.includes(id)??false;
 assert.equal(visible(["workshop-share-one-mountain-weather-record-between-the-travelers"]),false);
 assert.equal(visible(["workshop-read-the-second-bell-to-reconsider-the-first-days-fog"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(supplyLotteryUtilityCases).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
