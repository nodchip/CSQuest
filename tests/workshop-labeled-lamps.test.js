import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopLabeledLampsTrials} from '../src/workshop-labeled-lamps.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopLabeledLampsTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,2,0]);
 assert.deepEqual(trials.access.run([1]).plot.rows.map(r=>r.slice(1)),[['成功','Lamp'],['CS1061','—'],['成功','Adjust']]);
 assert.deepEqual(trials.calls.run([2]).plot.rows.map(r=>r[2]),['Lamp','Tool stamp','Lamp stamp']);
 assert.deepEqual(trials.storage.run([0]).plot.rows.map(r=>r[2]),['3','4','2','CS0176']);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-labeled-lamps';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='object-design')?.available.includes(id)??false;
 assert.equal(visible(["workshop-inherited-tools"]),false);
 assert.equal(visible(["workshop-shared-promises"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(workshopLabeledLampsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-labeled-lamps";
 const trials=[[[["adjust","run"],"この札では明るさの調整を頼めない"],[["lamp","adjust","run"],"明るさを調整できた"]],[[["display","run"],"灯りの名乗り"],[["stamp","run"],"道具の印"],[["lamp","stamp","run"],"灯りの印"]],[[["tag","run"],"札に台数の欄はない"],[["raise","run"],"西の明るさ 3、東の明るさ 4"],[["ledger","run"],"作った台数 2"]]];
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
