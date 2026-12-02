import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopTwoStepClausesTrials} from '../src/workshop-two-step-clauses.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopTwoStepClausesTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.proof.run([0]).plot.rows.map(r=>r[3]),['門','広場']);
 assert.deepEqual(trials.alternative.run([2]).plot.rows,[['水車','門、広場','なし','門、広場'],['塔','なし','門','門']]);
 const rows=trials.truth.run([1]).plot.rows;
 assert.equal(rows.length,8);
 assert.ok(rows.every(r=>r[3]===r[4]));
 assert.deepEqual(rows.filter(r=>r[3]==='偽'),[['真','真','偽','偽','偽']]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-two-step-clauses';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='logic-rules')?.available.includes(id)??false;
 assert.equal(visible(["workshop-waiting-equations"]),false);
 assert.equal(visible(["workshop-spirits-and-properties"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopTwoStepClausesTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-two-step-clauses";
 const trials=[[[["second:forest","run"],"継ぎ目が違うのでつながらない"],[["second:bridge","run"],"門に着いた"]],[[["run"],"橋 → 門"],[["middle:forest","run"],"森から門へ一歩では行けない"],[["to:market","run"],"森 → 広場"]],[[["run"],"決まりに合う行き先 門、広場"],[["from:tower","run"],"近道で行ける先 門"],[["rule:both","run"],"決まりに合う行き先 なし"]],[[["second:yes","run"],"決まりを守っている"],[["first:yes","run"],"印が必要なのに出ていない"],[["mark:yes","run"],"決まりを守っている"]]];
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
