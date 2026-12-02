import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopCheckedStockRulesTrials} from '../src/workshop-checked-stock-rules.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopCheckedStockRulesTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2]);
 assert.deepEqual(trials.results.run([trials.results.answer].flat()).plot.rows.map(r=>r[1]),["全条件を確認","事前条件の違反","事後条件の違反","不変条件の違反"]);
 assert.deepEqual(trials.results.run([trials.results.answer].flat()).plot.rows.map(r=>r[3]),["3","4","4","4"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-checked-stock-rules';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='advanced-constructs')?.available.includes(id)??false;
 assert.equal(visible(["workshop-modelled-machines"]),false);
 assert.equal(visible(["workshop-writing-as-pattern-or-rule"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(workshopCheckedStockRulesTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-checked-stock-rules";
 const trials=[[[["run"],"帳面に残った数 4"],[["amount:one","run"],"帳面に残った数 3"]],[[["run"],"計算から受けた数 5、帳面に残った数 4"],[["work:negative","run"],"計算から受けた数 -1、帳面に残った数 4"],[["work:normal","run"],"計算から受けた数 3、帳面に残った数 3"]],[[["run"],"点検 負の数が帳面に残った"],[["gate:check","run"],"点検 元の数を残した"],[["value:good","run"],"帳面に残った数 2"]]];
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
