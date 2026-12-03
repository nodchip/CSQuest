import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopNullableLanternsTrials} from '../src/workshop-nullable-lanterns.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopNullableLanternsTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2,0]);
 assert.deepEqual(trials.flow.run([0]).plot.rows.map(r=>r[3]),['CS8602','なし','CS8602','なし']);
 assert.deepEqual(trials.verify.run([2]).plot.rows.map(r=>r.slice(1)),[
  ['false','満たす','この用例は警告なし'],['true','満たさない','この用例は警告なし'],
 ]);
 assert.deepEqual(trials.runtime.run([0]).plot.rows,[['null','0','空の灯りの油は読めない'],['油 0','0','0'],['油 2','2','2']]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-nullable-lanterns';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='programs-as-data')?.available.includes(id)??false;
 assert.equal(visible(["workshop-lantern-meanings"]),false);
 assert.equal(visible(["workshop-attribute-trees"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopNullableLanternsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-nullable-lanterns";
 const trials=[[[["run"],"台に灯がない"],[["rule:check","run"],"油を読まずに戻る"],[["place:full","run"],"油の数が読める"]],[[["run"],"もう一度台を見よう"],[["promise:yes","run"],"「はい」の返事の時だけ"],[["promise:all","run"],"灯があることにはできない"]],[[["run"],"台に灯がない時の返事 いいえ"],[["method:bad","run"],"満たさない"]],[[["run"],"灯がなくて読めない"],[["case:dry","run"],"油がなく、仕事を始めない"],[["case:filled","run"],"先に「はい」と答える係 2を読む"]]];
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
