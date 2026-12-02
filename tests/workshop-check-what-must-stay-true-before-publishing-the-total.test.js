import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {bulkStageInvariants} from '../src/workshop-check-what-must-stay-true-before-publishing-the-total.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=bulkStageInvariants;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2]);
 assert.deepEqual(trials.partition.run([trials.partition.answer].flat()).plot.rows.map(r=>r[2]),["西","東","西"]);
 assert.deepEqual(trials.sum.run([trials.sum.answer].flat()).plot.rows.map(r=>r[2]),["10","5","15"]);
 assert.deepEqual(trials.commit.run([trials.commit.answer].flat()).plot.rows.map(r=>r[1]),["公開に必要な分だけを担当ごとに確かめた","確定した結果として表示しない","同じ依頼IDなら同じ決定の扱いを繰り返せる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-check-what-must-stay-true-before-publishing-the-total';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='test-the-workshops-parallel-designs')?.available.includes(id)??false;
 assert.equal(visible(["workshop-compare-the-time-and-energy-of-many-calculating-benches"]),false);
 assert.equal(visible(["workshop-keep-the-original-order-while-work-finishes-out-of-order"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(bulkStageInvariants).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-check-what-must-stay-true-before-publishing-the-total";
 const trials=[[[["redWest","redEast","check","run"],"重なった札 赤"],[["redEast","blueEast","greenWest","check","run"],"照合 三枚とも一度ずつ"]],[[["one","east","join","run"],"数えていない札 緑"],[["add","join","run"],"合計 15"]],[[["west","publish","run"],"東の返事を待つ"],[["east","decide","publish","run"],"掲示した合計 15"]]];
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
