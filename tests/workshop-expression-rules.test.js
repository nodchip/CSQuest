import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopExpressionRulesTrials} from '../src/workshop-expression-rules.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopExpressionRulesTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2,0]);
 assert.deepEqual(trials.precedence.run([trials.precedence.answer].flat()).plot.rows.map(r=>r[2]),["14","20"]);
 assert.deepEqual(trials.associativity.run([trials.associativity.answer].flat()).plot.rows.map(r=>r[2]),["1","3"]);
 assert.deepEqual(trials.evaluation.run([trials.evaluation.answer].flat()).plot.rows.map(r=>r[1]),["2 → 3 → 4","3 × 4","14","-1","0"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-expression-rules';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='language-choices')?.available.includes(id)??false;
 assert.equal(visible(["workshop-consistent-defaults"]),false);
 assert.equal(visible(["workshop-defined-rounds"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopExpressionRulesTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-expression-rules";
 const trials=[[[["run"],"答え 14"],[["group:add","run"],"答え 20"]],[[["run"],"答え 1"],[["group:right","run"],"答え 3"]],[[["run"],"読んだ順 2 → 3 → 4、先にまとめた計算 3 × 4"],[["group:add","run"],"読んだ順 2 → 3 → 4、先にまとめた計算 2 + 3"]],[[["run"],"差 -1"],[["order:grow","run"],"差 0"]]];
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
