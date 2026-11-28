import test from 'node:test';
import assert from 'node:assert/strict';
import {chooseRedundancyForDifferentRequirements} from '../src/workshop-design-fault-tolerance-for-two-different-route-services.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=chooseRedundancyForDifferentRequirements;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["確認した案内を返し、古さを示せること","一つの故障を扱う前提。判断する部分も検査","誤った情報を正しいと表示しない"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["1−0.01×0.01＝0.9999","0.99³＋3×0.99²×0.01＝0.999702","全体を止める可能性があり、その条件は別に計算"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-design-fault-tolerance-for-two-different-route-services';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-se-reliability')?.available.includes(id)??false;
 assert.equal(visible(["workshop-distinguish-a-service-failure-budget-from-preventing-critical-errors"]),false);
 assert.equal(visible(["workshop-estimate-reliability-with-observed-rates-and-two-probability-models"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(chooseRedundancyForDifferentRequirements).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
