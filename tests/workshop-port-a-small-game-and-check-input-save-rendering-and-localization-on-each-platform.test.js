import test from 'node:test';
import assert from 'node:assert/strict';
import {portableGameVerification} from '../src/workshop-port-a-small-game-and-check-input-save-rendering-and-localization-on-each-platform.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=portableGameVerification;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["三手の数え方と勝つ条件をそろえ、別の入力でも同じ操作に対応させる","使える書式、容量、端末ごとの速度。描画回数と規則を分ける","場所や許可、以前の版のデータを読み直す条件を確認"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["文字の長さや向き、ボタンと案内が読める","前の版から戻して、勝ち・負け・途中が同じ状態","装置ごとの入力、解像度や熱、通信の制約も把握"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-port-a-small-game-and-check-input-save-rendering-and-localization-on-each-platform';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-spd-game')?.available.includes(id)??false;
 assert.equal(visible(["workshop-iterate-a-game-interface-with-different-players-and-accessible-controls"]),false);
 assert.equal(visible(["workshop-classify-game-genres-by-their-dominant-actions-and-player-goals"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(portableGameVerification).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
