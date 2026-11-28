import test from 'node:test';
import assert from 'node:assert/strict';
import {clangStaticDynamicComparison} from '../src/workshop-compare-a-clang-static-finding-and-three-dynamic-observations.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=clangStaticDynamicComparison;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["estimate の初期値を使う箇所がないと、Clang が指摘","１人は12字、８人は68字、９人は範囲外を示す０","１〜８人の数量と、範囲外の扱いを保つ"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["解析器が辿った条件や規則について指摘を得た","選んだ三つの値で出力を観測した","他の境界や、実装が採らない経路も対象を決めて調べる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-compare-a-clang-static-finding-and-three-dynamic-observations';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-sec-coding')?.available.includes(id)??false;
 assert.equal(visible(["workshop-classify-reported-malware-behavior-and-rebuild-an-affected-notice-desk"]),false);
 assert.equal(visible(["workshop-test-bounded-reservation-inputs-and-state-what-the-tests-guarantee"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(clangStaticDynamicComparison).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
