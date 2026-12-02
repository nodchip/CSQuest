import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {linkedRecordRepresentations} from '../src/workshop-unhook-a-card-without-breaking-its-neighbors.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=linkedRecordRepresentations;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2]);
 assert.deepEqual(trials.variants.run([trials.variants.answer].flat()).plot.rows.map(r=>r[2]),["最後に次がない","最初の前、最後の次がない","端の間をつなぎ、起点へ戻れる"]);
 assert.deepEqual(trials.remove.run([trials.remove.answer].flat()).plot.rows.map(r=>r[1]),["C","A","列から外れる"]);
 assert.deepEqual(trials.empty.run([trials.empty.answer].flat()).plot.rows.map(r=>r[1]),["札はAが一枚","Sの次も前もS","Sの次がSかどうか"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-unhook-a-card-without-breaking-its-neighbors';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='represent-and-work-with-the-workshops-records')?.available.includes(id)??false;
 assert.equal(visible(["workshop-find-a-record-without-knowing-which-shelf-holds-it"]),false);
 assert.equal(visible(["workshop-read-the-right-value-from-a-row-column-or-string"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(linkedRecordRepresentations).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-unhook-a-card-without-breaking-its-neighbors";
 const trials=[[[["next","next","next","run"],"いまの場所 ひもの端"],[["double","prev","run"],"いまの場所 青"],[["loop","next","run"],"いまの場所 赤"]],[[["tieNext","back","run"],"青の札に戻ってしまう"],[["tiePrev","detach","forward","back","run"],"前へたどった先 赤"]],[[["removeRed","inspect","run"],"目印の次 青"],[["removeBlue","inspect","run"],"目印の次 目印"]]];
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
