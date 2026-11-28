import test from 'node:test';
import assert from 'node:assert/strict';
import {strictRelativeGrowthCases} from '../src/workshop-compare-work-that-outgrows-or-falls-below-a-baseline.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=strictRelativeGrowthCases;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0,2]);
 assert.deepEqual(trials.ratio.run([trials.ratio.answer].flat()).plot.rows.map(r=>r[2]),["0に近づく","上下で正の定数に挟まれる","どんな正の定数よりも大きくなる"]);
 assert.deepEqual(trials.strict.run([trials.strict.answer].flat()).plot.rows.map(r=>r[1]),["n < c n² になる","c n² < n³ になる","c = 1 のとき、厳密な大小はどちらも成り立たない"]);
 assert.deepEqual(trials.bounded.run([trials.bounded.answer].flat()).plot.rows.map(r=>r[2]),[1,2]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-compare-work-that-outgrows-or-falls-below-a-baseline';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='compare-the-cost-of-solving-the-problem')?.available.includes(id)??false;
 assert.equal(visible(["workshop-verify-a-trail-without-searching-for-one"]),false);
 assert.equal(visible(["workshop-turn-clause-tokens-into-a-graph-puzzle"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(strictRelativeGrowthCases).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
