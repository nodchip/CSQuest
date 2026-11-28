import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopWhereTheFailureBeginsTrials} from '../src/workshop-where-the-failure-begins.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopWhereTheFailureBeginsTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,2,0,1]);
 assert.deepEqual(trials.concepts.run([trials.concepts.answer].flat()).plot.rows.map(r=>r[0]),["原因（fault）","内部の誤り（error）","サービスの障害（failure）","例外"]);
 assert.deepEqual(trials.chain.run([trials.chain.answer].flat()).plot.rows.map(r=>r[4]),["なし","あり","なし","あり","なし"]);
 assert.deepEqual(trials.cases.run([trials.cases.answer].flat()).plot.rows.map(r=>r[1]),["例外なし","RangeError","RangeError"]);
 assert.deepEqual(trials.kinds.run([trials.kinds.answer].flat()).plot.rows.map(r=>r[1]),["プログラムの実装と仕様","ハードウェアと誤りを検出する記憶","システムのサービスと、処理に必要な前提","計算の前提と、例外時に出す結果"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-where-the-failure-begins';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='keep-the-workshop-running')?.available.includes(id)??false;
 assert.equal(visible(["workshop-test-one-ledger-setting"]),false);
 assert.equal(visible(["workshop-did-we-actually-time-the-work"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopWhereTheFailureBeginsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
