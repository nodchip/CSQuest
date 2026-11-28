import test from 'node:test';
import assert from 'node:assert/strict';
import {eachInstructionBegins} from '../src/workshop-find-where-each-instruction-begins.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=eachInstructionBegins;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2,0]);
 assert.deepEqual(trials.length.run([trials.length.answer].flat()).plot.rows.map(r=>r[3]),["4バイト","2バイト","この例は2または4バイト"]);
 assert.deepEqual(trials.walk.run([trials.walk.answer].flat()).plot.rows.map(r=>r[3]),["4","6","10","12"]);
 assert.deepEqual(trials.operands.run([trials.operands.answer].flat()).plot.rows.map(r=>r[2]),["スタックの上から二つ","累算器と番地A","xとy","x6とx7"]);
 assert.deepEqual(trials.trade.run([trials.trade.answer].flat()).plot.rows.map(r=>r[1]),["今回の4命令は12バイト。全て4バイトなら16バイト","命令の長さを識別して次の位置へ進む","レジスタを別々に指定できる形式と、共通の欄を使う形式がある"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-find-where-each-instruction-begins';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='see-how-the-workshop-runs-its-instructions')?.available.includes(id)??false;
 assert.equal(visible(["workshop-keep-the-shared-count-correct"]),false);
 assert.equal(visible(["workshop-find-three-reasons-the-line-must-wait"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(eachInstructionBegins).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
