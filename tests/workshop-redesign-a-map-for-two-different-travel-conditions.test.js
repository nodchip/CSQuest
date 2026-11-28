import test from 'node:test';
import assert from 'node:assert/strict';
import {redesignMapForDifferentNeeds} from '../src/workshop-redesign-a-map-for-two-different-travel-conditions.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=redesignMapForDifferentNeeds;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["利用できる道を選ぶ","迂回路を確認する"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[2]),["正しい道を選べたか","誤って隣の札を開いた回数"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-redesign-a-map-for-two-different-travel-conditions';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-hci-user')?.available.includes(id)??false;
 assert.equal(visible(["workshop-compare-reach-and-target-size-at-a-trail-control"]),false);
 assert.equal(visible(["workshop-design-for-resumption-and-review-a-default-choice"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(redesignMapForDifferentNeeds).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
