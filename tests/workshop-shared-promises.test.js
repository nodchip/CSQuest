import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopSharedPromisesTrials} from '../src/workshop-shared-promises.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopSharedPromisesTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.abstract.run([1]).plot.rows.map(r=>r.slice(1)),[['作成できる','4','鈴を鳴らす'],['作成できる','6','鈴なし'],['TypeError','—','—']]);
 assert.deepEqual(trials.trait.run([2]).plot.rows.map(r=>r[2]),['4','6','E0046']);
 assert.deepEqual(trials.names.run([1]).plot.rows.map(r=>r[2]),['E0034','4','9','6']);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-shared-promises';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='object-design')?.available.includes(id)??false;
 assert.equal(visible(["workshop-three-styles","workshop-named-methods"]),false);
 assert.equal(visible(["workshop-inherited-tools"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopSharedPromisesTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
