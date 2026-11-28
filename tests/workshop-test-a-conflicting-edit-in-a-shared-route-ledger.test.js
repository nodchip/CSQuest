import test from 'node:test';
import assert from 'node:assert/strict';
import {compareMultiUserLedgerEffects} from '../src/workshop-test-a-conflicting-edit-in-a-shared-route-ledger.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=compareMultiUserLedgerEffects;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["第7版","第7版","第8版"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["変更を提案し、衝突理由を読める","新しい現地の記録を確かめて公開","確認済みの案内を読み、いつの情報か分かる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-test-a-conflicting-edit-in-a-shared-route-ledger';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-hci-user')?.available.includes(id)??false;
 assert.equal(visible(["workshop-find-a-relay-gap-and-coordinate-edits-from-two-villages"]),false);
 assert.equal(visible(["workshop-coordinate-a-shared-gathering-with-text-and-avatar-gestures"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(compareMultiUserLedgerEffects).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
