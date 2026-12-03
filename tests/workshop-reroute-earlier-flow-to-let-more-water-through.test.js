import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {iterativeImprovementResiduals} from '../src/workshop-reroute-earlier-flow-to-let-more-water-through.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=iterativeImprovementResiduals;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2]);
 assert.deepEqual(trials.path.run([trials.path.answer].flat()).plot.rows.map(r=>r[2]),["1","BからTは使用中","さらに全体を増やせるか見る"]);
 assert.deepEqual(trials.reverse.run([trials.reverse.answer].flat()).plot.rows.map(r=>r[1]),["前に流したA→Bを一つ減らす","S→A→T と S→B→T","1から2へ増える"]);
 assert.deepEqual(trials.compare.run([trials.compare.answer].flat()).plot.rows.map(r=>r[1]),["残りの道で容量の範囲内に増やす","条件を満たす角に移り、目的の値を良くする場合がある","これ以上改善できる道や角をどう確かめるか"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-reroute-earlier-flow-to-let-more-water-through';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='choose-a-strategy-that-fits-the-problem')?.available.includes(id)??false;
 assert.equal(visible(["workshop-find-the-same-product-by-repeating-or-calling-smaller-steps"]),false);
 assert.equal(visible(["workshop-cover-every-trail-using-disjoint-pairs-as-a-bound"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(iterativeImprovementResiduals).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-reroute-earlier-flow-to-let-more-water-through";
 const trials=[[[["long","run"],"砦へ届く量 1"],[["bottom","run"],"空きがなく流せなかった"]],[[["bottom","run"],"砦へ届く量 1"],[["reverse","run"],"砦へ届く量 2、AからBに残った量 0"]],[[["run"],"仕上がりの点数 9"],[["corner:mid","run"],"仕上がりの点数 17"],[["corner:right","run"],"仕上がりの点数 19"],[["corner:past","run"],"仕事に回せない"]]];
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
