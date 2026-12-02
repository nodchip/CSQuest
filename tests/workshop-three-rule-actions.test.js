import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopThreeRuleActionsTrials} from '../src/workshop-three-rule-actions.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopThreeRuleActionsTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2]);
 assert.deepEqual(trials.expression.run([trials.expression.answer].flat()).plot.rows.map(r=>r[2]),["一致しない。左は加算の形、右は整数","6","条件が成り立つ"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-three-rule-actions';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='advanced-constructs')?.available.includes(id)??false;
 assert.equal(visible(["workshop-reviewed-suggestions"]),false);
 assert.equal(visible(["workshop-copper-route","workshop-compiler-checks"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(workshopThreeRuleActionsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-three-rule-actions";
 const trials=[[[["run"],"読んだ品名 灯り、読んだ数 4"],[["card:map","run"],"読んだ品名 地図、読んだ数 2"],[["card:torn","run"],"札の形 荷の数が見つからない"]],[[["run"],"形の照合 一致しない"],[["operation:calculate","run"],"計算した答え 6"],[["operation:confirm","run"],"答えは6 はい"]],[[["run"],"帳面へ進む はい"],[["amount:five","run"],"帳面へ進む いいえ、書かれた数 5"]]];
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
