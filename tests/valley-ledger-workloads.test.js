import test from 'node:test';
import assert from 'node:assert/strict';
import {valleyLedgerWorkloadsTrials} from '../src/valley-ledger-workloads.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {valleyQuestGroups} from '../src/valley-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=valleyLedgerWorkloadsTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2,0,1]);
 const rows=trials.changes.run([1]).plot.rows;
 assert.deepEqual(rows.map(r=>r.slice(3)),[[3,10,10],[3,11,10],[5,13,10],[4,12,10],[4,12,12]]);
 assert.deepEqual(trials.products.run([0]).plot.rows.map(row=>row[3]),['2（文字）','Bの束数を4へ変更','2行に展開']);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='valley-ledger-workloads';
 const visible=done=>unlockedQuestGroups(valleyQuestGroups(done,true),questGroupPlans.valley,done).find(group=>group.id==='working-ledgers')?.available.includes(id)??false;
 assert.equal(visible(["valley-parcel-indexes"]),false);
 assert.equal(visible(["valley-parcel-indexes","valley-mapped-parcels"]),true);
 assert.equal(newEntrances[id].scenarios.length,5);
 Object.values(valleyLedgerWorkloadsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
