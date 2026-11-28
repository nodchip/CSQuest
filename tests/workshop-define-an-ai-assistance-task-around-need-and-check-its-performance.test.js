import test from 'node:test';
import assert from 'node:assert/strict';
import {WorkshopReadinessProblem} from '../src/workshop-define-an-ai-assistance-task-around-need-and-check-its-performance.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=WorkshopReadinessProblem;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2,1]);
 assert.deepEqual(trials.target.run([trials.target.answer].flat()).plot.rows.map(r=>r[2]),["翌年の支払い","後で別に確認した支援の必要性"]);
 assert.deepEqual(trials.pipeline.run([trials.pipeline.answer].flat()).plot.rows.map(r=>r[2]),["後日の結果は入力から除く","期間と単位をそろえる","候補順位を人が調べられる形にする"]);
 assert.deepEqual(trials.check.run([trials.check.answer].flat()).plot.rows.map(r=>r[1]),["後で必要だと分かった人のうち、先に候補にできた人","候補にした人のうち、後で必要だと分かった人","同じ上限で、後の期間と集団別に比較"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-define-an-ai-assistance-task-around-need-and-check-its-performance';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-ai-social-effects')?.available.includes(id)??false;
 assert.equal(visible(["workshop-compare-statistical-digit-classifiers-on-the-same-held-out-tags"]),false);
 assert.equal(visible(["workshop-train-and-check-a-convolutional-network-on-written-digits"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(WorkshopReadinessProblem).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
