import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {busyCounterServiceMetrics} from '../src/workshop-measure-waiting-and-throughput-at-a-busy-counter.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=busyCounterServiceMetrics;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[2,0,1]);
 assert.deepEqual(trials.goals.run([trials.goals.answer].flat()).plot.rows.map(r=>r[1]),["処理量","応答時間の95パーセンタイル（95%がこの時間以内）","可用性","処理数、待ち、通信量、装置の使用量"]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["35.21 ms","11.41 ms","15 ms以内"]);
 assert.deepEqual(trials.plan.run([trials.plan.answer].flat()).plot.rows.map(r=>r[1]),["両方式で結果、件数、計測の範囲をそろえる","受付と拒否の件数、応答の時間、使った資源を記録","実行間で揺れることを確認"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-measure-waiting-and-throughput-at-a-busy-counter';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='test-the-workshops-parallel-designs')?.available.includes(id)??false;
 assert.equal(visible(["workshop-test-whether-every-waiting-visitor-can-enter"]),false);
 assert.equal(visible(["workshop-test-the-counter-when-two-workers-write-together"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(busyCounterServiceMetrics).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-measure-waiting-and-throughput-at-a-busy-counter";
 const trials=[[[["arrive","tick","run"],"終わった受付 0件"],[["tick","run"],"終わった受付 1件"]],[[["arrive","finish","run"],"最後の受付 12刻"],[["two","arrive","finish","run"],"最後の受付 6刻"]],[[["arrive","arrive","finish","run"],"断った荷 4件"],[["reset","arrive","finish","arrive","finish","run"],"断った荷 0件"]]];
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
