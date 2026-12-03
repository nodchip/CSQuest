import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopFitThePiecesOfAnOperatingSystemTrials} from '../src/workshop-fit-the-pieces-of-an-operating-system.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopFitThePiecesOfAnOperatingSystemTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.designs.run([trials.designs.answer].flat()).plot.rows.map(r=>r[0]),["一体型","階層型","モジュール型","小さな土台と、外で動く係","道具と必要な管理を一組にする"]);
 assert.deepEqual(trials.trace.run([trials.trace.answer].flat()).plot.rows.map(r=>r[2]),["2","8"]);
 assert.deepEqual(trials.repair.run([trials.repair.answer].flat()).plot.rows.map(r=>r[0]),["同じ管理の土台の中","別の利用者空間","同じ権限のモジュール"]);
 assert.deepEqual(trials.operation.run([trials.operation.answer].flat()).plot.rows.map(r=>r[0]),["装置担当を別の人が作る","記録を読む担当を別々に戻せるようにする","一定の仕事だけをする機器を配る"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-fit-the-pieces-of-an-operating-system';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='inside-the-operating-system')?.available.includes(id)??false;
 assert.equal(visible(["workshop-protect-the-layer-under-the-system"]),false);
 assert.equal(visible(["workshop-work-from-the-command-line"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopFitThePiecesOfAnOperatingSystemTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-fit-the-pieces-of-an-operating-system";
 const trials=[[[["run"],"帳面を探す係の場所 司令室と同じ部屋"],[["layout:layer","run"],"決まった順に次の係へ"],[["layout:module","run"],"役ごとに道具を取り替える"],[["layout:micro","run"],"帳面を探す係の場所 司令室と別の部屋"],[["layout:bundle","run"],"一組を入れ直す"]],[[["advance","advance","advance","advance","advance","run"],"部屋をまたいだ回数 2"],[["separate","advance","advance","advance","advance","advance","advance","advance","advance","run"],"部屋をまたいだ回数 8"]],[[["stop","run"],"隣の仕事 止まった"],[["separate","stop","run"],"隣の仕事 続けられる"],[["restart","run"],"読む係 仕事に戻った"]],[[["run"],"窓口の返事 札を読めた"],[["device:changed","run"],"窓口の返事 頼み方が通じない"],[["device:adapter","run"],"窓口の返事 札を読めた"]]];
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
