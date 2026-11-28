import test from 'node:test';
import assert from 'node:assert/strict';
import {ordersByHowTheyRun} from '../src/workshop-sort-the-orders-by-how-they-run.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=ordersByHowTheyRun;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0,1,2]);
 assert.deepEqual(trials.kind.run([trials.kind.answer].flat()).plot.rows.map(r=>r[3]),["一つの値の列を順に数える","一つの加算命令で複数の値を同時に処理","同じ入力の流れを異なる処理で調べる模式例","複数コアが別々の命令と値で仕事を進める"]);
 assert.deepEqual(trials.vector.run([trials.vector.answer].flat()).plot.rows.map(r=>r[3]),["18・19・20・21","22"]);
 assert.deepEqual(trials.workers.run([trials.workers.answer].flat()).plot.rows.map(r=>r[3]),["18・19・20・21","23"]);
 assert.deepEqual(trials.choose.run([trials.choose.answer].flat()).plot.rows.map(r=>r[1]),["SIMD","MIMDの構成上の並列性","SIMTの実行モデルの例"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-sort-the-orders-by-how-they-run';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='see-how-the-workshop-runs-its-instructions')?.available.includes(id)??false;
 assert.equal(visible(["workshop-connect-the-hearth-controller"]),false);
 assert.equal(visible(["workshop-follow-an-instruction-through-the-bench"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(ordersByHowTheyRun).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
