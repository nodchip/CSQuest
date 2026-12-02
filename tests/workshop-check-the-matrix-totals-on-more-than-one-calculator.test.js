import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {linearAlgebraPrecisionParallel} from '../src/workshop-check-the-matrix-totals-on-more-than-one-calculator.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=linearAlgebraPrecisionParallel;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2]);
 assert.deepEqual(trials.matrix.run([trials.matrix.answer].flat()).plot.rows.map(r=>r[2]),["19","22","43","50"]);
 assert.deepEqual(trials.fp.run([trials.fp.answer].flat()).plot.rows.map(r=>r[1]),["1","2","0"]);
 assert.deepEqual(trials.plan.run([trials.plan.answer].flat()).plot.rows.map(r=>r[1]),["想定の誤差や高い精度の検算","データを読み書きする量と装置へ届ける費用","大量の計算か、誤差が許されないか"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-check-the-matrix-totals-on-more-than-one-calculator';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='build-parallel-and-distributed-algorithms')?.available.includes(id)??false;
 assert.equal(visible(["workshop-finish-the-running-total-one-round-at-a-time"]),false);
 assert.equal(visible(["workshop-choose-where-to-run-each-kind-of-guild-work"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(linearAlgebraPrecisionParallel).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-check-the-matrix-totals-on-more-than-one-calculator";
 const trials=[[[["row1","col1","fill","run"],"左上 19"],[["col2","fill","row2","fill","col1","fill","run"],"右下 50"]],[[["large","one","minus","other","sum","run"],"足した結果 1"],[["reset","large","minus","one","other","sum","run"],"足した結果 2"],[["reset","one","large","other","minus","sum","run"],"足した結果 0"]],[[["small","far","measure","run"],"全部で 6刻"],[["small","near","measure","run"],"全部で 4刻"],[["big","far","measure","run"],"検算との差 0"]]];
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
