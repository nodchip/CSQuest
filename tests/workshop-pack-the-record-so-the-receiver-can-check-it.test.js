import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {validatedWireFormats} from '../src/workshop-pack-the-record-so-the-receiver-can-check-it.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=validatedWireFormats;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2]);
 assert.deepEqual(trials.header.run([trials.header.answer].flat()).plot.rows.map(r=>r[2]),["01 00","00 01","01 00を読み取る"]);
 assert.deepEqual(trials.compression.run([trials.compression.answer].flat()).plot.rows.map(r=>r[2]),["Aが256個","Aが256個に戻る"]);
 assert.deepEqual(trials.validate.run([trials.validate.answer].flat()).plot.rows.map(r=>r[1]),["対応する種類か","実際に受け取った長さと一致するか","決めた上限を超えないか","保護された通信と検証済みの相手か"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-pack-the-record-so-the-receiver-can-check-it';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='communicate-between-workshops-and-devices')?.available.includes(id)??false;
 assert.equal(visible(["workshop-collect-two-depots-reports-without-waiting-in-line"]),false);
 assert.equal(visible(["workshop-let-only-the-authorized-guide-read-the-record"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(validatedWireFormats).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-pack-the-record-so-the-receiver-can-check-it";
 const trials=[[[["run"],"二つの枠の印 00 01"],[["n:256","run"],"相手が大きい位から読んだ枚数 256"],[["order:little","run"],"相手が大きい位から読んだ枚数 1"],[["n:257","order:big","run"],"二つの枠の印 01 01"]],[[["run"],"運ぶ印と回数の枠 256"],[["option:fold","run"],"運ぶ印と回数の枠 2"],[["bundle:varied","run"],"運ぶ印と回数の枠 512"],[["option:raw","run"],"元の束 同じ"]],[[["run"],"256枚を開いた"],[["box:short","run"],"書かれた枠の数と違う"],[["box:unknown","run"],"開き方が分からない"],[["box:large","run"],"決めた枚数を超える"],[["box:unproved","run"],"番人の印を確かめる"]]];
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
