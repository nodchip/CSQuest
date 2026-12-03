import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {ferryKeyManagement} from '../src/workshop-replace-a-lost-key-and-keep-the-scope-of-old-record-verification.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=ferryKeyManagement;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["検証された方法と安全な乱数で用途を分ける","鍵を使う人・機能を限り、配布先を確認する","切替日と、古い鍵が扱う記録の範囲を決める"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["今後の利用を止め、信頼する側へ取消状況を知らせる","確かめられる方法で配り直し、新しい署名を行う","署名した時点と鍵の状態の根拠を評価し、検証用の公開情報の保管を決める"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-replace-a-lost-key-and-keep-the-scope-of-old-record-verification';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-sec-crypto')?.available.includes(id)??false;
 assert.equal(visible(["workshop-encipher-and-read-a-village-puzzle-with-shifts-and-transpositions"]),false);
 assert.equal(visible(["workshop-match-cryptographic-protection-to-letters-payments-pairing-and-ballots"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(ferryKeyManagement).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-replace-a-lost-key-and-keep-the-scope-of-old-record-verification";
 const trials=[[[["run"],"用途を分け"],[["step:handoff","run"],"渡す相手と、鍵を使う棚"],[["step:rotate","run"],"どこまでの古い記録"]],[[["run"],"明日の手紙も使えるまま"],[["rule:revoke","run"],"新しい鍵で押した印"],[["event:old","run"],"その時の鍵の扱い"],[["event:unknown","run"],"前の印だけで"]]];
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
