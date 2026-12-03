import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {lanternArmKinematics} from '../src/workshop-position-a-lantern-arm-by-solving-its-two-hinge-angles.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=lanternArmKinematics;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,0]);
 assert.deepEqual(trials.forward.run([trials.forward.answer].flat()).plot.rows.map(r=>r[2]),["右向きの水平から反時計回り","最初の棒から相対角度","縦は上向きを正"]);
 assert.deepEqual(trials.inverse.run([trials.inverse.answer].flat()).plot.rows.map(r=>r[2]),["（1,1）、右向き","（1,1）、上向き","（1,1）、右向き"]);
 assert.deepEqual(trials.reach.run([trials.reach.answer].flat()).plot.rows.map(r=>r[2]),["1と1","1と1"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-position-a-lantern-arm-by-solving-its-two-hinge-angles';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-animation')?.available.includes(id)??false;
 assert.equal(visible(["workshop-choose-a-rotation-for-a-lantern-between-two-key-poses"]),false);
 assert.equal(visible(["workshop-place-in-between-frames-along-a-smooth-motion-curve"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(lanternArmKinematics).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-position-a-lantern-arm-by-solving-its-two-hinge-angles";
 const trials=[[[["run"],"先端の位置 2、0"],[["bend:90","run"],"ランタンの向く方向 上へ"],[["base:90","bend:-90","run"],"ランタンの向く方向 右へ"]],[[["run"],"目印とのまっすぐな距離 1.41"],[["shelf:edge","run"],"腕で届くか 届く範囲"],[["shelf:far","run"],"腕で届くか 届かない"]],[[["run"],"上を向いてしまう"],[["pose:higher","run"],"右向きの指定に合うか 合う"]]];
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
