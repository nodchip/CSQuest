import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workerSegmentsAndRouting} from '../src/workshop-send-separate-tag-piles-and-sum-the-replies.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workerSegmentsAndRouting;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2]);
 assert.deepEqual(trials.segments.run([trials.segments.answer].flat()).plot.rows.map(r=>r[2]),["12","10","8"]);
 assert.deepEqual(trials.routing.run([trials.routing.answer].flat()).plot.rows.map(r=>r[1]),["甲だけ","三人とも","別の倉庫の担当だけ"]);
 assert.deepEqual(trials.collect.run([trials.collect.answer].flat()).plot.rows.map(r=>r[1]),["12","10","8"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-send-separate-tag-piles-and-sum-the-replies';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='communicate-between-workshops-and-devices')?.available.includes(id)??false;
 assert.equal(visible(["workshop-check-when-the-other-bench-can-see-the-writing"]),false);
 assert.equal(visible(["workshop-keep-each-workshops-place-in-a-shared-record"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(workerSegmentsAndRouting).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-send-separate-tag-piles-and-sum-the-replies";
 const trials=[[[["a","bOverlap","c","count","run"],"札3を二度数えて合計37"],[["b","count","run"],"七枚を一度ずつ数えて合計30"]],[[["group","card","run"],"甲の荷札が三人に届いた"],[["one","card","group","rule","run"],"数え方の知らせが三人に届いた"]],[[["receiveA","run"],"甲だけの小計12"],[["receiveB","receiveC","run"],"三人の小計を足すと30"]]];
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
