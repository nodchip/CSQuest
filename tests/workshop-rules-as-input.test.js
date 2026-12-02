import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopRulesAsInputTrials} from '../src/workshop-rules-as-input.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopRulesAsInputTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.higher.run([1]).plot.rows.map(r=>r[2]),['橋、門','橋、森']);
 assert.deepEqual(trials.constraints.run([0]).plot.rows.filter(r=>r[0]==='解'),[['解','1','4'],['解','2','3']]);
 assert.deepEqual(trials.induction.run([2]).plot.rows.slice(1).map(r=>r.slice(1)),[['4','通れる','3'],['4','通れない','2']]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-rules-as-input';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='logic-rules')?.available.includes(id)??false;
 assert.equal(visible(["workshop-stamped-routes"]),false);
 assert.equal(visible(["workshop-reused-records"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopRulesAsInputTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-rules-as-input";
 const trials=[[[["run"],"残った場所 橋、門"],[["rule:lit","run"],"残った場所 橋、森"]],[[["sum:yes","run"],"左の候補 1、2、3、4"],[["sum:no","order:yes","run"],"右の候補 2、3、4"],[["sum:yes","run"],"左1個と右4個、左2個と右3個"]],[[["run"],"手本と一致 1件 / 4件"],[["rule:memorized","run"],"手本と一致 4件 / 4件"],[["rule:two","run"],"手本と一致 4件 / 4件"],[["rule:memorized","cases:new","run"],"届けられないと判断"],[["rule:two","run"],"届けられると判断"]],[[["run"],"開かない"],[["permit:lit","stones:three","route:two","run"],"門 開いた"]]];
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
