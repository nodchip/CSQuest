import test from 'node:test';
import assert from 'node:assert/strict';
import {fieldsOnInstructionPlate} from '../src/workshop-read-the-fields-on-an-instruction-plate.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=fieldsOnInstructionPlate;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[2,0,1,2]);
 assert.deepEqual(trials.register.run([trials.register.answer].flat()).plot.rows.map(r=>r[3]),["x5","rd=5"]);
 assert.deepEqual(trials.immediate.run([trials.immediate.answer].flat()).plot.rows.map(r=>r[3]),["x6に−4を足してx5へ","x6から4バイト前へ移った番地の32ビットをx5へ"]);
 assert.deepEqual(trials.store.run([trials.store.answer].flat()).plot.rows.map(r=>r[3]),["即値12を上位・下位に分ける","x6とx7の値はそのまま"]);
 assert.deepEqual(trials.check.run([trials.check.answer].flat()).plot.rows.map(r=>r[2]),["アセンブラで命令に符号化","仕様に従いビット列を読む","元のソースのコメントや記号名は一般に戻らない"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-read-the-fields-on-an-instruction-plate';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='see-how-the-workshop-runs-its-instructions')?.available.includes(id)??false;
 assert.equal(visible(["workshop-find-three-reasons-the-line-must-wait"]),false);
 assert.equal(visible(["workshop-find-where-each-instruction-begins"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(fieldsOnInstructionPlate).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
