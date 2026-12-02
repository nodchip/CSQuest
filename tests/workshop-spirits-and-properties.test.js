import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopSpiritsAndPropertiesTrials} from '../src/workshop-spirits-and-properties.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopSpiritsAndPropertiesTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.individual.run([1]).plot.rows.map(r=>r.slice(1)),[['アオ','真'],['アオ','偽'],['アオ、ビオ','真']]);
 assert.deepEqual(trials.higher.run([0]).plot.rows,[['偽','偽','偽'],['真','偽','真'],['偽','真','偽'],['真','真','偽']]);
 assert.deepEqual(trials.connect.run([2]).plot.rows.map(r=>r.slice(3)),[['真','真','偽'],['偽','真','真']]);
 assert.deepEqual(trials.scope.run([1]).plot.rows.map(r=>r[2]),['真','偽']);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-spirits-and-properties';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='logic-rules')?.available.includes(id)??false;
 assert.equal(visible(["workshop-three-styles"]),false);
 assert.equal(visible(["workshop-three-styles","workshop-waiting-equations"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopSpiritsAndPropertiesTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-spirits-and-properties";
 const trials=[[[["run"],"門の判定 通れる"],[["scope:all","run"],"門の判定 通れない"]],[[["run"],"門を通れる精霊 なし"],[["a:yes","run"],"アオだけが通れたか 通れた"],[["a:no","b:yes","run"],"門を通れる精霊 ビオ"],[["a:yes","run"],"門を通れる精霊 アオ、ビオ"]],[[["run"],"門を通れる精霊 アオ"],[["rule:either","run"],"門を通れる精霊 アオ、ビオ"],[["rule:noBlue","run"],"門を通れる精霊 ビオ"]],[[["run"],"案内できた精霊 アオ"],[["a:B","b:B","run"],"案内できた精霊 ビオ"],[["a:A","run"],"案内できた精霊 アオ、ビオ"]]];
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
