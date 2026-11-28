import test from 'node:test';
import assert from 'node:assert/strict';
import {relationalAndDocumentWays} from '../src/workshop-compare-a-relational-join-and-a-keyed-notice-document-for-a-web-service.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=relationalAndDocumentWays;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["東便 09:10、西便 09:35","東便の予約が２件、西便が１件","便の番号をキーに結合して、予約と便の時刻を得る"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["時刻と注意点をまとめた文書を一つのキーで取得できる","読みやすい場合がある。書き換える範囲を確かめる","検索と整合性の要件、保持する値、索引、容量や更新の速さ"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-compare-a-relational-join-and-a-keyed-notice-document-for-a-web-service';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-spd-web')?.available.includes(id)??false;
 assert.equal(visible(["workshop-compose-independent-timetable-and-booking-services-and-check-failure-isolation"]),false);
 assert.equal(visible(["workshop-choose-between-resource-requests-events-and-on-demand-processing-for-harbor-work"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(relationalAndDocumentWays).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
