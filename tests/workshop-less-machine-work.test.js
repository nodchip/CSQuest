import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopLessMachineWorkTrials} from '../src/workshop-less-machine-work.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopLessMachineWorkTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,2,1,0]);
 assert.deepEqual(trials.choosing.run([1]).plot.rows.map(r=>r[2]),['-3、1、7','-3、1、7']);
 assert.deepEqual(trials.scheduling.run([2]).plot.rows.map(r=>r.slice(1)),[['4','足す時点で値が届かない'],['5','可能'],['4','可能']]);
 assert.deepEqual(trials.assignment.run([1]).plot.rows.map(r=>r[1]),['重なる値が同じ小箱','退避1個で衝突なし','退避が余分']);
 assert.match(trials.optimization.run([0]).plot.rows[3][2],/instcombine/);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-less-machine-work';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='machine-code')?.available.includes(id)??false;
 assert.equal(visible(["workshop-two-machine-codes"]),false);
 assert.equal(visible(["workshop-agreed-call-slots"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopLessMachineWorkTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-less-machine-work";
 const trials=[[[["run"],"答え 8"],[["order:correct","run"],"答え 7"],[["machine:fused","order:fused","run"],"答え 7"]],[[["loadA","loadB","add","run"],"数字がまだ届いていない"],[["wait","add","other","run"],"使った刻 5"],[["reset","loadA","loadB","other","add","run"],"使った刻 4"]],[[["run"],"置き場所の点検 同じ時に要る数字がぶつかる"],[["b:r2","c:spill","run"],"置き場所の点検 ぶつからず、棚は一つ"]],[[["run"],"答えが合う はい"],[["plan:short","run"],"通った手順 1枚"],[["job:marks","plan:full","run"],"通った手順 2枚"],[["plan:short","run"],"通った手順 1枚"]]];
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
