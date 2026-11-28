import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopCheckThePublicRepairNoticeTrials} from '../src/workshop-check-the-public-repair-notice.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopCheckThePublicRepairNoticeTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2,0]);
 assert.deepEqual(trials.visible.run([trials.visible.answer].flat()).plot.rows.map(r=>r[0]),["ソースと変更の記録","提供元の更新のお知らせ","修正コード"]);
 assert.deepEqual(trials.evidence.run([trials.evidence.answer].flat()).plot.rows.map(r=>r[0]),["カーネルの機能に関係する報告","修正が公開された","更新したと担当から返事があった"]);
 assert.deepEqual(trials.response.run([trials.response.answer].flat()).plot.rows.map(r=>r[0]),["公開済みの問題の影響が分かった","以前にない問題だと思われる","修正後に別の仕事へ影響が出た"]);
 assert.deepEqual(trials.balance.run([trials.balance.answer].flat()).plot.rows.map(r=>r[2]),["実際にどれだけ検査され、担当が修正できるか","互換性と必要なテスト、利用中の版と更新の有無","作業の時間と障害の後に戻せる備え"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-check-the-public-repair-notice';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='choose-how-to-maintain-the-workshops-tools')?.available.includes(id)??false;
 assert.equal(visible(["workshop-restore-the-record-and-resume-safely"]),false);
 assert.equal(visible(["workshop-restart-only-the-stalled-work"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopCheckThePublicRepairNoticeTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
