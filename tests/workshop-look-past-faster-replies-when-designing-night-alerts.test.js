import test from 'node:test';
import assert from 'node:assert/strict';
import {nightAlertWellbeing} from '../src/workshop-look-past-faster-replies-when-designing-night-alerts.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=nightAlertWellbeing;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["休憩中に起こされたくない","本人が選べる緊急経路を保持","あとで記録だけ見たい"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["減って眠れる、翌朝見つけられる","必要な知らせが届き、止め方も分かる","本人がいつでも確認・変更できる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-look-past-faster-replies-when-designing-night-alerts';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-hci-accountability')?.available.includes(id)??false;
 assert.equal(visible(["workshop-audit-a-route-ranking-model-with-two-groups-of-travelers"]),false);
 assert.equal(visible(["workshop-assign-owners-and-protect-a-delivery-record-through-retirement"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(nightAlertWellbeing).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
