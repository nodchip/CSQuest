import test from 'node:test';
import assert from 'node:assert/strict';
import {safeModelFloodgate} from '../src/workshop-keep-a-model-floodgate-in-a-safe-state-when-sensors-disagree.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=safeModelFloodgate;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["正しい係の、今の命令","風の条件は範囲内。積み荷が近い","開いていると閉じているで食い違う"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["電源と取り付け場所を共有","担当者が安全を確認するまで位置を保持","新しい遠隔命令が届かない"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-keep-a-model-floodgate-in-a-safe-state-when-sensors-disagree';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-sec-foundations')?.available.includes(id)??false;
 assert.equal(visible(["workshop-review-evidence-before-trusting-an-external-archive"]),false);
 assert.equal(visible(["workshop-separate-web-cloud-and-mobile-duties-for-a-harbor-service"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(safeModelFloodgate).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
