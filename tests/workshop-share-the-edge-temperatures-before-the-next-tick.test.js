import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {parallelDiffusionBoundary} from '../src/workshop-share-the-edge-temperatures-before-the-next-tick.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=parallelDiffusionBoundary;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2]);
 assert.deepEqual(trials.boundary.run([trials.boundary.answer].flat()).plot.rows.map(r=>r[2]),["0、0、8","0、0、0","端1と6は0で固定"]);
 assert.deepEqual(trials.step.run([trials.step.answer].flat()).plot.rows.map(r=>r[1]),["0、0、8、0、0、0","0、2、4、2、0、0","0、2、3、2、0、0"]);
 assert.deepEqual(trials.verify.run([trials.verify.answer].flat()).plot.rows.map(r=>r[1]),["同じ条件の一つずつの計算と各刻みを比べる","交換する境目の個数と仕事の量を調べる","乱数や多くの物体は、独立に進められる部分を別に決める"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-share-the-edge-temperatures-before-the-next-tick';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='build-parallel-and-distributed-algorithms')?.available.includes(id)??false;
 assert.equal(visible(["workshop-merge-sorted-piles-and-check-when-helpers-pay-off"]),false);
 assert.equal(visible(["workshop-mark-the-next-trail-frontier-without-counting-a-place-twice"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(parallelDiffusionBoundary).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-share-the-edge-temperatures-before-the-next-tick";
 const trials=[[[["right","run"],"右の箱の次の温度 0、0、0"],[["share","right","run"],"右の箱の次の温度 2、0、0"]],[[["share","left","advance","run"],"左右の札がそろうまで待つ"],[["right","advance","run"],"0、2、4、2、0、0"]],[[["share","left","right","advance","compare","run"],"検算 1刻目まで一致"],[["share","left","right","advance","compare","run"],"検算 2刻目まで一致"]]];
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
