import test from 'node:test';
import assert from 'node:assert/strict';
import {combineNoticeChannelsForGroups} from '../src/workshop-combine-live-and-recorded-notices-with-a-paper-copy.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=combineNoticeChannelsForGroups;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["今すぐ迂回の案を決める","後で閉鎖と迂回先を確かめる","現地で迂回路を知る"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["参加した人だけが新しい情報を得る","後から見た人が古い迂回路を使う","端末なしでも読めるが、現地で交換が必要"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-combine-live-and-recorded-notices-with-a-paper-copy';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-hci-user')?.available.includes(id)??false;
 assert.equal(visible(["workshop-check-what-a-route-symbol-means-to-each-traveler"]),false);
 assert.equal(visible(["workshop-review-a-small-sample-and-design-route-information-for-more-people"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(combineNoticeChannelsForGroups).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
