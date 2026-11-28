import test from 'node:test';
import assert from 'node:assert/strict';
import {queueOrderThroughputAndLatency} from '../src/workshop-measure-throughput-and-individual-latency-under-two-queue-orders.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=queueOrderThroughputAndLatency;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["0.5秒に到着、4秒に終了","0.5秒に到着、8秒に終了","0秒から8秒に４人を完了"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["待ちの分布、行列の長さ、後から加わった人の影響","測定時間内に終えた数と、まだ待つ人を分ける","FIFOとLIFOで待ち方や公平さが変わる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-measure-throughput-and-individual-latency-under-two-queue-orders';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-se-validation')?.available.includes(id)??false;
 assert.equal(visible(["workshop-estimate-remaining-defects-from-density-and-seeded-toy-errors"]),false);
 assert.equal(visible(["workshop-repeat-a-bounded-random-test-with-the-same-seed-and-input-range"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(queueOrderThroughputAndLatency).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
