import test from 'node:test';
import assert from 'node:assert/strict';
import {gamePlatformInputAndHci} from '../src/workshop-adapt-the-same-game-actions-to-keys-touch-controllers-and-tracking.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=gamePlatformInputAndHci;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["現在選んでいる場所と、決定・戻るが分かる","押せる範囲、隣との間と、触れた時の反応を確認","姿勢や位置を測る。追跡が不明な時は別の操作を使える"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["結果を触覚で伝える。利用しない人には別の手がかり","外の機器で測る方法や端末側で測る方法で場所や精度が異なる","どの操作が通ったか、分かる形で確認できる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-adapt-the-same-game-actions-to-keys-touch-controllers-and-tracking';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-spd-game')?.available.includes(id)??false;
 assert.equal(visible(["workshop-compare-early-television-games-portable-devices-and-shared-virtual-spaces"]),false);
 assert.equal(visible(["workshop-compare-game-platforms-by-memory-heat-display-and-network-budgets"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(gamePlatformInputAndHci).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
