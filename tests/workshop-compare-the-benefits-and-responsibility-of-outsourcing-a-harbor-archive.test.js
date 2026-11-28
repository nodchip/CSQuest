import test from 'node:test';
import assert from 'node:assert/strict';
import {harborCloudOutsourcing} from '../src/workshop-compare-the-benefits-and-responsibility-of-outsourcing-a-harbor-archive.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=harborCloudOutsourcing;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["基盤の保守、約束した範囲での設備と運用","必要な情報を選び、権限、設定、扱う人と利用の監視を確認","契約で保護・事故の連絡・復旧・場所の担当を明らかにする"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["現地から必要な案内が使えるか、別系統で復元できるか","必要な形式で書き出し、別の保管庫で記録と権限を読み直せるか","残る写しの扱い、保管の場所・期間、削除や通知の条件"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-compare-the-benefits-and-responsibility-of-outsourcing-a-harbor-archive';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-sec-governance')?.available.includes(id)??false;
 assert.equal(visible(["workshop-restore-a-harbor-backup-and-check-its-recovery-and-retention-limits"]),false);
 assert.equal(visible(["workshop-choose-an-incident-notification-policy-with-separate-authority-and-user-notices"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(harborCloudOutsourcing).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
