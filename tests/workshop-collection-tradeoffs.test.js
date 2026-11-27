import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopCollectionTradeoffsTrials} from '../src/workshop-collection-tradeoffs.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopCollectionTradeoffsTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2,0]);
 assert.deepEqual(trials.trace.run([0]).plot.rows.map(r=>r[3]),['残す','残す','候補','候補','候補']);
 assert.match(trials.strategies.run([1]).plot.rows[0][1],/B は 1、C は 1/);
 assert.deepEqual(trials.costs.run([2]).plot.rows.map(r=>r.slice(1,3)),[['7','7'],['7','2 ／ 2 ／ 2 ／ 1']]);
 assert.match(trials.limits.run([0]).plot.rows[1][2],/方式に従う/);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-collection-tradeoffs';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='machine-workshop')?.available.includes(id)??false;
 assert.equal(visible(["workshop-runtime-holders"]),false);
 assert.equal(visible(["workshop-compiler-checks"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopCollectionTradeoffsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
