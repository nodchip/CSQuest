import test from 'node:test';
import assert from 'node:assert/strict';
import {modelBridgeSafetyTiming} from '../src/workshop-choose-safe-guard-conditions-and-test-timing-in-a-model-drawbridge.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=modelBridgeSafetyTiming;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["通り道が空き、現地の係も通行を止めている","正しい値が両方から、許された時間以内に届いた","値が食い違うか届かなければ、安全に停止できる模型として設計"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["50ミリ秒","75ミリ秒","40ミリ秒","この一回。混雑や片方の測定が無いときは別の条件"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-choose-safe-guard-conditions-and-test-timing-in-a-model-drawbridge';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-sec-engineering')?.available.includes(id)??false;
 assert.equal(visible(["workshop-map-observed-security-failures-to-defensive-controls-across-harbor-boundaries"]),false);
 assert.equal(visible(["workshop-verify-what-a-build-attestation-says-before-trusting-a-startup-chain"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(modelBridgeSafetyTiming).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
