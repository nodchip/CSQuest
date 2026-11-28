import test from 'node:test';
import assert from 'node:assert/strict';
import {gameMediaRepresentations} from '../src/workshop-select-media-representations-and-check-a-games-uncompressed-memory-needs.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=gameMediaRepresentations;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["縦×横×４バイト。圧縮して配る時の大きさは別","点とつなぎ方、表面の素材と絵を持つ","一秒の標本の数、１標本の量、時間とチャンネルで容量を見積もる"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["大切な知らせや会話は字幕・文章でも読めるようにする","使えない環境にも同じ内容を伝える手段を用意","遊びの動きに合わせ、読み直しや別の言語へ置き換えられるようにする"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-select-media-representations-and-check-a-games-uncompressed-memory-needs';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-spd-game')?.available.includes(id)??false;
 assert.equal(visible(["workshop-keep-game-simulation-consistent-and-reduce-collision-candidates-with-a-grid"]),false);
 assert.equal(visible(["workshop-accelerate-a-repeated-small-rotation-and-check-its-numerical-drift"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(gameMediaRepresentations).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
