import test from 'node:test';
import assert from 'node:assert/strict';
import {signalCanArrive} from '../src/workshop-wait-until-the-signal-can-arrive.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=signalCanArrive;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[2,0,0,1]);
 assert.deepEqual(trials.clock.run([trials.clock.answer].flat()).plot.rows.map(r=>r[4]),["4.3 ns","3.0 ns","1.8 ns"]);
 assert.deepEqual(trials.distance.run([trials.distance.answer].flat()).plot.rows.map(r=>r[2]),["約6.0 ns","約10.0 ns"]);
 assert.deepEqual(trials.hazard.run([trials.hazard.answer].flat()).plot.rows.map(r=>r[3]),["1","3","3"]);
 assert.deepEqual(trials.tradeoff.run([trials.tradeoff.answer].flat()).plot.rows.map(r=>r[2]),["段の間のレジスタの遅れも含める","3.2 ns周期なら、二周期で6.4 ns","依存や停止で予定どおり流れない場合がある"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-wait-until-the-signal-can-arrive';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='build-the-circuits-that-run-the-workshop')?.available.includes(id)??false;
 assert.equal(visible(["workshop-check-the-circuit-after-wiring"]),false);
 assert.equal(visible(["workshop-prepare-two-transfers-for-one-clock"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(signalCanArrive).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
