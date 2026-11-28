import test from 'node:test';
import assert from 'node:assert/strict';
import {twoColorMixedStrategyCases} from '../src/workshop-choose-a-mixed-strategy-at-the-two-color-table.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=twoColorMixedStrategyCases;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,0]);
 assert.deepEqual(trials.payoffs.run([trials.payoffs.answer].flat()).plot.rows.map(r=>r[3]),[-1,1,1,-1]);
 assert.deepEqual(trials.mixed.run([trials.mixed.answer].flat()).plot.rows.map(r=>r[2]),["−1/2",0,"1/2"]);
 assert.deepEqual(trials.interactive.run([trials.interactive.answer].flat()).plot.rows.map(r=>r[1]),["環境に起きる確率を仮定し、行動の期待値を求める","相手も自分の値を高くする戦略を選ぶ","相手の戦略をそのままにしたとき、片方だけ戦略を変えても期待値を改善できない"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-choose-a-mixed-strategy-at-the-two-color-table';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='reason-about-uncertainty-over-time-and-between-people')?.available.includes(id)??false;
 assert.equal(visible(["workshop-read-the-second-bell-to-reconsider-the-first-days-fog"]),false);
 assert.equal(visible(["workshop-ask-what-five-guaranteed-crates-are-worth"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(twoColorMixedStrategyCases).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
