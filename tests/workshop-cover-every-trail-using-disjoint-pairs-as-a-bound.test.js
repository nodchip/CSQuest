import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {vertexCoverApproximation} from '../src/workshop-cover-every-trail-using-disjoint-pairs-as-a-bound.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=vertexCoverApproximation;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2]);
 assert.deepEqual(trials.pick.run([trials.pick.answer].flat()).plot.rows.map(r=>r[2]),["AとB","CとD","なし"]);
 assert.deepEqual(trials.bound.run([trials.bound.answer].flat()).plot.rows.map(r=>r[2]),["すべての道を覆う","三本すべてを覆う","少なくとも各1個、合計2個"]);
 assert.deepEqual(trials.why.run([trials.why.answer].flat()).plot.rows.map(r=>r[1]),["追加して選べる","どの道も、選んだ道の端のどれかに触れる","選んだ道の端は重ならない"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-cover-every-trail-using-disjoint-pairs-as-a-bound';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='choose-a-strategy-that-fits-the-problem')?.available.includes(id)??false;
 assert.equal(visible(["workshop-stop-exploring-a-branch-that-cannot-improve-the-answer"]),false);
 assert.equal(visible(["workshop-find-the-same-product-by-repeating-or-calling-smaller-steps"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(vertexCoverApproximation).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-cover-every-trail-using-disjoint-pairs-as-a-bound";
 const trials=[[[["middle","run"],"選んだ道 BとC"],[["clear","first","last","run"],"選んだ道 AとB、CとD"]],[[["run"],"絶対に必要な目印の数 2"],[["field:cross","run"],"全部を試して分かった最も少ない数 2"]],[[["run"],"印が届かない道 CとD"],[["count:2","run"],"印が届かない道 なし"]]];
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
