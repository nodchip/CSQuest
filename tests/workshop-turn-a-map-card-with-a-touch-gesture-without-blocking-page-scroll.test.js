import test from 'node:test';
import assert from 'node:assert/strict';
import {pointerCardPressFlow} from '../src/workshop-turn-a-map-card-with-a-touch-gesture-without-blocking-page-scroll.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=pointerCardPressFlow;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.gesture.run([trials.gesture.answer].flat()).plot.rows.map(r=>r[2]),["+10 CSS画素","+55 CSS画素","縦の絶対値より横が大きい"]);
 assert.deepEqual(trials.cancel.run([trials.cancel.answer].flat()).plot.rows.map(r=>r[2]),["まだ札は変えない","規則を満たすときだけ札を変える","触れた状態を片付ける"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-turn-a-map-card-with-a-touch-gesture-without-blocking-page-scroll';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-interaction')?.available.includes(id)??false;
 assert.equal(visible(["workshop-keep-an-immersive-exhibit-easy-to-stop-and-clear-of-obstacles"]),false);
 assert.equal(visible(["workshop-move-a-game-piece-to-the-flag-with-buttons-or-arrow-keys"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(pointerCardPressFlow).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
