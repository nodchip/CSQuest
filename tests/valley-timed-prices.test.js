import test from 'node:test';
import assert from 'node:assert/strict';
import {valleyTimedPricesTrials} from '../src/valley-timed-prices.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {valleyQuestGroups} from '../src/valley-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=valleyTimedPricesTrials;
 assert.deepEqual(Object.values(trials).map(trial=>trial.answer),[2,0,1,2]);
 assert.deepEqual(trials.atTime.run([2]).plot.rows,[['A',1,'なし',2],['B',2,'なし',2],['C',4,'なし',3],['D',2,'なし',2]]);
 assert.deepEqual(trials.buckets.run([0]).plot.rows,[['0以上3未満',6,12],['3以上6未満',4,12]]);
 assert.deepEqual(trials.window.run([1]).plot.rows,[['A',1,2,2],['B',2,3,5],['D',2,1,6],['C',4,4,10]]);
 assert.deepEqual(trials.merge.run([2]).plot.rows,[['A',10,12,'更新',12],['B',3,'なし','変更なし',3],['C','なし',7,'追加',7]]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='valley-timed-prices';
 const visible=done=>unlockedQuestGroups(valleyQuestGroups(done,true),questGroupPlans.valley,done).find(group=>group.id==='ledgers-in-time')?.available.includes(id)??false;
 assert.equal(visible(["valley-spreadsheet-supplies"]),false);
 assert.equal(visible(["valley-spreadsheet-supplies","valley-object-requests"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(valleyTimedPricesTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
