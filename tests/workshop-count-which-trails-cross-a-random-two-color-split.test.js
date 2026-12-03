import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {randomizedCutExpectation} from '../src/workshop-count-which-trails-cross-a-random-two-color-split.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=randomizedCutExpectation;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2]);
 assert.deepEqual(trials.split.run([trials.split.answer].flat()).plot.rows.map(r=>r[1]),["青か白を同じ確率で選ぶ","二つの端が別の色なら数える","場所ごとに別々に選び、全部で16通り"]);
 assert.deepEqual(trials.estimate.run([trials.estimate.answer].flat()).plot.rows.map(r=>r[1]),["2","12","2"]);
 assert.deepEqual(trials.sample.run([trials.sample.answer].flat()).plot.rows.map(r=>r[2]),["固定4地点の正確な値","有限の試行で得た値","交互に色を付けた場合"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-count-which-trails-cross-a-random-two-color-split';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='choose-a-strategy-that-fits-the-problem')?.available.includes(id)??false;
 assert.equal(visible(["workshop-cover-every-trail-using-disjoint-pairs-as-a-bound"]),false);
 assert.equal(visible(["workshop-reroute-earlier-flow-to-let-more-water-through"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(randomizedCutExpectation).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-count-which-trails-cross-a-random-two-color-split";
 const trials=[[[["run"],"違う色に渡る本数 0"],[["A","run"],"違う色に渡る本数 2"],[["C","run"],"違う色に渡る本数 4"]],[[["run"],"0本・2本・4本になった置き方 2、12、2"],[["policy:linked","run"],"平均の本数 0"]],[[["run"],"全通りの平均 2"],[["count:1000","run"],"くじで調べた最多の本数 4"],[["seed:second","run"],"全通りの最多 4"]]];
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
