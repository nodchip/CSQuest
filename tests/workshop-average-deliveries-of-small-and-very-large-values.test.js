import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {producerConsumerExactMean} from '../src/workshop-average-deliveries-of-small-and-very-large-values.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=producerConsumerExactMean;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2]);
 assert.deepEqual(trials.produce.run([trials.produce.answer].flat()).plot.rows.map(r=>r[2]),["三つを順番に渡す","合計を件数で割って6","それまでの合計と件数で結果を確定"]);
 assert.deepEqual(trials.precision.run([trials.precision.answer].flat()).plot.rows.map(r=>r[1]),["2、6、10の平均6","同じ大きな基準値＋2、＋6、＋10の平均は基準値＋6","小さい差も失わず保持する"]);
 assert.deepEqual(trials.metric.run([trials.metric.answer].flat()).plot.rows.map(r=>r[2]),["3.90 ms","11.08 ms","通信と値の複製も含む"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-average-deliveries-of-small-and-very-large-values';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='build-parallel-and-distributed-algorithms')?.available.includes(id)??false;
 assert.equal(visible(["workshop-move-waiting-jobs-to-the-first-free-workbench"]),false);
 assert.equal(visible(["workshop-accept-each-warehouse-order-only-once"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(producerConsumerExactMean).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-average-deliveries-of-small-and-very-large-values";
 const trials=[[[["deliver","receive","average","run"],"三枚そろうまで平均を出さない"],[["deliver","receive","deliver","receive","average","run"],"確定した平均 6"]],[[["ordinary","measure","run"],"基準からの増え方 0"],[["exact","measure","run"],"基準からの増え方 6"]],[[["small","local","measure","run"],"全部で 6刻"],[["split","measure","run"],"全部で 11刻"],[["large","local","measure","run"],"全部で 21刻"],[["split","measure","run"],"全部で 22刻"]]];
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
