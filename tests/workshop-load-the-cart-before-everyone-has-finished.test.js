import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {cartWorkOrder} from '../src/workshop-load-the-cart-before-everyone-has-finished.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=cartWorkOrder;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,1,2]);
 assert.deepEqual(trials.waiting.run([trials.waiting.answer].flat()).plot.rows.map(r=>r[1]),["なし","なし","荷札を確定","荷を積む、灯りを点検"]);
 assert.deepEqual(trials.release.run([trials.release.answer].flat()).plot.rows.map(r=>r[2]),["積み込み","出発は点検待ち","出発"]);
 assert.deepEqual(trials.failure.run([trials.failure.answer].flat()).plot.rows.map(r=>r[1]),["両方完了","中止","まだ開始していない"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-load-the-cart-before-everyone-has-finished';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='split-and-coordinate-work-in-the-workshop')?.available.includes(id)??false;
 assert.equal(visible(["workshop-count-all-the-power-used-by-the-computing-hall"]),false);
 assert.equal(visible(["workshop-verify-the-machine-in-each-power-mode"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(cartWorkOrder).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-load-the-cart-before-everyone-has-finished";
 const trials=[[[["load","run"],"荷札がまだできていない"],[["tick","load","run"],"灯りの点検中に積み始めた"]],[[["tick","load","tick","depart","run"],"灯りの点検が済むまで出られない"],[["tick","tick","depart","run"],"4刻みで出発した"]],[[["depart","run"],"点検は中止したまま"],[["repair","tick","tick","depart","run"],"荷を積み直すことなく出発した"]]];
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

test('a player can repeat a trial after skipping a comparison',()=>{
 const id='workshop-load-the-cart-before-everyone-has-finished';
 const actions=['tick','load','run','reset','load','run'];
 assert.equal(replayWorkshopExperiment(id,0,actions.slice(0,3)).done,false);
 assert.equal(replayWorkshopExperiment(id,0,actions).done,true);
});
