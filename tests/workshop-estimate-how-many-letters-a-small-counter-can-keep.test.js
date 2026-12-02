import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {finiteQueuePrediction} from '../src/workshop-estimate-how-many-letters-a-small-counter-can-keep.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=finiteQueuePrediction;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,2,0]);
 assert.deepEqual(trials.rates.run([trials.rates.answer].flat()).plot.rows.map(r=>r[3]),["4/7","2/7","1/7"]);
 assert.deepEqual(trials.time.run([trials.time.answer].flat()).plot.rows.map(r=>r[3]),["1/2刻み","1/3刻み"]);
 assert.deepEqual(trials.balanced.run([trials.balanced.answer].flat()).plot.rows.map(r=>r[1]),["この模型では定常の平均を求められない","定常では0、1、2通がそれぞれ1/3、満員時は受付拒否"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-estimate-how-many-letters-a-small-counter-can-keep';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='communicate-between-workshops-and-devices')?.available.includes(id)??false;
 assert.equal(visible(["workshop-watch-two-delivery-slots-with-one-dispatcher"]),false);
 assert.equal(visible(["workshop-find-where-two-blocking-messengers-stop"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(finiteQueuePrediction).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-estimate-how-many-letters-a-small-counter-can-keep";
 const trials=[[[["two","slow","measure","run"],"受け付けは1.714通"],[["fast","measure","run"],"受け付けは2.667通"]],[[["two","measure","run"],"平均で0.333刻み"],[["unlimited","measure","run"],"平均で0.500刻み"]],[[["two","fast","measure","run"],"0.333、0.333、0.333"],[["unlimited","measure","run"],"長く続けた時の平均は求められない"]]];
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
