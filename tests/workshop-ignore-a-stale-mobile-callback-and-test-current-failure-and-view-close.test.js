import test from 'node:test';
import assert from 'node:assert/strict';
import {mobileAsynchronousNoticeCallbacks} from '../src/workshop-ignore-a-stale-mobile-callback-and-test-current-failure-and-view-close.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=mobileAsynchronousNoticeCallbacks;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["１番。旅人は結果を待つ間も西を選べた","２番。現在は西を選んでいる","２番の西09:35、次に１番の東09:10"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["使えないと知らせて、再試行などを表す","現在の西に影響しない","閉じた画面の状態を古い応答で変えない"]);
 assert.deepEqual(trials.apply.run([trials.apply.answer].flat()).plot.rows.map(r=>r[1]),["西を先、東を後に届ける","現在の失敗を表示し、閉じた後の返事は無視","待っただけで届いたと決めず、指定した返事と結果を照合"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-ignore-a-stale-mobile-callback-and-test-current-failure-and-view-close';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-spd-mobile')?.available.includes(id)??false;
 assert.equal(visible(["workshop-keep-a-mobile-ar-route-marker-aligned-and-offer-a-non-camera-guide"]),false);
 assert.equal(visible(["workshop-test-a-mobile-slip-after-rotation-permission-changes-and-process-restart"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(mobileAsynchronousNoticeCallbacks).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
