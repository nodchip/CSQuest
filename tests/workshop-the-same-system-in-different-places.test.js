import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopTheSameSystemInDifferentPlacesTrials} from '../src/workshop-the-same-system-in-different-places.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopTheSameSystemInDifferentPlacesTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,2,0,1]);
 assert.deepEqual(trials.specialized.run([trials.specialized.answer].flat()).plot.rows.map(r=>r[0]),["庭の組込み制御","ファイルを届ける受付","Webの受付","音声や映像"]);
 assert.deepEqual(trials.startup.run([trials.startup.answer].flat()).plot.rows.map(r=>r[2]),["起動","停止","停止","停止"]);
 assert.deepEqual(trials.efficiency.run([trials.efficiency.answer].flat()).plot.rows.map(r=>r[1]),["0","3"]);
 assert.deepEqual(trials.efficiency.run([trials.efficiency.answer].flat()).plot.rows.map(r=>r[2]),["4","4"]);
 assert.deepEqual(trials.devices.run([trials.devices.answer].flat()).plot.rows.map(r=>r[2]),["点灯","装置の担当がない","点灯"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-the-same-system-in-different-places';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='tools-under-one-operating-system')?.available.includes(id)??false;
 assert.equal(visible(["workshop-read-the-incident-before-naming-it"]),false);
 assert.equal(visible(["workshop-an-operating-system-between-tools"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopTheSameSystemInDifferentPlacesTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-the-same-system-in-different-places";
 const trials=[[[["run"],"水が出た刻 3刻"],[["support:timer","run"],"水が出た刻 2刻"],[["place:music","support:stock","run"],"歌 途切れなかった"],[["support:none","run"],"歌 途中で途切れた"]],[[["advance","advance","advance","run"],"仕掛け 動き始めた"],[["old","advance","advance","advance","run"],"仕掛け 止めた"]],[[["poll","poll","poll","service","run"],"別の仕事を進めた刻 0"],[["bell","work","work","work","service","run"],"別の仕事を進めた刻 3"]],[[["run"],"水晶 点灯"],[["stone:B","run"],"水晶 点かない"],[["worker:ready","run"],"乙の印に変えた"]]];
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
