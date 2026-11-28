import test from 'node:test';
import assert from 'node:assert/strict';
import {dispenserLinkAndReceipt} from '../src/workshop-build-a-network-plan-for-a-token-dispenser-and-handle-a-lost-confirmation.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=dispenserLinkAndReceipt;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.select.run([trials.select.answer].flat()).plot.rows.map(r=>r[2]),["小電力の評価から除外","3 mJ","1 mJ","離れた所への定期通知には使わない"]);
 assert.deepEqual(trials.retry.run([trials.retry.answer].flat()).plot.rows.map(r=>r[2]),["同じ番号を二重に行わない","同じ番号の通知を再送してよい","状態を伝え、確認の手順へ戻す"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-build-a-network-plan-for-a-token-dispenser-and-handle-a-lost-confirmation';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-physical')?.available.includes(id)??false;
 assert.equal(visible(["workshop-check-two-simulated-toolpaths-against-a-tabletop-maze"]),false);
 assert.equal(visible(["workshop-connect-workshop-objects-by-the-link-that-fits-their-location"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(dispenserLinkAndReceipt).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
