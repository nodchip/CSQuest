import test from 'node:test';
import assert from 'node:assert/strict';
import {endToEndRealTimeBudget} from '../src/workshop-design-a-real-time-lantern-response-from-an-end-to-end-latency-budget.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=endToEndRealTimeBudget;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["２ms","３ms","１〜４ms"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["指定した条件で締切を越えない根拠。越えた時の安全な扱いを考える","遅れる頻度や長さ、古い表示だと分かる仕組み","ほかの仕事と重なり、待ちが出る場合を含める"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-design-a-real-time-lantern-response-from-an-end-to-end-latency-budget';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-spd-embedded')?.available.includes(id)??false;
 assert.equal(visible(["workshop-reduce-lantern-power-with-sleep-and-coordinate-loosely-timed-readings"]),false);
 assert.equal(visible(["workshop-debug-a-light-controller-by-fixing-the-adapter-units-and-missing-value"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(endToEndRealTimeBudget).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
