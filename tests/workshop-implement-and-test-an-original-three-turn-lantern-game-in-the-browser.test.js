import test from 'node:test';
import assert from 'node:assert/strict';
import {threeTurnLanternPrototype} from '../src/workshop-implement-and-test-an-original-three-turn-lantern-game-in-the-browser.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=threeTurnLanternPrototype;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["その灯りを点ける。一度点いた灯りを選んでも一手使う","一手使い、変化なし","三手以内に二つ点けば達成。三手で点かなければ時間切れ"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["勝つ・時間切れ・最初から再開を試す","配る形を作り、別の画面や入力と性能も比べる","訳した表示と手順、遠隔で使う場合の失敗と同期を必要に応じて確認"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-implement-and-test-an-original-three-turn-lantern-game-in-the-browser';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-spd-game')?.available.includes(id)??false;
 assert.equal(visible(["workshop-draw-an-original-indexed-model-and-review-how-a-graphics-api-uses-it"]),false);
 assert.equal(visible(["workshop-select-an-engine-and-development-tools-for-a-story-or-three-dimensional-game"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(threeTurnLanternPrototype).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

import {playLanternTurn} from '../src/workshop-implement-and-test-an-original-three-turn-lantern-game-in-the-browser.js';

test('three-turn lantern rules handle repeated moves, victory, and the turn limit',()=>{
 const start={turns:0,east:false,west:false,result:'playing'};
 const repeat=['east','east','west'].reduce(playLanternTurn,start);
 assert.deepEqual(repeat,{turns:3,east:true,west:true,result:'complete'});
 const lost=['wait','east','wait'].reduce(playLanternTurn,start);
 assert.deepEqual(lost,{turns:3,east:true,west:false,result:'expired'});
 assert.equal(playLanternTurn(lost,'west'),lost);
 assert.equal(playLanternTurn(start,'unknown'),start);
});
