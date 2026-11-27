import test from 'node:test';
import assert from 'node:assert/strict';
import {valleyProcedureCallsTrials} from '../src/valley-procedure-calls.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {valleyQuestGroups} from '../src/valley-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=valleyProcedureCallsTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2,1]);
 assert.deepEqual(trials.allowed.run([1]).plot.rows.map(row=>row[2]),['２束を届け、残り３束','在庫不足で届けず、残り５束','呼び出せず、残り５束','呼び出せず、残り５束']);
 assert.equal(trials.call.run([0]).plot.rows[1][1],'CALL reserve_herbs(2)');
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='valley-procedure-calls';
 const visible=done=>unlockedQuestGroups(valleyQuestGroups(done,true),questGroupPlans.valley,done).find(group=>group.id==='shared-procedures')?.available.includes(id)??false;
 assert.equal(visible(["valley-example-ledger"]),false);
 assert.equal(visible(["valley-example-ledger","valley-paths-and-links"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(valleyProcedureCallsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
