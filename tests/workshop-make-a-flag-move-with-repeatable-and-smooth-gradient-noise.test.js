import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {flagGradientNoise} from '../src/workshop-make-a-flag-move-with-repeatable-and-smooth-gradient-noise.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=flagGradientNoise;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.sample.run([trials.sample.answer].flat()).plot.rows.map(r=>r[2]),["+0.25 × 1 = +0.25","−0.75 × (−1) = +0.75","t=0.25で0.15625"]);
 assert.deepEqual(trials.combine.run([trials.combine.answer].flat()).plot.rows.map(r=>r[2]),["大","小","計算方法もそろえる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-make-a-flag-move-with-repeatable-and-smooth-gradient-noise';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-simulation')?.available.includes(id)??false;
 assert.equal(visible(["workshop-judge-when-round-cargo-touches-and-predict-its-rebound"]),false);
 assert.equal(visible(["workshop-see-whether-a-point-or-two-edges-really-touch-in-three-dimensions"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(flagGradientNoise).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-make-a-flag-move-with-repeatable-and-smooth-gradient-noise";
 const trials=[[[["sample","run"],"旗の傾き 0.328125"],[["half","sample","run"],"旗の傾き 0.5"],[["edge","sample","run"],"旗の傾き 0"]],[[["reel","run"],"重ねた揺れ なし"],[["detail","reel","run"],"重ねた揺れ あり"],[["repeat","run"],"同じ仕掛けで再演 一致"]]];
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
