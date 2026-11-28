import test from 'node:test';
import assert from 'node:assert/strict';
import {boundedAlphabetaCases} from '../src/workshop-prune-the-reply-that-cannot-change-the-game-choice.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=boundedAlphabetaCases;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2,1]);
 assert.deepEqual(trials.backUp.run([trials.backUp.answer].flat()).plot.rows.map(r=>r[2]),[4,3]);
 assert.deepEqual(trials.cutoff.run([trials.cutoff.answer].flat()).plot.rows.map(r=>r[2]),[4,3]);
 assert.deepEqual(trials.prune.run([trials.prune.answer].flat()).plot.rows.map(r=>r[1]),["Aを選べば少なくとも4","Bで相手はすでに3以下を選べる","これ以上調べても、Bで保証する値は3より高くならない"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-prune-the-reply-that-cannot-change-the-game-choice';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='find-a-solution-in-a-space-of-possibilities')?.available.includes(id)??false;
 assert.equal(visible(["workshop-walk-past-the-first-valley-to-check-the-rest-of-the-ridge"]),false);
 assert.equal(visible(["workshop-search-again-when-the-small-workbench-fills"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(boundedAlphabetaCases).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
