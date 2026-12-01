import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopRestoreAfterAMaintenanceNoticeTrials} from '../src/workshop-restore-after-a-maintenance-notice.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopRestoreAfterAMaintenanceNoticeTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[2,0,1,2]);
 assert.deepEqual(trials.advisories.run([trials.advisories.answer].flat()).plot.rows.map(r=>r[0]),["LinuxのDirty COW（CVE-2016-5195）","WindowsのPrintNightmare（CVE-2021-34527）"]);
 assert.deepEqual(trials.path.run([trials.path.answer].flat()).plot.rows.map(r=>r[0]),["同じ機械で、使う人の道具から管理の土台へ頼む","印刷などのサービスへの依頼","OSが動く前の保守"]);
 assert.deepEqual(trials.restore.run([trials.restore.answer].flat()).plot.rows.map(r=>r[1]),["更新前","更新後","破損"]);
 assert.deepEqual(trials.response.run([trials.response.answer].flat()).plot.rows.map(r=>r[0]),["問題の影響範囲を調べ、必要に応じて分離","提供元が直した更新を確認する","正常な写しを別に戻し、照合する"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-restore-after-a-maintenance-notice';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='protect-the-workshop-and-its-records')?.available.includes(id)??false;
 assert.equal(visible(["workshop-choose-how-to-guard-shared-drawers"]),false);
 assert.equal(visible(["workshop-keep-the-access-paths-safe"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopRestoreAfterAMaintenanceNoticeTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
