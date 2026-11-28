import test from 'node:test';
import assert from 'node:assert/strict';
import {componentSemverAndLockfile} from '../src/workshop-check-a-version-range-and-a-lockfile-before-updating-a-component.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=componentSemverAndLockfile;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["現在のロックファイルで指定","更新時に比較できる","別の判断が必要"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["変わる部品と影響を確認する","選んだ版と差分を確認","決めた版から組み立て、使う機能を実行"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-check-a-version-range-and-a-lockfile-before-updating-a-component';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-se-tools')?.available.includes(id)??false;
 assert.equal(visible(["workshop-compare-a-static-syntax-check-with-a-failed-runtime-test"]),false);
 assert.equal(visible(["workshop-match-a-build-and-continuous-integration-report-to-its-revision"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(componentSemverAndLockfile).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
