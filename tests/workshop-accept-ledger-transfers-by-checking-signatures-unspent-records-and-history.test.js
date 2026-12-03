import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {distributedLedgerTransfers} from '../src/workshop-accept-ledger-transfers-by-checking-signatures-unspent-records-and-history.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=distributedLedgerTransfers;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["参照した直前の記録とのつながりを検査する","どちらを採るかは参加者の合意規則を確認する","合意や一定の確定条件を満たすまで待つ場合がある"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["その鍵で認められた内容が合うか","採った履歴の中で、すでに使われていないか","この窓口と他の窓口が共有する条件"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-accept-ledger-transfers-by-checking-signatures-unspent-records-and-history';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-sec-crypto')?.available.includes(id)??false;
 assert.equal(visible(["workshop-evaluate-cryptographic-failure-records-and-hold-unverified-results"]),false);
 assert.equal(visible(["workshop-compare-quantum-key-distribution-and-a-post-quantum-key-encapsulation"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(distributedLedgerTransfers).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-accept-ledger-transfers-by-checking-signatures-unspent-records-and-history";
 const trials=[[[["run"],"この帳面を使う"],[["book:east","run"],"別の帳面を確認する"],[["book:broken","run"],"前の印とつながるか つながらない"]],[[["run"],"前の帳面にある"],[["give:cedar","run"],"印は合わない"],[["give:maple","run"],"新しい人へ渡す"]]];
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
