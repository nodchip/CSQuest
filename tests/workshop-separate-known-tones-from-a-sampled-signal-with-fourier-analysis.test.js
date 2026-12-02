import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {interpretSampledFourierSignal} from '../src/workshop-separate-known-tones-from-a-sampled-signal-with-fourier-analysis.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=interpretSampledFourierSignal;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["１。平均のずれ","２。毎秒200回の成分","１。毎秒500回の成分"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["半分は800Hz。これ以上は低い周波数に見える場合がある","毎秒の点数が同じなら成分の刻みが細かくなる","毎秒1800点より多い適切な速さと、高い成分の混入を抑える方法を考える"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-separate-known-tones-from-a-sampled-signal-with-fourier-analysis';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-spd-interactive')?.available.includes(id)??false;
 assert.equal(visible(["workshop-combine-hadamard-and-controlled-not-in-a-small-quantum-simulation"]),false);
 assert.equal(visible(["workshop-follow-a-quantum-experiment-job-and-check-the-measurement-report"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(interpretSampledFourierSignal).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-separate-known-tones-from-a-sampled-signal-with-fourier-analysis";
 const trials=[[[["sound:low","run"],"見つかった揺れ 200回/秒（強さ2）"],[["sound:high","run"],"見つかった揺れ 500回/秒（強さ1）"],[["sound:both","run"],"200回/秒（強さ2）・500回/秒（強さ1）"]],[[["speed:1600","span:short","run"],"見つかった揺れ 700回/秒"],[["span:long","run"],"揺れを探す間隔 50回/秒"],[["speed:2400","run"],"見つかった揺れ 900回/秒"]]];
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
