import test from 'node:test';
import assert from 'node:assert/strict';
import {deepCalculationLine} from '../src/workshop-choose-how-deep-the-calculation-line-goes.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=deepCalculationLine;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[2,0,1,2]);
 assert.deepEqual(trials.stages.run([trials.stages.answer].flat()).plot.rows.map(r=>r[3]),["11刻、17.6 ns","13刻、14.3 ns"]);
 assert.deepEqual(trials.branch.run([trials.branch.answer].flat()).plot.rows.map(r=>r[3]),["17刻、27.2 ns","25刻、27.5 ns","ほかの待ちはない"]);
 assert.deepEqual(trials.dependency.run([trials.dependency.answer].flat()).plot.rows.map(r=>r[2]),["刻4の終わりに値がそろう","転送できても、値がそろう前には開始しない","装置、命令順の規則が許せば重ねて進められる"]);
 assert.deepEqual(trials.test.run([trials.test.answer].flat()).plot.rows.map(r=>r[1]),["段の数、周期、最初から終わるまでの時間","取り消しや待機の刻、使う値","同じ刻に必要になる操作"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-choose-how-deep-the-calculation-line-goes';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='choose-the-path-that-runs-the-workshops-machine')?.available.includes(id)??false;
 assert.equal(visible(["workshop-wire-the-signals-for-each-command"]),false);
 assert.equal(visible(["workshop-read-a-control-card-at-each-step"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(deepCalculationLine).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
