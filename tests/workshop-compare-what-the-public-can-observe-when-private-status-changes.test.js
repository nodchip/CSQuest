import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {ferryNoninterference} from '../src/workshop-compare-what-the-public-can-observe-when-private-status-changes.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=ferryNoninterference;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["8時05分","8時00分"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["8時00分、8時05分","8時00分、8時05分","この二つの時刻の可能性。頻度は調べていない"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-compare-what-the-public-can-observe-when-private-status-changes';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-sec-coding')?.available.includes(id)??false;
 assert.equal(visible(["workshop-check-the-size-of-a-bounded-receipt-before-reserving-space"]),false);
 assert.equal(visible(["workshop-confirm-the-last-ferry-seat-with-one-atomic-decision"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(ferryNoninterference).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-compare-what-the-public-can-observe-when-private-status-changes";
 const trials=[[[["run"],"広場で札が出た時刻 8時00分"],[["request:yes","run"],"広場で札が出た時刻 8時05分"],[["request:no","policy:same","run"],"広場で札が出た時刻 8時00分"],[["request:yes","run"],"広場で札が出た時刻 8時00分"]],[[["run"],"掲示時刻だけで二つの事情を見分けられる"],[["policy:shift","run"],"どちらも同じ二つの時刻になり得る"]]];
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
