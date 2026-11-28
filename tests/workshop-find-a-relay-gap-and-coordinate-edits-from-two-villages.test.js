import test from 'node:test';
import assert from 'node:assert/strict';
import {relayGraphAndSharedUpdates} from '../src/workshop-find-a-relay-gap-and-coordinate-edits-from-two-villages.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=relayGraphAndSharedUpdates;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["中央","東、西、山","中央、山","中央、西"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["西門の閉鎖を追記","西門を開ける時刻を未確認のまま追加","まだ二つの案を確認していない"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-find-a-relay-gap-and-coordinate-edits-from-two-villages';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-hci-user')?.available.includes(id)??false;
 assert.equal(visible(["workshop-review-a-small-sample-and-design-route-information-for-more-people"]),false);
 assert.equal(visible(["workshop-combine-live-and-recorded-notices-with-a-paper-copy"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(relayGraphAndSharedUpdates).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
