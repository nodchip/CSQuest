import test from 'node:test';
import assert from 'node:assert/strict';
import {embodiedCartFeedbackCases} from '../src/workshop-leave-enough-room-for-the-little-cart-to-stop.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=embodiedCartFeedbackCases;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0,2]);
 assert.deepEqual(trials.components.run([trials.components.answer].flat()).plot.rows.map(r=>r[1]),["前の物までどれだけ離れているかを読む","止まる指示のあと、どのように進み続けるかを決める","動かす、向きを変える、減速する"]);
 assert.deepEqual(trials.motion.run([trials.motion.answer].flat()).plot.rows.map(r=>r[3]),["3.0 m","1.0 m"]);
 assert.deepEqual(trials.loop.run([trials.loop.answer].flat()).plot.rows.map(r=>r[1]),["今の速さと距離を照らして続ける","読み直し、速度の見積もりと動きを調整する","測れないことを伝え、停止など確かな候補を選ぶ"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-leave-enough-room-for-the-little-cart-to-stop';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='recognize-where-intelligent-tools-can-help')?.available.includes(id)??false;
 assert.equal(visible(["workshop-read-five-separate-features-of-a-moving-market"]),false);
 assert.equal(visible(["workshop-share-the-route-decision-and-learn-from-deliveries"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(embodiedCartFeedbackCases).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
