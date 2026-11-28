import test from 'node:test';
import assert from 'node:assert/strict';
import {reviewCoreAlgorithmExamples} from '../src/workshop-review-seven-specialized-ways-to-solve-archive-tasks.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=reviewCoreAlgorithmExamples;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2,0,1,2,0]);
 assert.deepEqual(trials.heap.run([trials.heap.answer].flat()).plot.rows.map(r=>r[1]),["9、6、7、2","2、6、7、9","7、6、2、9"]);
 assert.deepEqual(trials.radix.run([trials.radix.answer].flat()).plot.rows.map(r=>r[1]),["12A、21B、11C、12D","21B、11C、12A、12D","11C、12A、12D、21B"]);
 assert.deepEqual(trials.reach.run([trials.reach.answer].flat()).plot.rows.map(r=>r[1]),["AからCへ直接の道がない","AからBへ進め、BからCへ進める","AからCへの到達が記録される"]);
 assert.deepEqual(trials.topo.run([trials.topo.answer].flat()).plot.rows.map(r=>r[1]),["AとB","Bが残る","Cを始められる"]);
 assert.deepEqual(trials.match.run([trials.match.answer].flat()).plot.rows.map(r=>r[1]),["照合した接頭辞と末尾の重なりを使う","照合する向きと、不一致文字や末尾の一致を利用する","根拠のあるずらし方で、候補を飛ばしすぎない"]);
 assert.deepEqual(trials.lcs.run([trials.lcs.answer].flat()).plot.rows.map(r=>r[1]),["ABAC","BAAC","BAC、AAC"]);
 assert.deepEqual(trials.regex.run([trials.regex.answer].flat()).plot.rows.map(r=>r[1]),["間は0枚で、規則に合う","bとcが続き、規則に合う","最後がdでない"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-review-seven-specialized-ways-to-solve-archive-tasks';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='represent-and-work-with-the-workshops-records')?.available.includes(id)??false;
 assert.equal(visible(["workshop-show-how-the-archive-solves-search-sort-and-route-tasks"]),false);
 assert.equal(visible(["workshop-pick-an-archive-design-the-next-keeper-can-maintain"]),true);
 assert.equal(newEntrances[id].scenarios.length,7);
 Object.values(reviewCoreAlgorithmExamples).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
