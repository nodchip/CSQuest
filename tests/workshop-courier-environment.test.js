import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopCourierEnvironmentTrials} from '../src/workshop-courier-environment.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopCourierEnvironmentTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2]);
 assert.deepEqual(trials.inheritance.run([1]).plot.rows.map(r=>r.slice(1)),[['amber','hidden','amber','未設定'],['amber','hidden','blue','未設定'],['amber','hidden','green','未設定']]);
 assert.deepEqual(trials.empty.run([2]).plot.rows.map(r=>r.slice(1)),[['空','空','代わりの値'],['未設定','代わりの値','代わりの値']]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-courier-environment';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='script-tools')?.available.includes(id)??false;
 assert.equal(visible(["workshop-starting-tools","workshop-exchanged-tiles"]),false);
 assert.equal(visible(["workshop-pipe-status"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(workshopCourierEnvironmentTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-courier-environment";
 const trials=[[[["color","run"],"配達員の覚え書き 札がない"],[["both","run"],"配達員の覚え書き 帰ったら届け先を記す"]],[[["blue","run"],"第一便の色の札 青"],[["green","run"],"第一便の色の札 緑"],[["next","run"],"第二便の色の札 琥珀色"]],[[["test","run"],"配達員が読んだ指定 色の指定が空欄"],[["absent","test","run"],"配達員が読んだ指定 琥珀色"],[["blank","either","test","run"],"配達員が読んだ指定 琥珀色"]]];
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
