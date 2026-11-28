import test from 'node:test';
import assert from 'node:assert/strict';
import {infrastructureDataExposure} from '../src/workshop-reduce-data-exposure-in-program-logs-and-database-exports.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=infrastructureDataExposure;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["担当外でも読める帳面に氏名を出す必要はなかった","集計に使う相手へ全件、全項目を渡している","少人数の行から、知っている人が一部を推定できる可能性"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["必要な集計を読め、明細の名簿は取得できない","個人情報が不要な操作で出ない","残る場所、期限、扱える権限を別に調べる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-reduce-data-exposure-in-program-logs-and-database-exports';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-sec-governance')?.available.includes(id)??false;
 assert.equal(visible(["workshop-apply-a-timetable-update-control-and-confirm-its-audit-evidence"]),false);
 assert.equal(visible(["workshop-assign-a-harbor-requirement-to-the-right-level-of-security-policy"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(infrastructureDataExposure).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
