import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeHarborForensicTimeline} from '../src/workshop-reconstruct-a-harbor-timeline-from-records-in-several-time-zones.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=normalizeHarborForensicTimeline;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["起動やファイル時刻。時刻の種類と端末の設定を見る","依頼の識別子、認可、記録の変更と公開結果を探す","通信の相手や時点、端末側で同期した範囲を区別する"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[2]),["9月2日 01:00:01","9月2日 01:00:02","9月2日 01:00:03"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-reconstruct-a-harbor-timeline-from-records-in-several-time-zones';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-sec-forensics')?.available.includes(id)??false;
 assert.equal(visible(["workshop-examine-a-protected-copy-and-corroborate-a-harbor-incident"]),false);
 assert.equal(visible(["workshop-design-an-independent-audit-log-with-protected-sequence-and-time"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(normalizeHarborForensicTimeline).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
