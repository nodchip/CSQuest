import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopOrderedCraftsTrials} from '../src/workshop-ordered-crafts.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopOrderedCraftsTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.access.run([1]).plot.rows.slice(0,3).map(r=>r.slice(3)),[['待つ','—'],['実行','4'],['実行','3']]);
 assert.deepEqual(trials.dependency.run([0]).plot.rows.map(r=>r[3]),['なし','加熱','なし']);
 assert.deepEqual(trials.effects.run([2]).plot.rows.map(r=>r.slice(2)),[['5','5','同じ'],['8','4','異なる'],['1 と 4','1 と 4','同じ']]);
 assert.deepEqual(trials.control.run([1]).plot.rows.map(r=>r.slice(2)),[['1','届けない'],['1、2','届けない'],['1、2','届ける']]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-ordered-crafts';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='parallel-work')?.available.includes(id)??false;
 assert.equal(visible(["workshop-shared-mailbox","workshop-guest-machines"]),false);
 assert.equal(visible(["workshop-shared-counter"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopOrderedCraftsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
