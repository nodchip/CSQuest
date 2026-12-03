import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopMatchingToolsTrials} from '../src/workshop-matching-tools.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopMatchingToolsTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2,1,0]);
 assert.deepEqual(trials.shapes.run([0]).plot.rows.map(r=>r.slice(1)),[['はい','はい','はい','はい'],['いいえ','いいえ','はい','はい'],['はい','いいえ','はい','いいえ'],['いいえ','いいえ','いいえ','いいえ']]);
 const bags=trials.replace.run([1]).plot.rows;
 assert.equal(bags[1][1],'受け入れを拒む');
 assert.equal(bags[2][2],'受け入れた品を失う');
 assert.equal(bags[3][3],'預けた品を取り出せる');
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-matching-tools';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='compatible-tools')?.available.includes(id)??false;
 assert.equal(visible(["workshop-shared-pouch"]),false);
 assert.equal(visible(["workshop-shared-pouch","workshop-lamp-dispatch"]),true);
 assert.equal(newEntrances[id].scenarios.length,5);
 Object.values(workshopMatchingToolsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-matching-tools";
 const trials=[[[["run"],"同じ名前か はい"],[["map:scout","run"],"必要な二つの数はあるか はい"],[["map:map","run"],"同じ名前か いいえ、欄はそっくり同じか はい"],[["map:label","run"],"必要な二つの数はあるか いいえ"]],[[["run"],"台の返事 受け取る"],[["rule:nominal","run"],"台の返事 受け取らない"],[["map:scout","run"],"台の返事 受け取る"],[["rule:structural","map:label","run"],"台の返事 受け取らない"]],[[["run"],"同じ手順の約束を受け継いで"],[["lamp:declared","run"],"指定した使い方の約束"],[["lamp:matching","run"],"印を求める窓口では受け付けない"]],[[["run"],"受け取ったか 受け取った"],[["bag:strict","run"],"受け取ったか 受け取らない"],[["bag:wide","run"],"取り出せた石の数 0個"],[["amount:one","run"],"取り出せた石の数 1個"]],[[["run"],"あとで取り出せた数 1個"],[["bag:leaky","run"],"あとで取り出せた数 0個"],[["bag:wide","run"],"あとで取り出せた数 1個"]]];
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
