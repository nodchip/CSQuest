import test from 'node:test';
import assert from 'node:assert/strict';
import {clockedCalculationBench} from '../src/workshop-build-a-clocked-calculation-bench.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=clockedCalculationBench;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.signal.run([trials.signal.answer].flat()).plot.rows.map(r=>r[1]),[0,0,1,0]);
 assert.deepEqual(trials.compute.run([trials.compute.answer].flat()).plot.rows.map(r=>r[3]),["0010","0101"]);
 assert.deepEqual(trials.trace.run([trials.trace.answer].flat()).plot.rows.map(r=>r[1]),["0","1","2","3","4"]);
 assert.deepEqual(trials.verify.run([trials.verify.answer].flat()).plot.rows.map(r=>r[2]),["PC=1、演算前の値13、繰上がり1","PC=4、作業レジスタ2、棚2の値2","この四命令を検査"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-build-a-clocked-calculation-bench';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='build-the-circuits-that-run-the-workshop')?.available.includes(id)??false;
 assert.equal(visible(["workshop-move-before-the-old-support-ends"]),false);
 assert.equal(visible(["workshop-build-a-circuit-that-follows-the-inputs"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(clockedCalculationBench).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
