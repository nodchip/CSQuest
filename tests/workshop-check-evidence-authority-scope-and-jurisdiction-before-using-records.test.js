import test from 'node:test';
import assert from 'node:assert/strict';
import {forensicEvidenceRules} from '../src/workshop-check-evidence-authority-scope-and-jurisdiction-before-using-records.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=forensicEvidenceRules;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["許可した場所、時刻、目的で取得・使用できる","主体と保管場所が異なる。現在の許可には記載なし","関連があっても、取得や利用の権限は別に確認する"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["誰の記録か、取得した記録と写しが同じか、使った道具と照合の根拠","提出する場所が適用する真正性や証明の規則、資料の関連性","許可した目的、閲覧、期間、必要な記録を残す"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-check-evidence-authority-scope-and-jurisdiction-before-using-records';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-sec-forensics')?.available.includes(id)??false;
 assert.equal(visible(["workshop-detect-gaps-in-a-harbor-chronicle-by-comparing-independent-records"]),false);
 assert.equal(visible(["workshop-respond-to-a-harbor-incident-while-preserving-evidence-and-restoring-service"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(forensicEvidenceRules).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
