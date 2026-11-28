import test from 'node:test';
import assert from 'node:assert/strict';
import {gamePipelineAndTiming} from '../src/workshop-order-physics-update-vertex-processing-rasterization-and-fragment-shading.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=gamePipelineAndTiming;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["頂点を座標に変換し、三角形を組み立て、見える範囲を確かめる","三角形が覆う画素の候補と補間した値を作る","色を求め、奥行きの扱い、他との重なりや合成を考えて記録"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["描く図形をパイプラインへ送り、順に処理する考え方","区画ごとに関係する図形を整理し、記憶のやり取りを減らせる場合がある","珠の新しい位置の計算は、画面の区画と別の仕事"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-order-physics-update-vertex-processing-rasterization-and-fragment-shading';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-spd-game')?.available.includes(id)??false;
 assert.equal(visible(["workshop-distribute-a-guild-tournament-stream-with-segments-variants-and-edge-caches"]),false);
 assert.equal(visible(["workshop-match-cpu-and-gpu-work-in-a-game-frame-and-read-the-memory-path"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(gamePipelineAndTiming).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
