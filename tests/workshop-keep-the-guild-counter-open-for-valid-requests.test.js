import test from 'node:test';
import assert from 'node:assert/strict';
import {safeAvailableRequestGate} from '../src/workshop-keep-the-guild-counter-open-for-valid-requests.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=safeAvailableRequestGate;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2]);
 assert.deepEqual(trials.validation.run([trials.validation.answer].flat()).plot.rows.map(r=>r[2]),["処理へ回す","調べてから断る","中身を渡せない"]);
 assert.deepEqual(trials.rate.run([trials.rate.answer].flat()).plot.rows.map(r=>r[2]),["2","2","2"]);
 assert.deepEqual(trials.scope.run([trials.scope.answer].flat()).plot.rows.map(r=>r[2]),["必要な状況のみ","全体の案内","公開する案内には含めない"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-keep-the-guild-counter-open-for-valid-requests';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='test-the-workshops-parallel-designs')?.available.includes(id)??false;
 assert.equal(visible(["workshop-check-what-must-stay-true-before-publishing-the-total"]),false);
 assert.equal(visible(["workshop-read-the-checkers-evidence-for-the-guild-gate"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(safeAvailableRequestGate).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
