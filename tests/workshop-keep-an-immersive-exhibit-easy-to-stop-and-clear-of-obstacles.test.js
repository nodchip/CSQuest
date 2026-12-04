import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {immersiveComfortAndBoundary} from '../src/workshop-keep-an-immersive-exhibit-easy-to-stop-and-clear-of-obstacles.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=immersiveComfortAndBoundary;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.timing.run([trials.timing.answer].flat()).plot.rows.map(r=>r[2]),["実際には頭が回っている","体は止まっている","人と内容によって感じ方が違う"]);
 assert.deepEqual(trials.room.run([trials.room.answer].flat()).plot.rows.map(r=>r[2]),["見学の範囲を確かめ、障害物を片づける","境界と停止の合図、すぐに外して戻れる操作","座った体験や静止した表示を選べる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-keep-an-immersive-exhibit-easy-to-stop-and-clear-of-obstacles';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-immersion')?.available.includes(id)??false;
 assert.equal(visible(["workshop-write-display-requirements-for-a-healers-synthetic-training-room"]),false);
 assert.equal(visible(["workshop-check-whether-each-visitor-can-complete-the-same-exhibit-task"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(immersiveComfortAndBoundary).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-keep-an-immersive-exhibit-easy-to-stop-and-clear-of-obstacles";
 const trials=[[[["turn","run"],"表示が追いつくまで 3拍"],[["steady","turn","run"],"表示が追いつくまで 1拍"],[["still","pause","run"],"景色の進み方 止まったまま"]],[[["start","run"],"見物 足元を確かめてから始める"],[["clear","start","run"],"見物 景色が動いている"],[["intrude","run"],"見物 範囲に物が入り、止まった"],[["seat","start","stop","run"],"見物 見物人が止めた"]]];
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
