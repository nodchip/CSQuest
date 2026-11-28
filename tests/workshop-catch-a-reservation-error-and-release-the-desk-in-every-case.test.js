import test from 'node:test';
import assert from 'node:assert/strict';
import {exceptionHandlingAndCleanup} from '../src/workshop-catch-a-reservation-error-and-release-the-desk-in-every-case.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=exceptionHandlingAndCleanup;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["返す","返す","返す"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["受付の結果と、返した記録","明確な拒否と、返した記録","調査用の最小の記録、返したことと次の処理"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-catch-a-reservation-error-and-release-the-desk-in-every-case';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-se-construction')?.available.includes(id)??false;
 assert.equal(visible(["workshop-validate-a-pickup-count-before-making-a-persistent-change"]),false);
 assert.equal(visible(["workshop-separate-user-text-from-its-interpreter-and-protect-managed-records"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(exceptionHandlingAndCleanup).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
