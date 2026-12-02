import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {prepareWorkshopWorkers} from '../src/workshop-prepare-the-benches-before-calling-more-workers.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=prepareWorkshopWorkers;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2]);
 assert.deepEqual(trials.prepare.run([trials.prepare.answer].flat()).plot.rows.map(r=>r[2]),["2","3","開始時に宛先が必要"]);
 assert.deepEqual(trials.scale.run([trials.scale.answer].flat()).plot.rows.map(r=>r[1]),["15件","2人","係1人あたり5件以内","最大4人"]);
 assert.deepEqual(trials.settle.run([trials.settle.answer].flat()).plot.rows.map(r=>r[2]),["3","3","3"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-prepare-the-benches-before-calling-more-workers';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='split-and-coordinate-work-in-the-workshop')?.available.includes(id)??false;
 assert.equal(visible(["workshop-share-four-jobs-between-two-benches"]),false);
 assert.equal(visible(["workshop-send-the-count-to-another-workshop"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(prepareWorkshopWorkers).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-prepare-the-benches-before-calling-more-workers";
 const trials=[[[["more","more","more","route","try","run"],"計算席が2席、机が3台足りない"],[["less","try","run"],"二つの持ち場が仕事を始めた"]],[[["assign","run"],"一人あたり平均7.5件"],[["call","assign","run"],"到着前は一人あたり平均7.5件"],[["tick","assign","run"],"到着後は一人あたり平均5件"]],[[["quick","run"],"配置を2回変える計画"],[["steady","run"],"配置を0回変える計画"]]];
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
