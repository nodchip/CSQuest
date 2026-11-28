import test from 'node:test';
import assert from 'node:assert/strict';
import {pairedBenchmarkConfidenceInterval} from '../src/workshop-estimate-uncertainty-with-a-paired-confidence-interval-for-a-benchmark.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=pairedBenchmarkConfidenceInterval;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["同じ組の一方から他方を引いた値の平均","８組の差のばらつき","標本と仮定から、平均の推定に付ける区間"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["変われば性能と差も変わる","連続した試行には温度や混雑の影響が重なる場合がある","回数と範囲を先に決め、平均と区間の前提を示す"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-estimate-uncertainty-with-a-paired-confidence-interval-for-a-benchmark';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-se-validation')?.available.includes(id)??false;
 assert.equal(visible(["workshop-measure-and-plot-a-scan-and-an-index-on-the-same-lookup-work"]),false);
 assert.equal(visible(["workshop-identify-compute-bandwidth-and-latency-bottlenecks-from-timing-components"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(pairedBenchmarkConfidenceInterval).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
