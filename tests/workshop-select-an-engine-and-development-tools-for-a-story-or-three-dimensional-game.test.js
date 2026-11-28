import test from 'node:test';
import assert from 'node:assert/strict';
import {gameEngineAndToolChoice} from '../src/workshop-select-an-engine-and-development-tools-for-a-story-or-three-dimensional-game.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=gameEngineAndToolChoice;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["Twineのような道具で分岐と表示を試せる","Phaserなどの2Dの描画や入力を使える場合がある","Godotなどで場面・カメラ・物理を用意し、目的の機器での出力を確認"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["利用や配布、変更の条件をそれぞれ確認","素材の権利と必要な表記を別に確認","選ぶ、戻る、読みやすさ、動く速さなどを目標に合わせる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-select-an-engine-and-development-tools-for-a-story-or-three-dimensional-game';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-spd-game')?.available.includes(id)??false;
 assert.equal(visible(["workshop-replace-a-smooth-game-fragment-shader-with-a-two-band-shader"]),false);
 assert.equal(visible(["workshop-draw-an-original-indexed-model-and-review-how-a-graphics-api-uses-it"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(gameEngineAndToolChoice).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
