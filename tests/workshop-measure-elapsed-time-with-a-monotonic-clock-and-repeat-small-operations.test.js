import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {monotonicTimingForBenchmarks} from '../src/workshop-measure-elapsed-time-with-a-monotonic-clock-and-repeat-small-operations.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=monotonicTimingForBenchmarks;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["測り始めと終わりの差。途中で壁の時刻調整に合わせない","短い操作を束ね、全体から一件あたりの目安を計算","始めの準備、実際に測る範囲、反復と単位を記録"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["実行時の最適化や、最初の準備の時間を区別","先に測った側だけが影響する場合を減らす","合計の平均。個々の遅い処理を直接表さない"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-measure-elapsed-time-with-a-monotonic-clock-and-repeat-small-operations';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-se-validation')?.available.includes(id)??false;
 assert.equal(visible(["workshop-identify-compute-bandwidth-and-latency-bottlenecks-from-timing-components"]),false);
 assert.equal(visible(["workshop-estimate-uncertainty-with-a-paired-confidence-interval-for-a-benchmark"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(monotonicTimingForBenchmarks).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-measure-elapsed-time-with-a-monotonic-clock-and-repeat-small-operations";
 const trials=[[[["run"],"前後の差 6刻"],[["adjust:moved","run"],"前後の差 -4刻"],[["clock:duration","run"],"前後の差 6刻"]],[[["run"],"一回に探す札 1枚"],[["method:batch","run"],"一回に探す札 2048枚"],[["phase:separate","run"],"棚を用意した後に、札を探し終わるまで"]]];
 for(const [stage,comparisons] of trials.entries()){
  const actions=[];
  assert.equal(replayWorkshopExperiment(id,stage,actions).done,false);
  for(const [i,[trial,expected]] of comparisons.entries()){
   actions.push(...trial);
   const view=replayWorkshopExperiment(id,stage,actions);
   assert.ok(view.observations.at(-1).includes(expected),view.observations.at(-1));
   assert.equal(view.done,i===comparisons.length-1);
  }
 }
});
