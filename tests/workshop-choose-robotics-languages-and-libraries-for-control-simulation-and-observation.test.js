import test from 'node:test';
import assert from 'node:assert/strict';
import {robotLanguageLibraryFit} from '../src/workshop-choose-robotics-languages-and-libraries-for-control-simulation-and-observation.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=robotLanguageLibraryFit;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["装置のライブラリと期限、メモリ、OSのスケジュールを確認","同じ入力で模型や解析・計画を繰り返し、結果を確かめる","観測と指示の形式、時点、遅れや更新の範囲を合わせる"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["与えた図での道順と結果は同じか","実際の単位、座標、観測の欠け、命令が遅れた時の状態","異常を検出して安全に進行を止める条件"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-choose-robotics-languages-and-libraries-for-control-simulation-and-observation';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-spd-robot')?.available.includes(id)??false;
 assert.equal(visible(["workshop-choose-a-robot-platform-by-its-tools-and-where-it-must-move"]),false);
 assert.equal(visible(["workshop-connect-sensor-controller-and-indicator-for-a-small-cart-application"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(robotLanguageLibraryFit).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('the player uses the simulated results before continuing',()=>{
 const id="workshop-choose-robotics-languages-and-libraries-for-control-simulation-and-observation";
 const trials=[[[["tool:device","load:idle","run"],"車輪に知らせが届いた"],[["load:busy","run"],"知らせが間に合わない"],[["tool:desk","load:idle","run"],"札が箱に収まらない"]],[[["source:desk","run"],"棚までの指示が出た"],[["source:ready","bridge:raw","run"],"棚を越す指示が出た"],[["bridge:convert","run"],"進めると判断した距離 4目盛り"],[["source:late","run"],"その場で止まって知らせを待つ"],[["source:missing","run"],"受け取った距離 知らせなし"]]];
 for(const [stage,comparisons] of trials.entries()){
  const actions=[];
  assert.equal(replayWorkshopExperiment(id,stage,actions).done,false);
  for(const [i,[trial,expected]] of comparisons.entries()){
   actions.push(...trial);
   const view=replayWorkshopExperiment(id,stage,actions);
   assert.ok(view.observations.at(-1).includes(expected));
   assert.equal(view.done,i===comparisons.length-1);
  }
 }
});
