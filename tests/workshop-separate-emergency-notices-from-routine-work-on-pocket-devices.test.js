import test from 'node:test';
import assert from 'node:assert/strict';
import {manageNoticeBoundaries} from '../src/workshop-separate-emergency-notices-from-routine-work-on-pocket-devices.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=manageNoticeBoundaries;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["設定した開始時間にまとめる","夜の当番と利用者が選んだ当日の便","選んだ人へだけ。いつでも解除できる"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["通常通知が勤務外に増えていないか","次の当番が未処理の知らせを安全に受け取れるか","止め方、夜に対応を期待される圧力、急ぐ知らせの到達"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-separate-emergency-notices-from-routine-work-on-pocket-devices';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-spd-sep-web')?.available.includes(id)??false;
 assert.equal(visible(["workshop-keep-public-route-notices-readable-without-personal-tracking"]),false);
 assert.equal(visible(["workshop-make-a-daily-web-ferry-task-completable-with-different-inputs"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(manageNoticeBoundaries).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
