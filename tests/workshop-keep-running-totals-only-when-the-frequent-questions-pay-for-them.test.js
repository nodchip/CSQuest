import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {prefixTimeSpaceTradeoff} from '../src/workshop-keep-running-totals-only-when-the-frequent-questions-pay-for-them.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=prefixTimeSpaceTradeoff;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2]);
 assert.deepEqual(trials.sums.run([trials.sums.answer].flat()).plot.rows.map(r=>r[1]),["0","3、5、9、10、16","四日目まで10から、一日目まで3を引く"]);
 assert.deepEqual(trials.before.run([trials.before.answer].flat()).plot.rows.map(r=>r[2]),["範囲を一つずつ足す","二つの位置から差を取る"]);
 assert.deepEqual(trials.update.run([trials.update.answer].flat()).plot.rows.map(r=>r[1]),["一つを更新","三日目から後の三つに影響","読み出す回数と、変える回数が判断に影響"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-keep-running-totals-only-when-the-frequent-questions-pay-for-them';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='choose-a-strategy-that-fits-the-problem')?.available.includes(id)??false;
 assert.equal(visible(["workshop-rearrange-the-list-before-looking-for-matches"]),false);
 assert.equal(visible(["workshop-use-a-known-solution-to-answer-a-different-question"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(prefixTimeSpaceTradeoff).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-keep-running-totals-only-when-the-frequent-questions-pay-for-them";
 const trials=[[[["run"],"その日だけの合計 7"],[["range:late","run"],"その日だけの合計 11"],[["range:first","run"],"その日だけの合計 5"]],[[["run"],"支度と読む仕事の合計 3"],[["method:totals","run"],"支度と読む仕事の合計 7"],[["order:8","run"],"支度と読む仕事の合計 21"],[["method:row","run"],"支度と読む仕事の合計 24"]],[[["run"],"帳面で出した合計 7"],[["state:new","run"],"書き直した合計の欄 3、帳面で出した合計 10"]]];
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
