import test from 'node:test';
import assert from 'node:assert/strict';
import {diagnoseStoreAvailability} from '../src/workshop-find-why-the-guild-ledger-stops-answering.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=diagnoseStoreAvailability;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2]);
 assert.deepEqual(trials.detect.run([trials.detect.answer].flat()).plot.rows.map(r=>r[2]),["過半数が応答","別の二か所で過半数","一か所だけ。新しい決定に必要な数に届かない"]);
 assert.deepEqual(trials.repair.run([trials.repair.answer].flat()).plot.rows.map(r=>r[1]),["止まると問い合わせ先がない","前の記録を読み、新しい記録も残るか試す","過半数がない時の利用者への表示を明示する"]);
 assert.deepEqual(trials.retest.run([trials.retest.answer].flat()).plot.rows.map(r=>r[1]),["確定していた値を記録","新しく読める値と更新の結果","確定できない時の応答と、再確認の方法"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-find-why-the-guild-ledger-stops-answering';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='test-the-workshops-parallel-designs')?.available.includes(id)??false;
 assert.equal(visible(["workshop-send-the-same-jobs-in-smaller-or-larger-bundles"]),false);
 assert.equal(visible(["workshop-reuse-a-workbench-instead-of-setting-it-up-for-each-order"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(diagnoseStoreAvailability).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
