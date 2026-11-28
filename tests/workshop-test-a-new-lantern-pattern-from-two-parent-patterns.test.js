import test from 'node:test';
import assert from 'node:assert/strict';
import {geneticLanternPatternCases} from '../src/workshop-test-a-new-lantern-pattern-from-two-parent-patterns.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=geneticLanternPatternCases;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,0]);
 assert.deepEqual(trials.encode.run([trials.encode.answer].flat()).plot.rows.map(r=>r[2]),[3,2,4]);
 assert.deepEqual(trials.evolve.run([trials.evolve.answer].flat()).plot.rows.map(r=>r[2]),[4,1,4,2]);
 assert.deepEqual(trials.select.run([trials.select.answer].flat()).plot.rows.map(r=>r[1]),["四ビットの全16枚を調べ、評価が正しければ最良を確定","大きな離散の候補集合で、交叉や変異が意味を持ち、同じ評価回数で結果を比較","重みが連続値で、目的関数の勾配から更新の向きが分かる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-test-a-new-lantern-pattern-from-two-parent-patterns';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='find-a-solution-in-a-space-of-possibilities')?.available.includes(id)??false;
 assert.equal(visible(["workshop-choose-a-plan-after-the-tide-can-change-it"]),false);
 assert.equal(visible(["workshop-let-a-warmer-search-cross-the-ridge-before-cooling"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(geneticLanternPatternCases).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
