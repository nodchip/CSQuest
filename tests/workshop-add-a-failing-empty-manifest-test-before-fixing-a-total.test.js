import test from 'node:test';
import assert from 'node:assert/strict';
import {testDrivenManifestTotal} from '../src/workshop-add-a-failing-empty-manifest-test-before-fixing-a-total.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=testDrivenManifestTotal;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["足す前に必要な初期値を確かめる","すでに使える通常の動作を保つ","実際にこの条件を区別できるか確かめる"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[2]),["1","0","0"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-add-a-failing-empty-manifest-test-before-fixing-a-total';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-se-construction')?.available.includes(id)??false;
 assert.equal(visible(["workshop-measure-the-speed-and-outage-tradeoffs-of-two-ferry-notice-designs"]),false);
 assert.equal(visible(["workshop-restore-service-with-least-access-and-a-recovery-flow-people-can-use"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(testDrivenManifestTotal).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
