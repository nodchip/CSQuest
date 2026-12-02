import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {safetyAndLivenessAtGate} from '../src/workshop-test-whether-every-waiting-visitor-can-enter.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=safetyAndLivenessAtGate;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2]);
 assert.deepEqual(trials.always.run([trials.always.answer].flat()).plot.rows.map(r=>r[2]),["守った","守った","破った"]);
 assert.deepEqual(trials.eventual.run([trials.eventual.answer].flat()).plot.rows.map(r=>r[1]),["空→B→空→B→…","空→A→空→B→…","何度待っても、いずれまたAが入れる"]);
 assert.deepEqual(trials.fair.run([trials.fair.answer].flat()).plot.rows.map(r=>r[1]),["一時的に可能になる","Aの入場操作は可能でなくなる","入場が繰り返し可能なら、いずれ実行されることを要求する"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-test-whether-every-waiting-visitor-can-enter';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='test-the-workshops-parallel-designs')?.available.includes(id)??false;
 assert.equal(visible(["workshop-move-four-lanterns-through-three-workbenches"]),false);
 assert.equal(visible(["workshop-end-the-other-calculations-after-a-number-error"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(safetyAndLivenessAtGate).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-test-whether-every-waiting-visitor-can-enter";
 const trials=[[[["north","south","run"],"門の中 2人"],[["reset","limit","north","south","run"],"先の旅人が出るまで待つ"]],[[["south","exit","south","exit","run"],"北 0人、南 2人"],[["north","exit","run"],"北 1人、南 2人"]],[[["next","exit","next","exit","run"],"北を呼べる機会 2回"],[["turn","next","exit","run"],"北が通り、待ちが解消した"]]];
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
