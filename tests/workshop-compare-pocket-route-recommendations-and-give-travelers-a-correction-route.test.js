import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {compareMobileAiFairness} from '../src/workshop-compare-pocket-route-recommendations-and-give-travelers-a-correction-route.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=compareMobileAiFairness;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["5／100件","6／20件","地図の更新日、道の通行条件と試験の対象"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["いま確認できない理由と地図の更新時点","確認済みの道を手で探せる","誤りを係へ送り、確認した変更を案内へ戻す"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-compare-pocket-route-recommendations-and-give-travelers-a-correction-route';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-spd-sep-mobile')?.available.includes(id)??false;
 assert.equal(visible(["workshop-protect-a-mobile-ferry-booking-with-server-side-authorization"]),false);
 assert.equal(visible(["workshop-balance-pocket-messages-with-rest-and-an-offline-notice-route"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(compareMobileAiFairness).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-compare-pocket-route-recommendations-and-give-travelers-a-correction-route";
 const trials=[[[["counts","run"],"坂の道 6件／20件"],[["rates","run"],"平地 5％（5/100件）、坂の道 30％（6/20件）"],[["dates","run"],"坂の道 地図を確かめた日：三日前"]],[[["recommend","run"],"近道の勧めを保留した"],[["manual","run"],"確認済みの川沿いの道を選んだ"],[["report","inspect","revise","recommend","run"],"坂の入口は通行止め。川沿いの道を案内した"]]];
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
