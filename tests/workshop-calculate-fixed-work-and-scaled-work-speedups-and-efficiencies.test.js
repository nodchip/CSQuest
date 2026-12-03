import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {amdahlGustafsonAndScalingModes} from '../src/workshop-calculate-fixed-work-and-scaled-work-speedups-and-efficiencies.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=amdahlGustafsonAndScalingModes;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["1÷(0.2＋0.8÷4)＝2.5","4−(4−1)×0.2＝3.4","分母の基準の仕事量を区別"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["全員の仕事は同じ。100秒から40秒なら2.5倍","一人分は同じで全体は４倍。100秒から125秒なら時間比は0.80","仕事量、人数、時間、通信・待ちの条件"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-calculate-fixed-work-and-scaled-work-speedups-and-efficiencies';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-se-validation')?.available.includes(id)??false;
 assert.equal(visible(["workshop-repeat-a-bounded-random-test-with-the-same-seed-and-input-range"]),false);
 assert.equal(visible(["workshop-measure-throughput-and-individual-latency-under-two-queue-orders"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(amdahlGustafsonAndScalingModes).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-calculate-fixed-work-and-scaled-work-speedups-and-efficiencies";
 const trials=[[[["run"],"この人数で仕分けを終える時間 100刻"],[["hands:four","run"],"一人に対する速さ 2.5倍"],[["hands:eight","run"],"一人に対する速さ 3.333倍"],[["hands:four","scope:scale","run"],"一人に対する速さ 3.4倍"]],[[["run"],"2.5倍の速さ"],[["mode:per","run"],"時間から見た効率は80％"]]];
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
