import test from 'node:test';
import assert from 'node:assert/strict';
import {exponentialSearchAndBounds} from '../src/workshop-stop-exploring-a-branch-that-cannot-improve-the-answer.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=exponentialSearchAndBounds;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2]);
 assert.deepEqual(trials.invalid.run([trials.invalid.answer].flat()).plot.rows.map(r=>r[2]),["残りを入れるか選ぶ","まだ条件内","5以内に戻らない"]);
 assert.deepEqual(trials.bound.run([trials.bound.answer].flat()).plot.rows.map(r=>r[2]),["少なくとも3","10より長い","通れる最良の道だけが必要"]);
 assert.deepEqual(trials.priority.run([trials.priority.answer].flat()).plot.rows.map(r=>r[3]),["7","9","条件を決める"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-stop-exploring-a-branch-that-cannot-improve-the-answer';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='choose-a-strategy-that-fits-the-problem')?.available.includes(id)??false;
 assert.equal(visible(["workshop-use-a-known-solution-to-answer-a-different-question"]),false);
 assert.equal(visible(["workshop-keep-running-totals-only-when-the-frequent-questions-pay-for-them"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(exponentialSearchAndBounds).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
