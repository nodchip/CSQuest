import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopLanternFactsTrials} from '../src/workshop-lantern-facts.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopLanternFactsTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2]);
 assert.deepEqual(trials.rule.run([0]).plot.rows.map(r=>r[4]),['はい','いいえ','いいえ']);
 assert.deepEqual(trials.update.run([2]).plot.rows.map(r=>r.slice(1)),[['橋、森','橋、森','橋'],['森','橋、森','橋'],['森','森','なし']]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-lantern-facts';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='logic-rules')?.available.includes(id)??false;
 assert.equal(visible(["workshop-reused-records"]),false);
 assert.equal(visible(["workshop-rules-as-input"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(workshopLanternFactsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-lantern-facts";
 const trials=[[[["inspect","run"],"帳面に写した場所 橋、森"],[["bridge","inspect","run"],"帳面に写した場所 森"]],[[["lit","run"],"通れると案内する場所 橋、森"],[["permit","run"],"通れると案内する場所 橋、門"],[["all","run"],"通れると案内する場所 橋"]],[[["bridge","ask","run"],"通れると案内された場所 橋"],[["publish","ask","run"],"通れると案内された場所 なし"]]];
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
