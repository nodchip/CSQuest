import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {bindBudArmature} from '../src/workshop-build-bind-and-export-a-small-leaf-spirit-rig.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=bindBudArmature;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0,2]);
 assert.deepEqual(trials.rig.run([trials.rig.answer].flat()).plot.rows.map(r=>r[2]),["静止時の形を作る","胴の姿勢が葉の土台にも伝わる","どの骨が面の位置に影響するか決める"]);
 assert.deepEqual(trials.captureWeights.run([trials.captureWeights.answer].flat()).plot.rows.map(r=>r[2]),["重みの候補は0〜1","二つの重みを足すと1","一致する組を選ぶ"]);
 assert.deepEqual(trials.roundTrip.run([trials.roundTrip.answer].flat()).plot.rows.map(r=>r[2]),["静止姿勢とキーを用意","座標だけでなく重みもある","根元は最初から最後まで横に約2.13移動"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-build-bind-and-export-a-small-leaf-spirit-rig';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-animation')?.available.includes(id)??false;
 assert.equal(visible(["workshop-place-in-between-frames-along-a-smooth-motion-curve"]),false);
 assert.equal(visible(["workshop-position-a-lantern-arm-by-solving-its-two-hinge-angles"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(bindBudArmature).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-build-bind-and-export-a-small-leaf-spirit-rig";
 const trials=[[[["run"],"葉の位置 1"],[["body:move","run"],"葉の位置 1"],[["chain:body","run"],"葉の位置 3"]],[[["run"],"境目の印の横位置 3"],[["weight:leaf","run"],"境目の印の横位置 1"],[["weight:mostly","run"],"境目の印の横位置 1.5"],[["weight:half","run"],"見本の位置と合うか 合う"]],[[["run"],"読み直した骨 0"],[["copy:bones","run"],"読み直した骨 2"],[["copy:all","run"],"一枚目から最後までの胴の移動 2.13"]]];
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
