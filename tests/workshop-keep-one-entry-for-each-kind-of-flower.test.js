import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {setOperationsAndRepresentations} from '../src/workshop-keep-one-entry-for-each-kind-of-flower.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=setOperationsAndRepresentations;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2]);
 assert.deepEqual(trials.unique.run([trials.unique.answer].flat()).plot.rows.map(r=>r[2]),["A、C、E","B、C、E"]);
 assert.deepEqual(trials.operations.run([trials.operations.answer].flat()).plot.rows.map(r=>r[1]),["A、B、C、E","C、E","A"]);
 assert.deepEqual(trials.layout.run([trials.layout.answer].flat()).plot.rows.map(r=>r[1]),["有限で位置を決められる場合、小さく表せる","すべての候補分の位置はまとめて作らない"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-keep-one-entry-for-each-kind-of-flower';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='represent-and-work-with-the-workshops-records')?.available.includes(id)??false;
 assert.equal(visible(["workshop-choose-the-branch-and-replace-a-tree-root"]),false);
 assert.equal(visible(["workshop-choose-what-a-balanced-tree-must-keep-true"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(setOperationsAndRepresentations).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-keep-one-entry-for-each-kind-of-flower";
 const trials=[[[["violet","run"],"異なる種類 1種類"],[["violet","rose","run"],"見つけた花 3本"]],[[["common","run"],"調べた花 すみれ、ききょう"],[["only","run"],"調べた花 ばら"],[["all","run"],"調べた花 ばら、ひなぎく、すみれ、ききょう"]],[[["small","marks","run"],"印を置く場所 5か所"],[["wide","marks","run"],"印を置く場所 100か所"],[["names","run"],"書いた札 3枚"]]];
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
