import test from 'node:test';
import assert from 'node:assert/strict';
import {courierInitiativeAndLearningCases} from '../src/workshop-share-the-route-decision-and-learn-from-deliveries.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=courierInitiativeAndLearningCases;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,0]);
 assert.deepEqual(trials.authority.run([trials.authority.answer].flat()).plot.rows.map(r=>r[2]),["あとで記録を見られる","例外のときに進んでよいか決める","自分から案を出し、人形に調べ直しを頼める"]);
 assert.deepEqual(trials.learn.run([trials.learn.answer].flat()).plot.rows.map(r=>r[3]),["2/3","1/3"]);
 assert.deepEqual(trials.feedback.run([trials.feedback.answer].flat()).plot.rows.map(r=>r[1]),["最近の条件で得た点を分けて調べる","東で環境が変わった結果を観測できていない","むやみに試さず、係が確認できる場面で候補を比べる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-share-the-route-decision-and-learn-from-deliveries';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='recognize-where-intelligent-tools-can-help')?.available.includes(id)??false;
 assert.equal(visible(["workshop-choose-the-gatekeepers-next-action-and-explain-its-goal"]),false);
 assert.equal(visible(["workshop-read-five-separate-features-of-a-moving-market"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(courierInitiativeAndLearningCases).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
