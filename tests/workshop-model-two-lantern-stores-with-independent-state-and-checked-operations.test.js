import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {independentStoreObjectDesign} from '../src/workshop-model-two-lantern-stores-with-independent-state-and-checked-operations.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=independentStoreObjectDesign;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["残りを見る、在庫の分だけ借りる","同じ種類の操作を受け付ける","対象に借りることを頼み、結果を表示"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["成功、港だけが1から0","拒否し、広場は0のまま","指定した倉庫の答えと現在の数が分かる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-model-two-lantern-stores-with-independent-state-and-checked-operations';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-se-design')?.available.includes(id)??false;
 assert.equal(visible(["workshop-decompose-a-ferry-request-from-the-top-into-tested-layers"]),false);
 assert.equal(visible(["workshop-compare-contiguous-row-and-column-layouts-for-real-typed-arrays"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(independentStoreObjectDesign).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-model-two-lantern-stores-with-independent-state-and-checked-operations";
 const trials=[[[["run"],"残りがないので断った"],[["door:port","run"],"貸し出した"],[["model:shared","door:square","run"],"そこにない灯りを貸したと記録"]],[[["run"],"広場の残り -1"],[["how:check","run"],"広場の残り 0"],[["where:port","round:twice","run"],"貸し出したと書いた数 1"],[["how:direct","run"],"港の残り -1"]]];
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
