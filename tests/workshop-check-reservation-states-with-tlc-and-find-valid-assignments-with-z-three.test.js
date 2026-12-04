import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {compareModelCheckingWithConstraintSolving} from '../src/workshop-check-reservation-states-with-tlc-and-find-valid-assignments-with-z-three.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=compareModelCheckingWithConstraintSolving;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["残り2、予約0","空きありで予約、予約がある時に取消","到達できる3状態で、合計2と両方の範囲を保った"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["(東0, 西1) と (東1, 西0)","両条件を満たす割当なし","決めた値の範囲の問題。時間の順番はこの問題では与えない"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-check-reservation-states-with-tlc-and-find-valid-assignments-with-z-three';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-se-formal')?.available.includes(id)??false;
 assert.equal(visible(["workshop-check-a-circular-wait-and-a-noncircular-message-protocol-in-tlc"]),false);
 assert.equal(visible(["workshop-compare-a-finite-model-check-with-examples-and-safe-generated-tests"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(compareModelCheckingWithConstraintSolving).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-check-reservation-states-with-tlc-and-find-valid-assignments-with-z-three";
 const trials=[[[["run"],"行ける組 2席と0席"],[["view:all","run"],"合計が2席の組 3通り"]],[[["run"],"東0・西1、東1・西0"],[["limit:both","run"],"該当する組はない"]]];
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
