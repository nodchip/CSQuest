import test from 'node:test';
import assert from 'node:assert/strict';
import {robotDynamicsLoadComparison} from '../src/workshop-compare-how-the-same-force-accelerates-two-different-model-cart-loads.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=robotDynamicsLoadComparison;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["力６を質量２で割る","力６を質量３で割る","車体を含む全質量。正味の力は一定と設定"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["摩擦、滑り、段差や向き","車を含めた質量と、使える力","指示してから加速したか、いつ速度を読み取ったか"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-compare-how-the-same-force-accelerates-two-different-model-cart-loads';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-spd-robot')?.available.includes(id)??false;
 assert.equal(visible(["workshop-connect-the-same-cart-planner-to-a-simulator-and-an-instrumented-model"]),false);
 assert.equal(visible(["workshop-compute-the-end-of-a-two-link-arm-and-find-two-ways-to-reach-it"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(robotDynamicsLoadComparison).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
