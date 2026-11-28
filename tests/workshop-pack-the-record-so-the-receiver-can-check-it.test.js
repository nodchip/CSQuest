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
