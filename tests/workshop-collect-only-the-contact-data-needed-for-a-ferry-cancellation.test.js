import test from 'node:test';
import assert from 'node:assert/strict';
import {ferryPrivacyPractice} from '../src/workshop-collect-only-the-contact-data-needed-for-a-ferry-cancellation.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=ferryPrivacyPractice;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["欠航の便と照合","欠航を通知する","今回の欠航通知では使わない"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["連絡先を公開しない設定を既定にする","定めた目的と期間を過ぎた連絡先を消す","別の利用に移す前に根拠と通知を確認する"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-collect-only-the-contact-data-needed-for-a-ferry-cancellation';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-sec-society')?.available.includes(id)??false;
 assert.equal(visible(["workshop-review-ai-data-rights-and-protect-confirmation-from-false-messages"]),false);
 assert.equal(visible(["workshop-separate-hardware-boundaries-from-claims-about-speed-and-safety"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(ferryPrivacyPractice).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
