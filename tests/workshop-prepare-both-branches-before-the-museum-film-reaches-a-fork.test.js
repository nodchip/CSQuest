import test from 'node:test';
import assert from 'node:assert/strict';
import {branchingFilmBuffers} from '../src/workshop-prepare-both-branches-before-the-museum-film-reaches-a-fork.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=branchingFilmBuffers;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.buffer.run([trials.buffer.answer].flat()).plot.rows.map(r=>r[2]),["右の場面の冒頭","左の場面の冒頭","同時に他の読み込みはない"]);
 assert.deepEqual(trials.transition.run([trials.transition.answer].flat()).plot.rows.map(r=>r[2]),["分かれ道の静止画と選んだ道の名前を出す","左を選んだという状態を保つ","字幕と文章でも同じ内容を表示する"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-prepare-both-branches-before-the-museum-film-reaches-a-fork';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-immersion')?.available.includes(id)??false;
 assert.equal(visible(["workshop-choose-which-sensors-track-a-head-body-and-hand"]),false);
 assert.equal(visible(["workshop-measure-a-view-update-from-motion-to-light-and-reduce-its-cost"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(branchingFilmBuffers).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
