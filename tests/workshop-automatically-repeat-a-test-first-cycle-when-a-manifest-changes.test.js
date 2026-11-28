import test from 'node:test';
import assert from 'node:assert/strict';
import {tddAndAutomatedRepeatTests} from '../src/workshop-automatically-repeat-a-test-first-cycle-when-a-manifest-changes.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=tddAndAutomatedRepeatTests;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["求める動きの不足が出ること","必要な動作と元の結果を保つ","意味を変えずに構造を変更"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["仕様が変わるなら期待を明示して追加","必要な通常と境界を回帰試験に保持","合否、失敗した条件と調べた版"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-automatically-repeat-a-test-first-cycle-when-a-manifest-changes';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-se-validation')?.available.includes(id)??false;
 assert.equal(visible(["workshop-build-a-test-matrix-with-valid-boundary-and-restored-reservation-data"]),false);
 assert.equal(visible(["workshop-run-a-test-matrix-and-distinguish-branch-and-browser-coverage"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(tddAndAutomatedRepeatTests).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
