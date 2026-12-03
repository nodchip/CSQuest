import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopStoredStepsTrials} from '../src/workshop-stored-steps.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopStoredStepsTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2,0]);
 assert.deepEqual(trials.update.run([0]).plot.rows.map(r=>r.slice(1)),[
  ['4','4','共有','共有','0'],['4','4','共有','共有','1'],['2','4','別の枝','共有','2'],
 ]);
 assert.deepEqual(trials.partial.run([2]).plot.rows.map(r=>r.slice(1)),[
  ['9 ／ 5 ／ 9','8','なし'],['9 ／ 5 ／ 9','4','0 ／ 2 ／ 5 ／ 9 ／ 10'],
 ]);
 assert.deepEqual(trials.invalidation.run([0]).plot.rows.map(r=>r[1]),['9','12','12']);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-stored-steps';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='programs-as-data')?.available.includes(id)??false;
 assert.equal(visible(["workshop-binding-paths"]),false);
 assert.equal(visible(["workshop-shared-lanterns"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopStoredStepsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-stored-steps";
 const trials=[[[["run"],"古い帳面の東 4"],[["rule:shallow","run"],"東の頁 同じ頁を使う"],[["rule:path","run"],"古い帳面の東 2"]],[[["run"],"元の東の2が残ったか 書き替わった"],[["rule:path","run"],"元の東の2が残ったか 残った"]],[[["run"],"足した回数 3回"],[["rule:partial","run"],"足した回数 4回"],[["work:repeat","run"],"足した回数 4回"],[["rule:direct","run"],"足した回数 8回"]],[[["run"],"今の合計と合うか 合わない"],[["rule:new","run"],"渡した合計 12"]]];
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
