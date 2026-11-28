import test from 'node:test';
import assert from 'node:assert/strict';
import {gameCpuGpuArchitecture} from '../src/workshop-match-cpu-and-gpu-work-in-a-game-frame-and-read-the-memory-path.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=gameCpuGpuArchitecture;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["CPUで状態を計算して描画の仕事を渡す","GPUのグループで似た処理を並列に行う","同じグループ中の分岐やメモリの使い方で効率が変わる"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["頂点や画素や、その他の並列化できる計算を行う","専用や共有の記憶、読み書きの帯域とデータ転送","描いた結果を表示する形式や時点、映像用の部品"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-match-cpu-and-gpu-work-in-a-game-frame-and-read-the-memory-path';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-spd-game')?.available.includes(id)??false;
 assert.equal(visible(["workshop-adapt-the-same-game-actions-to-keys-touch-controllers-and-tracking"]),false);
 assert.equal(visible(["workshop-distribute-a-guild-tournament-stream-with-segments-variants-and-edge-caches"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(gameCpuGpuArchitecture).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
