import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopPatternedNoticesTrials} from '../src/workshop-patterned-notices.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopPatternedNoticesTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.match.run([1]).plot.rows.map(r=>r[3]),['残す','残す','残す','残す','除く','除く','除く']);
 assert.deepEqual(trials.order.run([0]).plot.rows.map(r=>r[2]),['A02:blue','A02:blue','A12:blue','B05:amber']);
 assert.deepEqual(trials.totals.run([2]).plot.rows.map(r=>r.slice(0,2)),[['blue','3'],['amber','1']]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-patterned-notices';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='script-tools')?.available.includes(id)??false;
 assert.equal(visible(["workshop-courier-environment"]),false);
 assert.equal(visible(["workshop-archive-streams"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopPatternedNoticesTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-patterned-notices";
 const trials=[[[["prefix:on","run"],"受け取った札 6枚"],[["digits:on","color:on","run"],"受け取った札 4枚"]],[[["run"],"番号と色 A12（青）、B05（琥珀）、A02（青）、A02（青）"],[["way:one","run"],"札の枚数 3枚"],[["way:ordered","run"],"番号と色 A02（青）、A02（青）、A12（青）、B05（琥珀）"]],[[["run"],"A02 2枚"],[["view:colors","run"],"青 3枚、琥珀 1枚"]],[[["run"],"外した札 3枚"],[["kind:order","run"],"配る順 A02（青）、A02（青）"],[["kind:colors","run"],"青 3枚"],[["set:removed","run"],"青 2枚"]]];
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
