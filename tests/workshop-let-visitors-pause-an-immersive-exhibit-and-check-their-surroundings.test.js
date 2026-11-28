import test from 'node:test';
import assert from 'node:assert/strict';
import {stopAndLookOutsideExhibit} from '../src/workshop-let-visitors-pause-an-immersive-exhibit-and-check-their-surroundings.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=stopAndLookOutsideExhibit;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.lookAway.run([trials.lookAway.answer].flat()).plot.rows.map(r=>r[2]),["短い操作で止める","音量を選べ、表示を閉じて戻る","静止した説明と、操作の続き"]);
 assert.deepEqual(trials.space.run([trials.space.answer].flat()).plot.rows.map(r=>r[2]),["歩ける区画を分ける","係が止める、境界、本人が退出する動作","座る・動く絵を止める"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-let-visitors-pause-an-immersive-exhibit-and-check-their-surroundings';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-sep')?.available.includes(id)??false;
 assert.equal(visible(["workshop-make-the-exhibits-light-and-sound-cues-available-in-other-forms"]),false);
 assert.equal(visible(["workshop-share-a-room-plan-without-exposing-private-scans-or-location-tags"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(stopAndLookOutsideExhibit).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
