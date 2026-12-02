import test from 'node:test';
import assert from 'node:assert/strict';
import {gameGenreChoices} from '../src/workshop-classify-game-genres-by-their-dominant-actions-and-player-goals.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=gameGenreChoices;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["歩き、出来事と手がかりを見つける","人物として選び、物語と力の変化を経験","限られた資源をどう使うか計画する。時間が常に進む形式もある"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["いま何をするか、時間が進むかを伝える","誰と、どんな目的で遊ぶかを分ける","操作の練習と目標を、開始時に見つけられるようにする"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-classify-game-genres-by-their-dominant-actions-and-player-goals';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-spd-game')?.available.includes(id)??false;
 assert.equal(visible(["workshop-connect-game-rules-emerging-play-and-the-experience-players-report"]),false);
 assert.equal(visible(["workshop-iterate-a-game-interface-with-different-players-and-accessible-controls"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(gameGenreChoices).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('the player operates and compares results before continuing',()=>{
 const id="workshop-classify-game-genres-by-their-dominant-actions-and-player-goals";
 const trials=[[[["explore","search","run"],"隠し通路を見つけた"],[["role","promise","run"],"広場の仲間になった"],[["plan","west","west","run"],"入口と舞台 2個・0個"],[["gather","west","east","run"],"入口と舞台 1個・1個"]],[[["rush","wait","west","run"],"二か所に置く前に砂が落ち切った"],[["sign","practice","run"],"砂時計を返す前に練習した"],[["begin","west","east","run"],"二拍以内に二か所へ置けた"]]];
 for(const [stage,comparisons] of trials.entries()){
  const actions=[];
  assert.equal(replayWorkshopExperiment(id,stage,actions).done,false);
  for(const [i,[trial,expected]] of comparisons.entries()){
   actions.push(...trial);
   const view=replayWorkshopExperiment(id,stage,actions);
   assert.ok(view.observations.at(-1).includes(expected),view.observations.at(-1));
   assert.equal(view.done,i===comparisons.length-1);
  }
 }
});
