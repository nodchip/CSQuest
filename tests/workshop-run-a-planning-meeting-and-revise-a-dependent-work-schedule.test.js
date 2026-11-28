import test from 'node:test';
import assert from 'node:assert/strict';
import {meetingAgendaAndDependentWork} from '../src/workshop-run-a-planning-meeting-and-revise-a-dependent-work-schedule.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=meetingAgendaAndDependentWork;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["なし","A","A","BとC"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[2]),["使う場面と確認条件","案、時間を使う限度、決める人","担当、締切、不確かさと次の連絡"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-run-a-planning-meeting-and-revise-a-dependent-work-schedule';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-se-teamwork')?.available.includes(id)??false;
 assert.equal(visible(["workshop-merge-two-gate-reports-and-verify-the-common-base"]),false);
 assert.equal(visible(["workshop-assign-roles-and-follow-a-team-plan-through-a-release-review"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(meetingAgendaAndDependentWork).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
