import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {parallelSatisfiabilityBranches} from '../src/workshop-split-the-guilds-logic-puzzle-into-two-cases.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=parallelSatisfiabilityBranches;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2]);
 assert.deepEqual(trials.branches.run([trials.branches.answer].flat()).plot.rows.map(r=>r[1]),["AかBの少なくとも一方を選ぶ","Aを選んだらCも選ぶ","Cは選ばない"]);
 assert.deepEqual(trials.results.run([trials.results.answer].flat()).plot.rows.map(r=>r[2]),["Cを選ぶ条件と、Cを選ばない条件が両方ある","BとCを調べる"]);
 assert.deepEqual(trials.logic.run([trials.logic.answer].flat()).plot.rows.map(r=>r[1]),["全条件を確認した一つの証拠で成功","二つの答えで共通に使う値が一致するか","探索の範囲全体を調べる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-split-the-guilds-logic-puzzle-into-two-cases';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='build-parallel-and-distributed-algorithms')?.available.includes(id)??false;
 assert.equal(visible(["workshop-mark-the-next-trail-frontier-without-counting-a-place-twice"]),false);
 assert.equal(visible(["workshop-share-the-edge-temperatures-before-the-next-tick"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(parallelSatisfiabilityBranches).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-split-the-guilds-logic-puzzle-into-two-cases";
 const trials=[[[["red","run"],"赤あり 4通り"],[["noRed","run"],"赤なし 4通り"]],[[["red","run"],"札の判定 もう一人の報告待ち"],[["noRed","run"],"合う組み合わせ 青"],[["noBlue","red","noRed","run"],"札の判定 両方調べたが見つからない"]],[[["white","test","run"],"荷を受け取る係 合わない"],[["plain","test","run"],"荷を出す係 合わない"]]];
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
