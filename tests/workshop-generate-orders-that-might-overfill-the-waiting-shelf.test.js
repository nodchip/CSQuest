import test from 'node:test';
import assert from 'node:assert/strict';
import {generatedScheduleChecks} from '../src/workshop-generate-orders-that-might-overfill-the-waiting-shelf.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=generatedScheduleChecks;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2]);
 assert.deepEqual(trials.trace.run([trials.trace.answer].flat()).plot.rows.map(r=>r[2]),["0","0","1","2（用意した枠は1）"]);
 assert.deepEqual(trials.generate.run([trials.generate.answer].flat()).plot.rows.map(r=>r[2]),["違反が出ない場合もある","分けた方式では4通りで違反","両方の順で受け取るのは1件"]);
 assert.deepEqual(trials.repeat.run([trials.repeat.answer].flat()).plot.rows.map(r=>r[1]),["起きた状態を再現する","なぜ判定に失敗したかが分かる","修正後も同じ誤りと他の順を調べる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-generate-orders-that-might-overfill-the-waiting-shelf';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='test-the-workshops-parallel-designs')?.available.includes(id)??false;
 assert.equal(visible(["workshop-keep-the-guild-counter-open-for-valid-requests"]),false);
 assert.equal(visible(["workshop-estimate-workbench-space-before-running-the-jobs"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(generatedScheduleChecks).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
