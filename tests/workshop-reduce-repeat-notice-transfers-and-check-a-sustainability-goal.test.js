import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {measureSustainableNoticeDelivery} from '../src/workshop-reduce-repeat-notice-transfers-and-check-a-sustainability-goal.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=measureSustainableNoticeDelivery;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["200 kBを1000回","差のない900回は2 kB、他の100回は200 kB","更新済みの内容を受け取れたか、接続が切れたときに何を表示するか"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["転送、受付稼働、端末側のデータ使用の前後比較","通信や端末に制約のある地域の到達と失敗","転送量だけで総消費電力や温室効果ガスを確定できない"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-reduce-repeat-notice-transfers-and-check-a-sustainability-goal';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-spd-sep-web')?.available.includes(id)??false;
 assert.equal(visible(["workshop-separate-emergency-notices-from-routine-work-on-pocket-devices"]),false);
 assert.equal(visible(["workshop-evaluate-mobile-appointment-reminders-with-a-human-help-route"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(measureSustainableNoticeDelivery).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-reduce-repeat-notice-transfers-and-check-a-sustainability-goal";
 const trials=[[[["method:full","change:100","run"],"運んだ量の合計 200,000目盛り"],[["method:version","run"],"運んだ量の合計 21,800目盛り"],[["change:500","run"],"運んだ量の合計 101,000目盛り"]],[[["method:cached","path:narrow","run"],"新しい版は調べていない"],[["method:version","run"],"新しい絵札を運ぶ時間 4拍"],[["path:offline","run"],"今朝の版は確認できない"]]];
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
