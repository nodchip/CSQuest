import test from 'node:test';
import assert from 'node:assert/strict';
import {gameProfileTimeAndMemory} from '../src/workshop-inspect-a-game-loop-with-a-cpu-sampling-profiler-and-distinct-memory-measures.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=gameProfileTimeAndMemory;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["見本の書き方に合った、途中で止める道具と、その時点での状態","CPUサンプル、割当やメモリの内訳を見る道具","開発キットやエミュレーター、画像なども扱う版管理"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["実行中の一定間隔で記録したサンプルの結果。関数の呼出し全件の数ではない","座標の要素から32,768バイトを実際に照合","プロセス全体の値。座標の配列のバイト数と同じ意味ではない"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-inspect-a-game-loop-with-a-cpu-sampling-profiler-and-distinct-memory-measures';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-spd-game')?.available.includes(id)??false;
 assert.equal(visible(["workshop-accelerate-a-repeated-small-rotation-and-check-its-numerical-drift"]),false);
 assert.equal(visible(["workshop-select-media-representations-and-check-a-games-uncompressed-memory-needs"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(gameProfileTimeAndMemory).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
