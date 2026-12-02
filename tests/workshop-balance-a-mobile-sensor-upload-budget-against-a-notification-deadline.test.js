import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {mobilePowerAndPerformance} from '../src/workshop-balance-a-mobile-sensor-upload-budget-against-a-notification-deadline.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=mobilePowerAndPerformance;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["10回の開始と10件の送信","１回の開始と10件の送信","まとめると、最初の記録を送るまで待つ"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["少し待てる。再送や保存も考える","0.25秒の制約。端末で気づいて表示するまでの時間を測る","画面、回線、センサーの消費も測り、使用場面を分ける"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-balance-a-mobile-sensor-upload-budget-against-a-notification-deadline';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-spd-mobile')?.available.includes(id)??false;
 assert.equal(visible(["workshop-separate-screen-state-and-persistent-repository-data-in-a-mobile-notice"]),false);
 assert.equal(visible(["workshop-adapt-a-mobile-schedule-to-window-width-text-size-and-changing-device-use"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(mobilePowerAndPerformance).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-balance-a-mobile-sensor-upload-budget-against-a-notification-deadline";
 const trials=[[[["try","run"],"使った力 31目盛り"],[["together","try","run"],"使った力 4目盛り"],[["half","try","run"],"使った力 7目盛り"]],[[["send","run"],"知らせが出るまで 0.97秒"],[["split","send","run"],"知らせが出るまで 0.12秒"],[["late","send","run"],"四分の一秒の約束 間に合った"]]];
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
