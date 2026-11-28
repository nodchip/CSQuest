import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopKeepOnlyAuthorizedPagesTrials} from '../src/workshop-keep-only-authorized-pages.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopKeepOnlyAuthorizedPagesTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.coherence.run([trials.coherence.answer].flat()).plot.rows.map(r=>r[0]),["両方のコアが同じ欄を一時的に保存している","二つのコアで読み取りと更新を並行する","それぞれのプロセスの同じ仮想番地"]);
 assert.deepEqual(trials.retention.run([trials.retention.answer].flat()).plot.rows.map(r=>r[1]),["3回","2回"]);
 assert.deepEqual(trials.sandbox.run([trials.sandbox.answer].flat()).plot.rows.map(r=>r[0]),["OSのページ保護","OSのサンドボックス","Node.jsの権限機能"]);
 assert.deepEqual(trials.protection.run([trials.protection.answer].flat()).plot.rows.map(r=>r[0]),["OSがページ表を変更","可用性のために作業を早く再開する","CPUの共有状態を通じた情報の漏えいに備える"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-keep-only-authorized-pages';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='keep-memory-for-each-job')?.available.includes(id)??false;
 assert.equal(visible(["workshop-who-guards-each-room-of-the-machine"]),false);
 assert.equal(visible(["workshop-find-where-each-page-is-kept"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopKeepOnlyAuthorizedPagesTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
