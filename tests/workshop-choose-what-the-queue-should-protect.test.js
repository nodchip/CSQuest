import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopChooseWhatTheQueueShouldProtectTrials} from '../src/workshop-choose-what-the-queue-should-protect.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopChooseWhatTheQueueShouldProtectTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2,1]);
 assert.deepEqual(trials.completion.run([trials.completion.answer].flat()).plot.rows.map(r=>r[1]),["5","2"]);
 assert.deepEqual(trials.completion.run([trials.completion.answer].flat()).plot.rows.map(r=>r[2]),["3","6"]);
 assert.deepEqual(trials.costs.run([trials.costs.answer].flat()).plot.rows.map(r=>r[2]),["2","3","4","5"]);
 assert.deepEqual(trials.costs.run([trials.costs.answer].flat()).plot.rows.map(r=>r[3]),["4","6","8","10"]);
 assert.deepEqual(trials.pressure.run([trials.pressure.answer].flat()).plot.rows.map(r=>r[2]),["未完了","完了"]);
 assert.deepEqual(trials.pressure.run([trials.pressure.answer].flat()).plot.rows.map(r=>r[3]),["0","1"]);
 assert.deepEqual(trials.fit.run([trials.fit.answer].flat()).plot.rows.map(r=>r[1]),["最長の初回待ち時間","急ぎが終わる時刻","未完了と待ち順","最後の仕事が終わる時刻"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-choose-what-the-queue-should-protect';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='shared-workshop-resources')?.available.includes(id)??false;
 assert.equal(visible(["workshop-give-each-job-enough"]),false);
 assert.equal(visible(["workshop-make-a-clock-for-jobs"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopChooseWhatTheQueueShouldProtectTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
