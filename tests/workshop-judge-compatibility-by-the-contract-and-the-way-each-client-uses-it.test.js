import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {relationalCompatibilityOfReservationClients} from '../src/workshop-judge-compatibility-by-the-contract-and-the-way-each-client-uses-it.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=relationalCompatibilityOfReservationClients;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["指定した欄が残れば新しい欄を無視","追加だけでも読めない可能性","順を変えると別の便を選ぶ"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["以前も案内した一覧の欄と扱い方","記録と、実際の道具が必要とする順と値","旧来の返し方を保つか、別の版と切替を案内するか"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-judge-compatibility-by-the-contract-and-the-way-each-client-uses-it';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-se-refactoring')?.available.includes(id)??false;
 assert.equal(visible(["workshop-verify-a-ferry-guide-against-its-interface-and-validate-it-by-following-it"]),false);
 assert.equal(visible(["workshop-find-an-undocumented-ordering-assumption-before-changing-a-list"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(relationalCompatibilityOfReservationClients).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-judge-compatibility-by-the-contract-and-the-way-each-client-uses-it";
 const trials=[[[["run"],"4番の便。13時"],[["version:fields","run"],"4番の便。13時"],[["reader:fixed","run"],"三欄になって読めない"],[["version:usual","reader:first","run"],"4番の便。13時"],[["version:early","run"],"8番の便。9時"]],[[["run"],"三欄になって読めない"],[["rule:opt","run"],"今までの二欄"],[["reader:byId","run"],"窓口から渡す一覧 三欄"]]];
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
