import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopOneStateFromManyTrailsTrials} from '../src/workshop-one-state-from-many-trails.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopOneStateFromManyTrailsTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2,0]);
 assert.deepEqual(trials.branching.run([trials.branching.answer].flat()).plot.rows.map(r=>r[1]),["始へ戻る、または赤へ進む","行き先なし","行き先なし"]);
 assert.deepEqual(trials.deterministic.run([trials.deterministic.answer].flat()).plot.rows.map(r=>r[2]),["始","始・終","始"]);
 assert.deepEqual(trials.sequences.run([trials.sequences.answer].flat()).plot.rows.map(r=>r[3]),["受理しない","受理","受理","受理しない","受理","受理しない"]);
 assert.deepEqual(trials.checks.run([trials.checks.answer].flat()).plot.rows.map(r=>r[1]),["127","31","0"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-one-state-from-many-trails';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='clock-state-and-work')?.available.includes(id)??false;
 assert.equal(visible(["workshop-a-clock-to-keep-bits"]),false);
 assert.equal(visible(["workshop-gate-through-one-shift"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopOneStateFromManyTrailsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-one-state-from-many-trails";
 const trials=[[[["red","run"],"入口・赤の間"],[["blue","run"],"入口・門"]],[[["run"],"不足 門"],[["toggle","run"],"不足 なし"]],[[["red","blue","run"],"門が開く"],[["red","run"],"門は閉じる"]],[[["run"],"試した列 127"],[["rule:fixed","run"],"判定の違い 0"]]];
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
