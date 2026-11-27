import test from 'node:test';
import assert from 'node:assert/strict';
import {valleyTransactionStampsTrials} from '../src/valley-transaction-stamps.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {valleyQuestGroups} from '../src/valley-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=valleyTransactionStampsTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,2,0,1]);
 assert.deepEqual(trials.verify.run([1]).plot.rows.map(row=>row.slice(1)),[['確定','確定','確定',1],['競合','確定','確定',0],['競合','確定','在庫不足',0]]);
 assert.deepEqual(trials.stamp.run([0]).plot.rows.map(row=>row.slice(3)),[['中止',20,0],['中止',0,20],['中止',0,20],['許可',20,20]]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='valley-transaction-stamps';
 const visible=done=>unlockedQuestGroups(valleyQuestGroups(done,true),questGroupPlans.valley,done).find(group=>group.id==='concurrent-orders')?.available.includes(id)??false;
 assert.equal(visible(["valley-before-page"]),false);
 assert.equal(visible(["valley-before-page","valley-recovery-twice"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(valleyTransactionStampsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
