import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {treeSearchDepthAndWidth} from '../src/workshop-follow-a-tree-path-or-check-every-branch.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=treeSearchDepthAndWidth;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2]);
 assert.deepEqual(trials.order.run([trials.order.answer].flat()).plot.rows.map(r=>r[2]),["3","4","最初に一つ"]);
 assert.deepEqual(trials.worst.run([trials.worst.answer].flat()).plot.rows.map(r=>r[1]),["7","7","A→C→Gの3"]);
 assert.deepEqual(trials.space.run([trials.space.answer].flat()).plot.rows.map(r=>r[1]),["現在の道や引き返す先","次の距離で調べる待ち列","枝が分からなければ、全ての節を調べる場合"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-follow-a-tree-path-or-check-every-branch';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='represent-and-work-with-the-workshops-records')?.available.includes(id)??false;
 assert.equal(visible(["workshop-choose-what-a-balanced-tree-must-keep-true"]),false);
 assert.equal(visible(["workshop-keep-one-entry-for-each-kind-of-flower"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(treeSearchDepthAndWidth).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-follow-a-tree-path-or-check-every-branch";
 const trials=[[[["deep","step","step","step","run"],"訪ねた場所 3か所"],[["near","step","step","step","step","run"],"訪ねた場所 4か所"]],[[["deep","finish","run"],"訪ねた場所 7か所"],[["near","finish","run"],"訪ねた場所 7か所"],[["guided","finish","run"],"訪ねた場所 3か所"]],[[["deep","finish","run"],"控えの最大 4か所"],[["near","finish","run"],"控えの最大 8か所"]]];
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
