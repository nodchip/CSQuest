import test from 'node:test';
import assert from 'node:assert/strict';
import {findSharedFailureDomains} from '../src/workshop-find-a-shared-point-of-failure-before-counting-two-paths-as-independent.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=findSharedFailureDomains;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["共通の記録","東の伝令","西と同じ電源の東の灯り"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["同じ誤りの記録を写していないか","一方を止めても他方が必要な結果を返すか","同じソフト、環境、担当が残るとき、共通の影響を調べる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-find-a-shared-point-of-failure-before-counting-two-paths-as-independent';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-se-reliability')?.available.includes(id)??false;
 assert.equal(visible(["workshop-design-fault-tolerance-for-two-different-route-services"]),false);
 assert.equal(visible(["workshop-combine-reviews-executable-tests-and-model-checking-to-assess-reliability"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(findSharedFailureDomains).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
