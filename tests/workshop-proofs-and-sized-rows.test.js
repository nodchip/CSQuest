import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopProofsAndSizedRowsTrials} from '../src/workshop-proofs-and-sized-rows.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopProofsAndSizedRowsTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2,1,0]);
 assert.deepEqual(trials.lengths.run([trials.lengths.answer].flat()).plot.rows.map(r=>r[1]),["長さ0の列","長さ2の列","長さ3の列"]);
 assert.deepEqual(trials.packageRows.run([trials.packageRows.answer].flat()).plot.rows.map(r=>r[2]),["組にできる","長さが合わない","組にできる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-proofs-and-sized-rows';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='formal-rules')?.available.includes(id)??false;
 assert.equal(visible(["workshop-induction-through-trees"]),false);
 assert.equal(visible(["workshop-types-along-a-step"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopProofsAndSizedRowsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
