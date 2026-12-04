import test from 'node:test';
import assert from 'node:assert/strict';
import {machineFormulaTableauCases} from '../src/workshop-encode-an-accepting-machine-record-as-conditions.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=machineFormulaTableauCases;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2,1]);
 assert.deepEqual(trials.tableau.run([trials.tableau.answer].flat()).plot.rows.map(r=>r[3]),["開始","桜を記憶","受理"]);
 assert.deepEqual(trials.steps.run([trials.steps.answer].flat()).plot.rows.map(r=>r[3]),["最初の印が桜なら右に一つ進む","最初の印が桜なら右に一つ進む","各行は一つの状態と一つの読み取り位置を持つ"]);
 assert.deepEqual(trials.formula.run([trials.formula.answer].flat()).plot.rows.map(r=>r[1]),["各行にその記録を書けば式を満たす","初期条件・遷移・受理がそろった計算を読める","時間内に使える位置も数え、多項式の個数で条件を作る","各変数の真偽を式に入れて多項式時間で検証する"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-encode-an-accepting-machine-record-as-conditions';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='compare-the-cost-of-solving-the-problem')?.available.includes(id)??false;
 assert.equal(visible(["workshop-save-effort-for-the-next-larger-packing-crate"]),false);
 assert.equal(visible(["workshop-count-transitions-per-path-before-counting-all-paths"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(machineFormulaTableauCases).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
