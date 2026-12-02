import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {twoBenchJobs} from '../src/workshop-share-four-jobs-between-two-benches.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=twoBenchJobs;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2]);
 assert.deepEqual(trials.assign.run([trials.assign.answer].flat()).plot.rows.map(r=>r[1]),["3","2","4","1"]);
 assert.deepEqual(trials.finish.run([trials.finish.answer].flat()).plot.rows.map(r=>r[1]),["Aを刻み0～3、Dを3～4","Bを刻み0～2、Cを2～6","A、B、C、Dを順に行うと10刻み"]);
 assert.deepEqual(trials.time.run([trials.time.answer].flat()).plot.rows.map(r=>r[1]),["同じ瞬間は一つの仕事、途中で交代できる","独立した仕事を同じ瞬間に実行できる場合がある","全仕事が独立で同時に始められれば4刻み"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-share-four-jobs-between-two-benches';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='split-and-coordinate-work-in-the-workshop')?.available.includes(id)??false;
 assert.equal(visible(["workshop-load-the-cart-before-everyone-has-finished"]),false);
 assert.equal(visible(["workshop-find-which-worker-and-address-to-use"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(twoBenchJobs).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-share-four-jobs-between-two-benches";
 const trials=[[[["right","run"],"刃を研ぐ：残り3"],[["left","run"],"枠を削る：残り2"]],[[["one","run"],"10刻みで全て完了"],[["two","run"],"6刻みで全て完了"]],[[["alternate","run"],"同じ刻みに進めた仕事は1件"],[["parallel","run"],"同じ刻みに進めた仕事は2件"]]];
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
