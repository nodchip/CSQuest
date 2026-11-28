import test from 'node:test';
import assert from 'node:assert/strict';
import {CartFramesAndOcclusion} from '../src/workshop-track-a-cart-in-two-frames-and-remove-background-motion.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=CartFramesAndOcclusion;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0,2]);
 assert.deepEqual(trials.match.run([trials.match.answer].flat()).plot.rows.map(r=>r[2]),["対応する値の差の大きさを足す","同じ計算","同じ計算"]);
 assert.deepEqual(trials.background.run([trials.background.answer].flat()).plot.rows.map(r=>r[2]),["この場所で基準となる背景","求めたい動き"]);
 assert.deepEqual(trials.hidden.run([trials.hidden.answer].flat()).plot.rows.map(r=>r[2]),["対応を見つけられる","現在の画像では対応未確認"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-track-a-cart-in-two-frames-and-remove-background-motion';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-ai-vision')?.available.includes(id)??false;
 assert.equal(visible(["workshop-split-pictures-by-brightness-boundaries-and-connected-regions"]),false);
 assert.equal(visible(["workshop-join-segments-into-a-shape-and-tell-a-ring-from-a-tile"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(CartFramesAndOcclusion).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
