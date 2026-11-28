import test from 'node:test';
import assert from 'node:assert/strict';
import {interactiveDataStorytelling} from '../src/workshop-build-a-data-backed-harbor-story-from-observations-sources-and-uncertainty.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=interactiveDataStorytelling;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["20便","10便","未記録は０件と扱わない"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["何を伝えるかと、条件の概要","記録の出所、範囲、比較する方法と図表","比べて分かったこと、分からないこと、条件を切り替える手掛かり"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-build-a-data-backed-harbor-story-from-observations-sources-and-uncertainty';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-spd-interactive')?.available.includes(id)??false;
 assert.equal(visible(["workshop-promote-an-interactive-data-check-to-an-automated-versioned-pipeline"]),false);
 assert.equal(visible(["workshop-switch-between-delay-counts-and-rates-to-explore-a-harbor-dataset"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(interactiveDataStorytelling).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
