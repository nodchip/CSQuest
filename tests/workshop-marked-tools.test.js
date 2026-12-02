import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopMarkedToolsTrials} from '../src/workshop-marked-tools.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopMarkedToolsTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2]);
 assert.deepEqual(trials.marks.run([1]).plot.rows.map(r=>r.slice(2)),[['本体:write','記録:write → 本体:write'],['本体:repair','記録:repair → 本体:repair'],['本体:read','本体:read']]);
 assert.equal(trials.changes.run([2]).plot.rows[2][2],'記録なし');
 assert.equal(trials.alternatives.run([0]).plot.rows[2][0],'手順を整える作業台の道具');
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-marked-tools';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='aspect-tools')?.available.includes(id)??false;
 assert.equal(visible(["workshop-advice-paths"]),false);
 assert.equal(visible(["workshop-woven-records"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(workshopMarkedToolsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-marked-tools";
 const trials=[[[["run"],"仕事の順 帳面に書く"],[["entry:clerk","run"],"仕事の順 仕事の控えを残した → 帳面に書く"],[["tool:repair","run"],"仕事の順 仕事の控えを残した → 道具を直す"],[["tool:read","run"],"仕事の順 帳面を読む"]],[[["run"],"修理をすると 仕事の控えを残した"],[["mode:mark","run"],"修理をすると 仕事の控えを残した"],[["mode:drafted","run"],"修理をすると 道具を直す"],[["use:yes","run"],"修理をすると 仕事の控えを残した"]],[[["entry:clerk","run"],"帳面を読む 仕事の控えを残した"],[["scope:repair","entry:direct","run"],"道具を直す 道具を直す"],[["entry:clerk","run"],"道具を直す 仕事の控えを残した → 道具を直す、帳面を読む 帳面を読む"]]];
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
