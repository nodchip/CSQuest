import test from 'node:test';
import assert from 'node:assert/strict';
import {workerAddresses} from '../src/workshop-find-which-worker-and-address-to-use.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workerAddresses;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2]);
 assert.deepEqual(trials.role.run([trials.role.answer].flat()).plot.rows.map(r=>r[2]),["西の荷物を集計","東の荷物を集計","到着を知らせる"]);
 assert.deepEqual(trials.worker.run([trials.worker.answer].flat()).plot.rows.map(r=>r[3]),["west","east","west"]);
 assert.deepEqual(trials.boundary.run([trials.boundary.answer].flat()).plot.rows.map(r=>r[2]),["荷を受け取ると呼び鈴を押す","荷の重さを知らせる","受け取った出来事を記録する"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-find-which-worker-and-address-to-use';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='split-and-coordinate-work-in-the-workshop')?.available.includes(id)??false;
 assert.equal(visible(["workshop-verify-the-machine-in-each-power-mode"]),false);
 assert.equal(visible(["workshop-load-the-cart-before-everyone-has-finished"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(workerAddresses).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
