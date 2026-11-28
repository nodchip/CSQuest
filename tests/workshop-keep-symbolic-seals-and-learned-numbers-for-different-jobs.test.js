import test from 'node:test';
import assert from 'node:assert/strict';
import {symbolicAndLearnedRecordsCases} from '../src/workshop-keep-symbolic-seals-and-learned-numbers-for-different-jobs.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=symbolicAndLearnedRecordsCases;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,0]);
 assert.deepEqual(trials.perSeal.run([trials.perSeal.answer].flat()).plot.rows.map(r=>r[1]),["封印ごとに、確認した番人がいる","一人の番人がすべての封印を確認","すべての番人がすべての封印を確認"]);
 assert.deepEqual(trials.witness.run([trials.witness.answer].flat()).plot.rows.map(r=>r[2]),["いいえ","はい"]);
 assert.deepEqual(trials.learned.run([trials.learned.answer].flat()).plot.rows.map(r=>r[2]),[0,0,0.4]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-keep-symbolic-seals-and-learned-numbers-for-different-jobs';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='choose-how-to-represent-and-update-knowledge')?.available.includes(id)??false;
 assert.equal(visible(["workshop-use-another-practice-game-before-picking-the-festival-move"]),false);
 assert.equal(visible(["workshop-narrow-the-lantern-towers-colors-before-backtracking"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(symbolicAndLearnedRecordsCases).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
