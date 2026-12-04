import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopMachineTraysTrials} from '../src/workshop-machine-trays.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopMachineTraysTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.call.run([0]).plot.rows.map(r=>r[2]),['2','2 → 1','2 → 1 → 0','2 → 1','2','空']);
 assert.equal(trials.execution.run([2]).plot.rows.filter(r=>r[0]==='2').length,2);
 assert.deepEqual(trials.lifetime.run([1]).plot.rows.map(r=>r.slice(1)),[['空','H','2'],['空','H','解放済み'],['空','なし','解放済み']]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-machine-trays';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='low-level-craft')?.available.includes(id)??false;
 assert.equal(visible(["workshop-tile-addresses"]),false);
 assert.equal(visible(["workshop-travelling-code"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopMachineTraysTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-machine-trays";
 const trials=[[[["box","wall","test","run"],"置き場所を見直すもの"],[["storage","rule","book","task","tray","tag","wall","test","run"],"置き場所を見直すもの なし"]],[[["call","increment","call","increment","call","run"],"重なった作業枠 2 → 1 → 0"],[["return","run"],"重なった作業枠 2 → 1"],[["return","return","run"],"重なった作業枠 なし"]],[[["step","step","step","run"],"数の箱 1"],[["step","step","run"],"数の箱 2"],[["step","step","run"],"重なった作業枠 2 → 1"]],[[["inspect","run"],"棚の案内札 数の箱を指す、数の箱 2"],[["free","run"],"棚の案内札 片づけた箱を指したまま"],[["judge:dangling","clear","run"],"棚の案内札 なし、数の箱 片づけ済み"]]];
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
