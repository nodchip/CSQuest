import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {compareRowAndColumnStorageLayouts} from '../src/workshop-compare-contiguous-row-and-column-layouts-for-real-typed-arrays.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=compareRowAndColumnStorageLayouts;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["8、9、10、11","0、4、8","両方で同じ仮の区画"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["読む値が連続するか","一件に属する値が近いか","読みやすさと更新、作り直す費用を比較"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-compare-contiguous-row-and-column-layouts-for-real-typed-arrays';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-se-design')?.available.includes(id)??false;
 assert.equal(visible(["workshop-trace-dependencies-and-keep-related-reservation-work-together"]),false);
 assert.equal(visible(["workshop-decompose-a-ferry-request-from-the-top-into-tested-layers"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(compareRowAndColumnStorageLayouts).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-compare-contiguous-row-and-column-layouts-for-real-typed-arrays";
 const trials=[[[["run"],"読む区画の個数 3"],[["method:category","run"],"読む区画の個数 1"],[["task:visitor","run"],"読む区画の個数 3"],[["method:record","run"],"読む区画の個数 1"]],[[["run"],"一日で開く区画の延べ数 7"],[["method:category","run"],"一日で開く区画の延べ数 13"],[["day:all","run"],"一日で開く区画の延べ数 7"],[["method:record","run"],"一日で開く区画の延べ数 13"]]];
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
