import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopFollowANameToTheRightLedgerTrials} from '../src/workshop-follow-a-name-to-the-right-ledger.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopFollowANameToTheRightLedgerTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.paths.run([trials.paths.answer].flat()).plot.rows.map(r=>r[2]),["31","32","33","33","見つからない"]);
 assert.deepEqual(trials.indices.run([trials.indices.answer].flat()).plot.rows.map(r=>r[1]),["30回","4回"]);
 assert.deepEqual(trials.real.run([trials.real.answer].flat()).plot.rows.map(r=>r[0]),["小さな一覧","名前から求めたハッシュによる索引","Linux ext4のハッシュで分岐する索引"]);
 assert.deepEqual(trials.updates.run([trials.updates.answer].flat()).plot.rows.map(r=>r[0]),["台帳を別の名前で読めるようにする","本文を別の区画へ移す","名前の探索を速くする控えを使う"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-follow-a-name-to-the-right-ledger';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='organize-the-workshop-files')?.available.includes(id)??false;
 assert.equal(visible(["workshop-choose-how-to-place-the-ledger-pages"]),false);
 assert.equal(visible(["workshop-make-room-for-the-next-ledger"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopFollowANameToTheRightLedgerTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-follow-a-name-to-the-right-ledger";
 const trials=[[[["run"],"台帳の番号 31"],[["room:south","run"],"台帳の番号 32"],[["name:map","run"],"台帳の番号 見つからない"],[["room:north","run"],"台帳の番号 33"],[["room:shared","run"],"台帳の番号 33"]],[[["run"],"名札を調べた回数 30回"],[["method:half","run"],"名札を調べた回数 4回"],[["target:early","run"],"名札を調べた回数 5回"],[["method:line","run"],"名札を調べた回数 1回"]],[[["mark","wrong","run"],"返事 同じ印でも名前が違う"],[["right","run"],"返事 目当ての台帳を開いた"]],[[["lookup","run"],"覚えている名前 秋の荷"],[["rename","old","run"],"前の名前から探す 見つからない"],[["move","lookup","run"],"本文がある棚 8番"]]];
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
