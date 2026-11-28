import test from 'node:test';
import assert from 'node:assert/strict';
import {gateDecisionParticipation} from '../src/workshop-include-distant-and-present-members-in-a-gate-decision.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=gateDecisionParticipation;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["現地で書いた変更を遠隔担当にも渡す","会議の前後にも資料と返事の手段がある","アクセスできる経路または別の参加方法"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["会場まで移動し、設置図を囲む","別の村から一部は資料と通信で加わる","身振りで挙手し、発言順を決める"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-include-distant-and-present-members-in-a-gate-decision';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-hci-user')?.available.includes(id)??false;
 assert.equal(visible(["workshop-turn-two-needs-into-user-stories-and-check-them"]),false);
 assert.equal(visible(["workshop-trace-a-travelers-journey-through-a-route-closure"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(gateDecisionParticipation).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
