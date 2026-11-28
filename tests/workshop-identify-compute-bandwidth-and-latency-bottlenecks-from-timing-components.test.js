import test from 'node:test';
import assert from 'node:assert/strict';
import {identifyThreePerformanceBottlenecks} from '../src/workshop-identify-compute-bandwidth-and-latency-bottlenecks-from-timing-components.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=identifyThreePerformanceBottlenecks;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[3]),["5","5","80"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["入力を保持し、計算の回数や実行時間を調べる","運べるデータ量を時間で割る。同じ量なら帯域により転送時間が変わる","転送する量が少なくても最初の応答を待つ。独立した待ちの重なりも調べる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-identify-compute-bandwidth-and-latency-bottlenecks-from-timing-components';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-se-validation')?.available.includes(id)??false;
 assert.equal(visible(["workshop-calculate-fixed-work-and-scaled-work-speedups-and-efficiencies"]),false);
 assert.equal(visible(["workshop-measure-and-plot-a-scan-and-an-index-on-the-same-lookup-work"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(identifyThreePerformanceBottlenecks).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
