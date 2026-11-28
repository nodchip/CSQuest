import test from 'node:test';
import assert from 'node:assert/strict';
import {harborIncidentResponse} from '../src/workshop-respond-to-a-harbor-incident-while-preserving-evidence-and-restoring-service.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=harborIncidentResponse;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["観測、連絡時刻、影響した範囲を確認する","影響のあるものを分け、紙の案内を続ける手順","担当と保存する資料を決めて、後で確認できるようにする"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["必要な修理が適用され、内容と権限を検証した","異常に注意して観測を続ける","発見、連絡、影響、復旧の時間を振り返り計画を更新"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-respond-to-a-harbor-incident-while-preserving-evidence-and-restoring-service';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-sec-forensics')?.available.includes(id)??false;
 assert.equal(visible(["workshop-plan-a-limited-mobile-evidence-export-without-changing-the-original"]),false);
 assert.equal(visible(["workshop-detect-gaps-in-a-harbor-chronicle-by-comparing-independent-records"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(harborIncidentResponse).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
