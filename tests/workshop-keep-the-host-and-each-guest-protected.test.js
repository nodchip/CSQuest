import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopKeepTheHostAndEachGuestProtectedTrials} from '../src/workshop-keep-the-host-and-each-guest-protected.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopKeepTheHostAndEachGuestProtectedTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2,0]);
 assert.deepEqual(trials.surface.run([trials.surface.answer].flat()).plot.rows.map(r=>r[0]),["作業場と、それらが共用する管理の土台","仮想機械と仮想装置・ハイパーバイザー","仮想化する側の管理と共有の場所"]);
 assert.deepEqual(trials.capability.run([trials.capability.answer].flat()).plot.rows.map(r=>r[0]),["指定した記録を読む","他の工房から作業を受け付ける","装置で入力を受け取る"]);
 assert.deepEqual(trials.assessment.run([trials.assessment.answer].flat()).plot.rows.map(r=>r[0]),["予定どおりの依頼","管理用の接続や別の工房の資料は渡さない","ホストなどの状態に問題が見つかる"]);
 assert.deepEqual(trials.layers.run([trials.layers.answer].flat()).plot.rows.map(r=>r[2]),["共用する管理の土台と、使ってよい働きを手入れする","ハイパーバイザー、装置、ホストの保守","装置の操作を許す側や、状態を共有する範囲も確認する"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-keep-the-host-and-each-guest-protected';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='share-one-machine-with-many-workrooms')?.available.includes(id)??false;
 assert.equal(visible(["workshop-run-the-same-plan-with-different-tools"]),false);
 assert.equal(visible(["workshop-measure-what-the-virtual-workroom-adds"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopKeepTheHostAndEachGuestProtectedTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
