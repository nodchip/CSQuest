import test from 'node:test';
import assert from 'node:assert/strict';
import {evaluateMobileHealthReminders} from '../src/workshop-evaluate-mobile-appointment-reminders-with-a-human-help-route.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=evaluateMobileHealthReminders;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["選んだ人に確認を促す短い知らせ","本人確認後に日時など必要な予約情報を表示","従来の電話や窓口で確認できる"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["端末を使わない人も含め、予約を確認・変更できたか","補助の範囲・不確かさを伝え、診療の相談は人につなぐ","見られる情報、誤りを直す経路と担当者を確かめる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-evaluate-mobile-appointment-reminders-with-a-human-help-route';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-spd-sep-web')?.available.includes(id)??false;
 assert.equal(visible(["workshop-make-a-daily-web-ferry-task-completable-with-different-inputs"]),false);
 assert.equal(visible(["workshop-separate-emergency-notices-from-routine-work-on-pocket-devices"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(evaluateMobileHealthReminders).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
