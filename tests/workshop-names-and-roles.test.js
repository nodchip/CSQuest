import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopNamesAndRolesTrials} from '../src/workshop-names-and-roles.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopNamesAndRolesTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.compatibility.run([trials.compatibility.answer].flat()).plot.rows.map(r=>r[1]),["primary","replica","primary","replica","受け付けない"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-names-and-roles';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='inclusive-languages')?.available.includes(id)??false;
 assert.equal(visible(["workshop-languages-and-reading-tools"]),false);
 assert.equal(visible(["workshop-readable-structure-and-formats"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopNamesAndRolesTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-names-and-roles";
 const trials=[[[["run"],"古い控えから読んだ仕事 台帳を更新する"],[["card:copy","run"],"古い控えから読んだ仕事 写しを受け取る"]],[[["run"],"二枚の札 更新元、写しを持つ係"],[["job:device","run"],"二枚の札 指示する係、指示を受ける道具"]],[[["run"],"新しく書いた名前 更新元"],[["card:copy","run"],"新しく書いた名前 写しを持つ係"]],[[["run"],"使える記録 いいえ"],[["card:known","run"],"使える記録 はい"]]];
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
