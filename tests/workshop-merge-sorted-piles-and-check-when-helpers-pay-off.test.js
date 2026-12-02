import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {parallelMergeAndLookup} from '../src/workshop-merge-sorted-piles-and-check-when-helpers-pay-off.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=parallelMergeAndLookup;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2]);
 assert.deepEqual(trials.merge.run([trials.merge.answer].flat()).plot.rows.map(r=>r[2]),["左の元の順を保つ","右の元の順を保つ","同じ番号は左が先"]);
 assert.deepEqual(trials.benchmark.run([trials.benchmark.answer].flat()).plot.rows.map(r=>r[2]),["3.15～5.51 ms","23.18～32.01 ms"]);
 assert.deepEqual(trials.search.run([trials.search.answer].flat()).plot.rows.map(r=>r[1]),["並べ終わった列の順序を使う","完成した版で読む","更新がそろってから新版を公開する"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-merge-sorted-piles-and-check-when-helpers-pay-off';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='build-parallel-and-distributed-algorithms')?.available.includes(id)??false;
 assert.equal(visible(["workshop-choose-where-to-run-each-kind-of-guild-work"]),false);
 assert.equal(visible(["workshop-check-the-matrix-totals-on-more-than-one-calculator"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(parallelMergeAndLookup).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-merge-sorted-piles-and-check-when-helpers-pay-off";
 const trials=[[[["left","right","right","run"],"同じ番号の順が入れ替わった"],[["reset","left","right","left","right","left","right","run"],"合わせた札 1左、2右、5左、5右、7左、8右"]],[[["small","one","measure","run"],"全部で 32刻"],[["two","measure","run"],"全部で 44刻"],[["large","one","measure","run"],"全部で 448刻"],[["two","measure","run"],"全部で 280刻"]],[[["draft","run"],"途中の札 2を見つけられない"],[["combine","publish","search","run"],"受付の札 2が見つかった"]]];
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
