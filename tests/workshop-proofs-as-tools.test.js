import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopProofsAsToolsTrials} from '../src/workshop-proofs-as-tools.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopProofsAsToolsTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1,0]);
 assert.deepEqual(trials.implication.run([1]).plot.rows.map(r=>r[3]),['完成','完成','完成','完成','完成']);
 assert.deepEqual(trials.either.run([1]).plot.rows.map(r=>r[3]),['完成','未完成','未完成']);
 assert.match(trials.compose.run([0]).plot.rows[4][1],/かつ.*または/);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-proofs-as-tools';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='propositions-and-types')?.available.includes(id)??false;
 assert.equal(visible(["workshop-safe-transform"]),false);
 assert.equal(visible(["workshop-safe-transform","workshop-type-equations"]),true);
 assert.equal(newEntrances[id].scenarios.length,5);
 Object.values(workshopProofsAsToolsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
