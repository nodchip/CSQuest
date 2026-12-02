import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopCheckedScriptsTrials} from '../src/workshop-checked-scripts.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopCheckedScriptsTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2]);
 assert.deepEqual(trials.modes.run([1]).plot.rows.map(r=>r[2]),['bridge 6、forest 1','bridge、forest']);
 assert.deepEqual(trials.failures.run([0]).plot.rows.map(r=>r.slice(1)),[['2','ファイルが見つからない','以前の確定結果'],['3','数字の形が不正','以前の確定結果'],['0','処理完了','空の集計'],['0','処理完了','bridge 6、forest 1']]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-checked-scripts';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='script-tools')?.available.includes(id)??false;
 assert.equal(visible(["workshop-archive-streams"]),false);
 assert.equal(visible(["workshop-patterned-notices"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(workshopCheckedScriptsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-checked-scripts";
 const trials=[[[["counts","run"],"新しい下書き 橋 6、森 1"],[["roster","run"],"新しい下書き 橋、森"]],[[["missing","run"],"帳面が見つからない"],[["invalid","run"],"個数を読めない行がある"],[["empty","run"],"掲示に使える結果 空の集計"],[["normal","run"],"掲示に使える結果 橋 6、森 1"]],[[["early","run"],"今の掲示 橋 2"],[["reset","review","post","run"],"今の掲示 以前の確定結果"],[["normal","review","post","run"],"今の掲示 橋 6、森 1"]]];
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
