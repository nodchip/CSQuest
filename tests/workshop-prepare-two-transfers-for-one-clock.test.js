import test from 'node:test';
import assert from 'node:assert/strict';
import {twoTransfersForOneClock} from '../src/workshop-prepare-two-transfers-for-one-clock.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=twoTransfersForOneClock;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.transfer.run([trials.transfer.answer].flat()).plot.rows.map(r=>r[1]),["3・5","5・3","3・5"]);
 assert.deepEqual(trials.hdl.run([trials.hdl.answer].flat()).plot.rows.map(r=>r[2]),["aまたはbが変わると、ANDの結果が更新される","立上り時に読んだ値を更新に使う","この手続きでは先の更新値を次の行で読む"]);
 assert.deepEqual(trials.allocate.run([trials.allocate.answer].flat()).plot.rows.map(r=>r[4]),["26","26"]);
 assert.deepEqual(trials.limits.run([trials.limits.answer].flat()).plot.rows.map(r=>r[2]),["入出力と時刻が仕様に合うか","依存を守る配置、作られたRTLの動作と制約","多周期演算、面積や電力、回路の遅延は別に検査"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-prepare-two-transfers-for-one-clock';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='build-the-circuits-that-run-the-workshop')?.available.includes(id)??false;
 assert.equal(visible(["workshop-build-a-clocked-calculation-bench"]),false);
 assert.equal(visible(["workshop-check-the-circuit-after-wiring"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(twoTransfersForOneClock).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
