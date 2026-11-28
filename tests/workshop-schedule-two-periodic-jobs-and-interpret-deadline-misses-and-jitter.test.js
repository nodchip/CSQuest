import test from 'node:test';
import assert from 'node:assert/strict';
import {embeddedFixedPrioritySchedule} from '../src/workshop-schedule-two-periodic-jobs-and-interpret-deadline-misses-and-jitter.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=embeddedFixedPrioritySchedule;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["時刻０で出る。１msで終わり、次は４ms","時刻０で出る。２msかかり、次は５ms","同じ時点を基準にし、実際の処理を数える"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["2/3＋2/4。必要な実行時間が平均でも１を越える","12msの模型で、Bが時刻４と８の締切に間に合わない","予定した時点との差のぶれ。締切には間に合う場合もある"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-schedule-two-periodic-jobs-and-interpret-deadline-misses-and-jitter';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-spd-embedded')?.available.includes(id)??false;
 assert.equal(visible(["workshop-debug-a-light-controller-by-fixing-the-adapter-units-and-missing-value"]),false);
 assert.equal(visible(["workshop-design-a-real-time-lantern-response-from-an-end-to-end-latency-budget"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(embeddedFixedPrioritySchedule).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
