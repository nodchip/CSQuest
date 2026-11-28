import test from 'node:test';
import assert from 'node:assert/strict';
import {gameFragmentShaderComparison} from '../src/workshop-replace-a-smooth-game-fragment-shader-with-a-two-band-shader.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=gameFragmentShaderComparison;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["同じ座標と、横の位置を後へ渡す","横の位置から色を決める。境目を使えば二段に分けられる","左右の色を実際に読み、なだらかな場合と比べる"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["90・167。場所に応じて色を混ぜる","51・204。中央の境目のどちら側かで色を変える","同じ面と同じ二つの位置を使って比較"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-replace-a-smooth-game-fragment-shader-with-a-two-band-shader';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-spd-game')?.available.includes(id)??false;
 assert.equal(visible(["workshop-select-media-representations-and-check-a-games-uncompressed-memory-needs"]),false);
 assert.equal(visible(["workshop-inspect-a-game-loop-with-a-cpu-sampling-profiler-and-distinct-memory-measures"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(gameFragmentShaderComparison).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
