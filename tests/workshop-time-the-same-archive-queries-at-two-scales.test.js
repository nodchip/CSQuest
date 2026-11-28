import test from 'node:test';
import assert from 'node:assert/strict';
import {archiveSearchMeasurementCases} from '../src/workshop-time-the-same-archive-queries-at-two-scales.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=archiveSearchMeasurementCases;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0,2]);
 assert.deepEqual(trials.comparisons.run([trials.comparisons.answer].flat()).plot.rows.map(r=>r[3]),["4096と4096","13と13","65536と65536","17と17"]);
 assert.deepEqual(trials.timings.run([trials.timings.answer].flat()).plot.rows.map(r=>r[5]),["1.804 ms","0.056 ms","11.506 ms","0.044 ms"]);
 assert.deepEqual(trials.design.run([trials.design.answer].flat()).plot.rows.map(r=>r[2]),["検索の時間だけを両手順で測る","一度だけ測る","片方だけ棚の作成も測る"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-time-the-same-archive-queries-at-two-scales';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='compare-the-cost-of-solving-the-problem')?.available.includes(id)??false;
 assert.equal(visible(["workshop-review-why-each-method-fits-its-problem"]),false);
 assert.equal(visible(["workshop-count-the-search-when-some-orders-are-missing"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(archiveSearchMeasurementCases).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
