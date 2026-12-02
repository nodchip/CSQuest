import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {twistedSleeveBlends} from '../src/workshop-keep-a-sleeve-round-while-two-joints-twist.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=twistedSleeveBlends;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.linearSkin.run([trials.linearSkin.answer].flat()).plot.rows.map(r=>r[2]),["（0.5, +0.866）","（0.5, −0.866）","元の点（1,0）"]);
 assert.deepEqual(trials.dualQuat.run([trials.dualQuat.answer].flat()).plot.rows.map(r=>r[2]),["cos 30°","−sin 30°","なし"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-keep-a-sleeve-round-while-two-joints-twist';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-animation')?.available.includes(id)??false;
 assert.equal(visible(["workshop-position-a-lantern-arm-by-solving-its-two-hinge-angles"]),false);
 assert.equal(visible(["workshop-build-bind-and-export-a-small-leaf-spirit-rig"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(twistedSleeveBlends).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-keep-a-sleeve-round-while-two-joints-twist";
 const trials=[[[["apply","run"],"中心からの距離 0.5"],[["left","apply","run"],"中心からの距離 1"],[["half","gentle","apply","run"],"中心からの距離 0.866"]],[[["apply","run"],"中心からの距離 0.5"],[["turn","apply","run"],"中心からの距離 1"],[["left","apply","run"],"縫い目の向き 60°"]]];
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
