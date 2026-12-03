import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {compareQuantumAlgorithmTasks} from '../src/workshop-choose-the-quantum-method-that-matches-the-puzzle.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=compareQuantumAlgorithmTasks;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[2,0,1]);
 assert.deepEqual(trials.oracle.run([trials.oracle.answer].flat()).plot.rows.map(r=>r[2]),["どちらか","隠れたビット列","どの列で組になるか"]);
 assert.deepEqual(trials.period.run([trials.period.answer].flat()).plot.rows.map(r=>r[1]),["1、2、4、8、1、…","測定の候補から周期を推定","2²−1と2²＋1を使い、15と共通する約数3と5を確認"]);
 assert.deepEqual(trials.AMPLIFY.run([trials.AMPLIFY.answer].flat()).plot.rows.map(r=>r[1]),["1/4","1","候補や正解の数に応じて回数を選ぶ"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-choose-the-quantum-method-that-matches-the-puzzle';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='represent-and-work-with-the-workshops-records')?.available.includes(id)??false;
 assert.equal(visible(["workshop-follow-the-archive-mark-through-a-hash-block"]),false);
 assert.equal(visible(["workshop-compare-two-ways-the-council-accepts-a-ledger"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(compareQuantumAlgorithmTasks).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-choose-the-quantum-method-that-matches-the-puzzle";
 const trials=[[[["run"],"二つで違う返事と分かった"],[["task:hint","run"],"この手順では必要な返事を見つけにくい"],[["method:basis","run"],"隠した印 1011"],[["task:pair","method:paired","run"],"残った対の違い 101"]],[[["run"],"調べた分母 1"],[["result:4","run"],"確かめた約数 3、5"],[["result:8","run"],"この番号では見つからない"],[["result:12","run"],"確かめた約数 3、5"]],[[["run"],"探す札が出る割合 25%"],[["step:marked","run"],"探す札が出る割合 25%"],[["step:spread","run"],"探す札が出る割合 100%"]]];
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
