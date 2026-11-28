import test from 'node:test';
import assert from 'node:assert/strict';
import {buildAutomationAndCiRevision} from '../src/workshop-match-a-build-and-continuous-integration-report-to-its-revision.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=buildAutomationAndCiRevision;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["同じ入力・道具でも毎回時間が必要","依存が漏れると古い部分が残る","環境、時刻やネットから得るものを明示して管理する"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[2]),["成功","失敗","未確認"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-match-a-build-and-continuous-integration-report-to-its-revision';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-se-tools')?.available.includes(id)??false;
 assert.equal(visible(["workshop-identify-a-tested-release-by-tag-and-keep-a-rollback-version"]),false);
 assert.equal(visible(["workshop-compare-a-static-syntax-check-with-a-failed-runtime-test"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(buildAutomationAndCiRevision).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
