import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {parallelCostsAndEnergy} from '../src/workshop-compare-the-time-and-energy-of-many-calculating-benches.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=parallelCostsAndEnergy;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2]);
 assert.deepEqual(trials.time_energy.run([trials.time_energy.answer].flat()).plot.rows.map(r=>r[3]),["56 J","60 J"]);
 assert.deepEqual(trials.grain.run([trials.grain.answer].flat()).plot.rows.map(r=>r[2]),["80","8","1"]);
 assert.deepEqual(trials.agree.run([trials.agree.answer].flat()).plot.rows.map(r=>r[1]),["自身の書き込み後","過半数の記録を確認した後","往復と資源の費用が別にかかる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-compare-the-time-and-energy-of-many-calculating-benches';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='test-the-workshops-parallel-designs')?.available.includes(id)??false;
 assert.equal(visible(["workshop-test-the-counter-when-two-workers-write-together"]),false);
 assert.equal(visible(["workshop-measure-waiting-and-throughput-at-a-busy-counter"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(parallelCostsAndEnergy).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-compare-the-time-and-energy-of-many-calculating-benches";
 const trials=[[[["benches:1","run"],"使った油 56目盛り"],[["benches:3","run"],"使った油 60目盛り"]],[[["bundle:1","run"],"束を渡す回数 80回"],[["bundle:40","run"],"空いた台 2台"],[["bundle:20","run"],"束を渡す回数 4回"]],[[["reply:1","run"],"記録を確定できる時刻 4刻"],[["reply:4","run"],"記録を確定できる時刻 7刻"]]];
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
