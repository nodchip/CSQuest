import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {parallelRaySphereGeometry} from '../src/workshop-trace-four-rays-against-the-glass-sphere.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=parallelRaySphereGeometry;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,1,2]);
 assert.deepEqual(trials.transform.run([trials.transform.answer].flat()).plot.rows.map(r=>r[1]),["0","0.75","1","1.25"]);
 assert.deepEqual(trials.hits.run([trials.hits.answer].flat()).plot.rows.map(r=>r[2]),["2","約2.339","3","なし"]);
 assert.deepEqual(trials.render.run([trials.render.answer].flat()).plot.rows.map(r=>r[1]),["決まった球を読み、各光の答えを個別に書く","ちょうど触れる場合とわずかに外れる場合を検査する","同じ4本を別の装置でも計算する"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-trace-four-rays-against-the-glass-sphere';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='build-parallel-and-distributed-algorithms')?.available.includes(id)??false;
 assert.equal(visible(["workshop-share-the-edge-temperatures-before-the-next-tick"]),false);
 assert.equal(visible(["workshop-split-the-guilds-logic-puzzle-into-two-cases"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(parallelRaySphereGeometry).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-trace-four-rays-against-the-glass-sphere";
 const trials=[[[["world","run"],"光の通る位置 2、2.75、3、3.25"],[["relative","run"],"光の通る位置 0、0.75、1、1.25"]],[[["center","run"],"中央の光 2目盛り"],[["near","edge","run"],"縁の光 3目盛り、一点で触れる"],[["outer","run"],"外側の光 球に届かない"]],[[["scan","run"],"外側の光 球に届かない"],[["slide","scan","run"],"外側の光 3目盛り、一点で触れる"]]];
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
