import test from 'node:test';
import assert from 'node:assert/strict';
import {warningFeedbackEmergence} from '../src/workshop-predict-how-a-warning-policy-changes-the-data-seen-next-day.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=warningFeedbackEmergence;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["各100人、各20件","注意を出して、50人が通った","一人あたりの報告の割合が20％のまま"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["記録に出る人数も変わる","通る人が少ない道は、同じ割合でも件数が小さくなる","通過人数、報告されなかった事象、他の観測も調べる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-predict-how-a-warning-policy-changes-the-data-seen-next-day';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-sec-engineering')?.available.includes(id)??false;
 assert.equal(visible(["workshop-verify-what-a-build-attestation-says-before-trusting-a-startup-chain"]),false);
 assert.equal(visible(["workshop-choose-safe-guard-conditions-and-test-timing-in-a-model-drawbridge"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(warningFeedbackEmergence).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
