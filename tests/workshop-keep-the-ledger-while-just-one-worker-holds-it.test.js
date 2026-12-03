import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {ledgerOneWorkerHolds} from '../src/workshop-keep-the-ledger-while-just-one-worker-holds-it.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=ledgerOneWorkerHolds;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,2,0,1]);
 assert.deepEqual(trials.collision.run([trials.collision.answer].flat()).plot.rows.map(r=>r[2]),["5","6","合計6にできる"]);
 assert.deepEqual(trials.lock.run([trials.lock.answer].flat()).plot.rows.map(r=>r[1]),["0","1","1から0へ"]);
 assert.deepEqual(trials.native.run([trials.native.answer].flat()).plot.rows.map(r=>r[2]),["40,000","40,000","速さや順番は別に測る"]);
 assert.deepEqual(trials.scale.run([trials.scale.answer].flat()).plot.rows.map(r=>r[2]),["全員が同じ手順で値を変えるか","空回りの時間、いつ再開するか","読むときに、どこまでの結果を使うか"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-keep-the-ledger-while-just-one-worker-holds-it';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='choose-the-workshops-machines-under-real-limits')?.available.includes(id)??false;
 assert.equal(visible(["workshop-measure-how-the-many-tiles-move"]),false);
 assert.equal(visible(["workshop-add-each-pair-without-touching-extra-slots"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(ledgerOneWorkerHolds).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-keep-the-ledger-while-just-one-worker-holds-it";
 const trials=[[[["run"],"帳面を読み返した数 5"],[["plan:atomic","run"],"帳面を読み返した数 6"],[["plan:separate","run"],"二つ残った"]],[[["get:east","get:west","run"],"帳面を借りている人 東の係"],[["write:east","free:east","get:west","write:west","free:west","run"],"帳面の数 6、書いた係の数 2"]],[[["run"],"帳面に残った数 20,000"],[["workers:4","run"],"帳面に残った数 40,000、借りた回数 0"],[["plan:lock","run"],"帳面に残った数 40,000、借りた回数 40,000"],[["workers:2","run"],"帳面に残った数 20,000"]],[[["run"],"相手が記録するまで 1刻"],[["plan:long","run"],"相手が記録するまで 5刻"],[["plan:separate","run"],"二つの帳面を合わせてから読む"]]];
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
