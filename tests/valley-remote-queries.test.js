import test from 'node:test';
import assert from 'node:assert/strict';
import {valleyRemoteQueriesTrials} from '../src/valley-remote-queries.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {valleyQuestGroups} from '../src/valley-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=valleyRemoteQueriesTrials;
 assert.deepEqual(trials.place.run([1]).plot.rows,[['K1','西','西'],['K2','東','西'],['K3','西','東'],['K4','東','東']]);
 assert.deepEqual(trials.connect.run([1,2,3]).plot.rows.map(row=>row[1]),['方式が違い未取得','6束','停止中で未取得']);
 assert.equal(trials.connect.run([3,1,2]).ok,true);
 assert.equal(trials.connect.run([0,1,2,3]).ok,false);
 assert.equal(trials.order.run([1,0,3,2]).ok,true);
 assert.equal(trials.order.run([1,3,0,2]).ok,false);
 assert.deepEqual(trials.cost.run([0]).plot.rows.map(row=>row.slice(2)),[['6 個','3 行'],['4 個','3 行'],['6 個','6 行'],['12 個','6 行']]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='valley-remote-queries';
 const visible=done=>unlockedQuestGroups(valleyQuestGroups(done,true),questGroupPlans.valley,done).find(group=>group.id==='remote-queries')?.available.includes(id)??false;
 assert.equal(visible(["valley-cloud-ledgers"]),false);
 assert.equal(visible(["valley-database-pipeline","valley-record-lifecycle","valley-ledger-benefits","valley-cloud-ledgers","valley-stream-ledger"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(valleyRemoteQueriesTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
