import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopCountedVectorsTrials} from '../src/workshop-counted-vectors.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopCountedVectorsTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1,0]);
 assert.deepEqual(trials.pi.run([1]).plot.rows.map(r=>r[2]),['列(0)','列(2)','列(3)']);
 assert.deepEqual(trials.sigma.run([0]).plot.rows.map(r=>r[2]),['0と列(0)','2と列(2)','長さが違うため拒む']);
 assert.deepEqual(trials.append.run([2]).plot.rows.map(r=>r[1]),['列(1)','列(3)','列(5)']);
 assert.deepEqual(trials.index.run([1]).plot.rows.map(r=>r[2]),['位置が範囲外','月を取り出す','星を取り出す','位置が範囲外']);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-counted-vectors';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='propositions-and-types')?.available.includes(id)??false;
 assert.equal(visible(["workshop-type-equations"]),false);
 assert.equal(visible(["workshop-proofs-as-tools"]),true);
 assert.equal(newEntrances[id].scenarios.length,5);
 Object.values(workshopCountedVectorsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
