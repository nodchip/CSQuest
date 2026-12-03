import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopMeasureTheCostOfCrossingTheGateTrials} from '../src/workshop-measure-the-cost-of-crossing-the-gate.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopMeasureTheCostOfCrossingTheGateTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,0]);
 assert.deepEqual(trials.cost.run([trials.cost.answer].flat()).plot.rows.map(r=>r[3]),["50刻","38刻"]);
 assert.deepEqual(trials.tlb.run([trials.tlb.answer].flat()).plot.rows.map(r=>r[2]),["3回","2回"]);
 assert.deepEqual(trials.cache.run([trials.cache.answer].flat()).plot.rows.map(r=>r[2]),["4刻","3刻"]);
 assert.deepEqual(trials.mitigation.run([trials.mitigation.answer].flat()).plot.rows.map(r=>r[0]),["モードや実行する作業の切替え","作業の再開","Spectre対策"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-measure-the-cost-of-crossing-the-gate';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='inside-the-operating-system')?.available.includes(id)??false;
 assert.equal(visible(["workshop-let-the-bell-return-the-work"]),false);
 assert.equal(visible(["workshop-return-the-ledger-through-the-gate"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopMeasureTheCostOfCrossingTheGateTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-measure-the-cost-of-crossing-the-gate";
 const trials=[[[["run"],"全体 50刻"],[["batch:grouped","run"],"全体 38刻"]],[[["next","next","next","next","next","run"],"控えを調べ直した回数 3回"],[["tagged","next","next","next","next","next","run"],"控えを調べ直した回数 2回"]],[[["run"],"二人が終わるまで 4刻"],[["second:1","run"],"二人が終わるまで 3刻"]],[[["run"],"確認にかかった時間 2刻"],[["work:swaps","run"],"確認にかかった時間 8刻"],[["bench:quick","run"],"確認にかかった時間 4刻"]]];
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
