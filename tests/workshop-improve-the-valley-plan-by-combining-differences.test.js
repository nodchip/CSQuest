import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {differentialEvolutionGenerations} from '../src/workshop-improve-the-valley-plan-by-combining-differences.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=differentialEvolutionGenerations;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2]);
 assert.deepEqual(trials.donor.run([trials.donor.answer].flat()).plot.rows.map(r=>r[1]),["（3, 2）","（1, 1）、（2, 0）、（0, 2）","（2, 0）−（0, 2）の半分は（1, −1）"]);
 assert.deepEqual(trials.trial.run([trials.trial.answer].flat()).plot.rows.map(r=>r[2]),["13","8","8を採用"]);
 assert.deepEqual(trials.repeat.run([trials.repeat.answer].flat()).plot.rows.map(r=>r[1]),["2","1、1、0.0625、0.0625","置き換える前の候補から選ぶ"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-improve-the-valley-plan-by-combining-differences';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='represent-and-work-with-the-workshops-records')?.available.includes(id)??false;
 assert.equal(visible(["workshop-choose-the-quantum-method-that-matches-the-puzzle"]),false);
 assert.equal(visible(["workshop-combine-the-two-small-patterns-into-one-spectrum"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(differentialEvolutionGenerations).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-improve-the-valley-plan-by-combining-differences";
 const trials=[[[["forward","run"],"新しい案 2、0"],[["back","run"],"新しい案 0、2"]],[[["spacing","compare","run"],"試した案の点 9"],[["width","compare","run"],"試した案の点 8"]],[[["first","simulate","run"],"進めた回数 4回"],[["repeat","run"],"同じ順のやり直し 一致"],[["second","simulate","run"],"選ぶ順 川辺の順"]]];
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
