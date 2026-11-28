import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopMakeAClockForJobsTrials} from '../src/workshop-make-a-clock-for-jobs.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopMakeAClockForJobsTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,[2,0,1],2,1]);
 assert.deepEqual(trials.queue.run([trials.queue.answer].flat()).plot.rows.map(r=>r[1]),["A・A・A・B・B・C","A・B・C・A・B・A"]);
 assert.deepEqual(trials.queue.run([trials.queue.answer].flat()).plot.rows.map(r=>r[2]),["0 / 3 / 5","0 / 1 / 2"]);
 assert.deepEqual(trials.build.run([trials.build.answer].flat()).plot.rows.map(r=>r[3]),["6","3"]);
 assert.deepEqual(trials.urgency.run([trials.urgency.answer].flat()).plot.rows.map(r=>r[1]),["観察した5拍ではなし","3拍"]);
 assert.deepEqual(trials.urgency.run([trials.urgency.answer].flat()).plot.rows.map(r=>r[2]),["0","1"]);
 assert.deepEqual(trials.interruption.run([trials.interruption.answer].flat()).plot.rows.map(r=>r[1]),["4","3"]);
 assert.deepEqual(trials.interruption.run([trials.interruption.answer].flat()).plot.rows.map(r=>r[2]),["4","6"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-make-a-clock-for-jobs';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='shared-workshop-resources')?.available.includes(id)??false;
 assert.equal(visible(["workshop-four-orders-at-the-counters"]),false);
 assert.equal(visible(["workshop-give-each-job-enough"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopMakeAClockForJobsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
