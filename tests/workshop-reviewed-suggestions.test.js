import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopReviewedSuggestionsTrials} from '../src/workshop-reviewed-suggestions.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopReviewedSuggestionsTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[2,1,0]);
 const rows=trials.compare.run([1]).plot.rows;
 assert.deepEqual(rows[0].slice(2),['「lamp」、「path」','「␠lamp」、「␠」、「lamp␠」、「path」','「lamp」、「path」','「lamp」、「path」']);
 assert.deepEqual(rows[1].slice(2),['「path」、「lamp」','「path」、「lamp」','「path」、「lamp」','「lamp」、「path」']);
 assert.deepEqual(rows[2].slice(2),['なし','「␠」','なし','なし']);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-reviewed-suggestions';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='machine-code')?.available.includes(id)??false;
 assert.equal(visible(["workshop-agreed-call-slots"]),false);
 assert.equal(visible(["workshop-less-machine-work"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(workshopReviewedSuggestionsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
