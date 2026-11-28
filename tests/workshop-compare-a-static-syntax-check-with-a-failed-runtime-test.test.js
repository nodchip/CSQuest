import test from 'node:test';
import assert from 'node:assert/strict';
import {staticAndRuntimeChecksInDevelopment} from '../src/workshop-compare-a-static-syntax-check-with-a-failed-runtime-test.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=staticAndRuntimeChecksInDevelopment;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["終了コード0","残り2、期待と一致","残り−3。期待する4と違う"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["エディターで構文、規約、型などの検査","代表、境界、失敗する入力で実行","同じ版を作り、決めた静的・動的な検査を繰り返す"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-compare-a-static-syntax-check-with-a-failed-runtime-test';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-se-tools')?.available.includes(id)??false;
 assert.equal(visible(["workshop-compare-git-merge-and-rebase-with-the-same-final-tree"]),false);
 assert.equal(visible(["workshop-identify-a-tested-release-by-tag-and-keep-a-rollback-version"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(staticAndRuntimeChecksInDevelopment).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
