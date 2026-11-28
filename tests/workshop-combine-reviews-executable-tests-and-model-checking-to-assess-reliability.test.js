import test from 'node:test';
import assert from 'node:assert/strict';
import {combineEvidenceForReservationReliability} from '../src/workshop-combine-reviews-executable-tests-and-model-checking-to-assess-reliability.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=combineEvidenceForReservationReliability;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["何を守るかと、取り消しの扱いが仕様にあるか","空き、満員、取り消しや保存の結果","二席の場合に到達する３状態を調べ、合計と範囲を確認"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["(2,0)、(1,1)、(0,2)が到達可能","予約と取消。容量の合計を変えない","３つの異なる状態で不変条件。実際の作業場は別に検査"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-combine-reviews-executable-tests-and-model-checking-to-assess-reliability';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-se-reliability')?.available.includes(id)??false;
 assert.equal(visible(["workshop-estimate-reliability-with-observed-rates-and-two-probability-models"]),false);
 assert.equal(visible(["workshop-design-fault-tolerance-for-two-different-route-services"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(combineEvidenceForReservationReliability).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
