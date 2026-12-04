import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {valleyLedgerBenefitsTrials} from '../src/valley-ledger-benefits.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {valleyQuestGroups} from '../src/valley-quest-groups.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=valleyLedgerBenefitsTrials;
 assert.deepEqual(Object.values(trials).map(trial=>trial.answer),[0,[0,1,3,4],1,2,1]);
 assert.match(trials.purpose.run([0]).lines[0],/複数の人が共有/);
 for(let mask=1;mask<32;mask++){
  const selected=Array.from({length:5},(_,i)=>i).filter(i=>mask&(1<<i));
  assert.equal(trials.protections.run(selected).ok,mask===27);
 }
 assert.equal(trials.protections.run([4,3,1,0]).ok,true);
 assert.deepEqual(trials.protections.run([0,1,3,4]).plot.rows.map(row=>row[2]),['登録は拒否される','読み取りは拒否される','復旧後は10束と2束','最後は2']);
 assert.match(trials.atomic.run([1]).lines[0],/12束/);
 assert.match(trials.concurrent.run([2]).lines[0],/0、1、2/);
 assert.match(trials.choose.run([1]).lines[0],/更新と費用/);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='valley-ledger-benefits';
 const visible=done=>valleyQuestGroups(done,true).find(group=>group.id==='record-lifecycle').available.includes(id);
 assert.equal(visible([]),false);
 assert.equal(valleyQuestGroups(['valley-database-pipeline','valley-record-lifecycle'],false).find(group=>group.id==='record-lifecycle').available.includes(id),id==='valley-record-lifecycle');
 assert.equal(visible(["valley-record-lifecycle"]),true);
 assert.equal(newEntrances[id].scenarios.length,5);
 Object.values(valleyLedgerBenefitsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="valley-ledger-benefits";
 const trials=[[[["run"],"一人の控えでも"],[["work:crossroads","run"],"同じ注文番号と在庫"],[["work:permission","run"],"必要な係にだけ連絡先"]],[[["run"],"守れた条件 0 / 4"],[["unique:on","access:on","atomic:on","concurrent:on","run"],"守れた条件 4 / 4"]],[[["run"],"二つ合わせた数 9束"],[["event:interrupted","run"],"西の帳面 10束"],[["event:done","run"],"東の帳面 5束"]],[[["run"],"最後に書いてある数 1"],[["turn:one","run"],"最後に書いてある数 2"],[["turn:two","run"],"2番の係が0を読む"]],[[["run"],"複雑な道具を増やさず"],[["record:reusable","run"],"書ける係を決める"],[["record:winter","run"],"写しを残して戻す練習"]]];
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
