import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopBuildACircuitThatFollowsTheInputsTrials} from '../src/workshop-build-a-circuit-that-follows-the-inputs.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopBuildACircuitThatFollowsTheInputsTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,0]);
 assert.deepEqual(trials.adder.run([trials.adder.answer].flat()).plot.rows.map(r=>r[3]),["0","1","1","0","1","0","0","1"]);
 assert.deepEqual(trials.shapes.run([trials.shapes.answer].flat()).plot.rows.map(r=>r[0]),["選択回路（マルチプレクサ）","復号回路（デコーダ）","一桁の加算回路"]);
 assert.deepEqual(trials.lut.run([trials.lut.answer].flat()).plot.rows.map(r=>r[2]),["A XOR B","P AND 有効","全8入力を検査"]);
 assert.deepEqual(trials.check.run([trials.check.answer].flat()).plot.rows.map(r=>r[0]),["Yosysで加算と比較","汎用ゲートへ合成"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-build-a-circuit-that-follows-the-inputs';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='build-the-circuits-that-run-the-workshop')?.available.includes(id)??false;
 assert.equal(visible(["workshop-decide-what-maintenance-to-pay-for"]),false);
 assert.equal(visible(["workshop-move-before-the-old-support-ends"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopBuildACircuitThatFollowsTheInputsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
