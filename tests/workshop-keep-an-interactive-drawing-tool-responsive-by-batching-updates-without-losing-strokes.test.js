import test from 'node:test';
import assert from 'node:assert/strict';
import {designToolLatency} from '../src/workshop-keep-an-interactive-drawing-tool-responsive-by-batching-updates-without-losing-strokes.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=designToolLatency;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["線に必要な位置や時点を保存する","次の表示で新しい線を分かる形に描く","必要なら曲線や影を詳しく計算し、操作が続けられるようにする"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["軽い見本で、位置と向きを確かめる","決めた状態を保存し、必要な品質で描く","どこまでを一つの操作とするか決め、前の形を戻せる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-keep-an-interactive-drawing-tool-responsive-by-batching-updates-without-losing-strokes';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-spd-interactive')?.available.includes(id)??false;
 assert.equal(visible(["workshop-switch-between-delay-counts-and-rates-to-explore-a-harbor-dataset"]),false);
 assert.equal(visible(["workshop-build-a-data-backed-harbor-story-from-observations-sources-and-uncertainty"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(designToolLatency).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
