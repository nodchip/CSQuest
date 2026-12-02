import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {evaluateFairWebOffers} from '../src/workshop-separate-paid-offers-from-route-controls-and-make-rewards-optional.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=evaluateFairWebOffers;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["地図のボタンは行き先を明示","広告であることと費用や申込みを分けて示す","何を使うか、断っても案内を使えるかを点検"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["選んだ人が遊べる。見送っても便は調べられる","途中の状態を保ち、通知と再開は本人が選べる","続けた時間だけでなく、止めやすさと案内の使いやすさを調べる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-separate-paid-offers-from-route-controls-and-make-rewards-optional';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-spd-sep-web')?.available.includes(id)??false;
 assert.equal(visible(["workshop-reduce-repeat-notice-transfers-and-check-a-sustainability-goal"]),false);
 assert.equal(visible(["workshop-respond-privately-to-a-harassment-report-and-improve-community-practices"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(evaluateFairWebOffers).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-separate-paid-offers-from-route-controls-and-make-rewards-optional";
 const trials=[[[["shared","route","run"],"店の案内が開いた"],[["separate","offer","decline","route","run"],"店への申し込みなしで港への道を読めた"]],[[["timetable","run"],"星集めをしなくても読める"],[["start","collect","subscribe","pause","mute","timetable","run"],"星集めの知らせ 受け取らない"],[["resume","run"],"拾った星を残したまま再開した"]]];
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
