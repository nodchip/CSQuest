import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopReadTheCredentialAndCheckThePermissionTrials} from '../src/workshop-read-the-credential-and-check-the-permission.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopReadTheCredentialAndCheckThePermissionTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2,1,0]);
 assert.deepEqual(trials.policy.run([trials.policy.answer].flat()).plot.rows.map(r=>r[0]),["方針","対象ごとのアクセス制御リスト","対象への操作を許す通行証"]);
 assert.deepEqual(trials.access.run([trials.access.answer].flat()).plot.rows.map(r=>r[2]),["拒否","許可"]);
 assert.deepEqual(trials.identity.run([trials.identity.answer].flat()).plot.rows.map(r=>r[0]),["認証","認可","アクセス制御","監査"]);
 assert.deepEqual(trials.design.run([trials.design.answer].flat()).plot.rows.map(r=>r[0]),["配達係から記録係に移る","臨時に物資庫の読取りが必要","設定の誤りが分かった"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-read-the-credential-and-check-the-permission';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='protect-the-workshop-and-its-records')?.available.includes(id)??false;
 assert.equal(visible(["workshop-keep-the-access-paths-safe"]),false);
 assert.equal(visible(["workshop-restore-after-a-maintenance-notice"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopReadTheCredentialAndCheckThePermissionTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
