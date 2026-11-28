import test from 'node:test';
import assert from 'node:assert/strict';
import {reduceGameInjuryRisk} from '../src/workshop-review-hand-and-shoulder-strain-in-a-local-lantern-tournament.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=reduceGameInjuryRisk;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["台と椅子の高さ、手に合う道具と中立に近い姿勢","道具を無理なく届く位置へ動かす","練習や試合の区切り、調整・休憩と別の操作を使えるか"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["手や肩を無理に曲げたり伸ばしたりする時間","休みや停止を、試合の取り決めと両立して選べたか","訴えや相談先を扱い、会場の点検で病名を決めない"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-review-hand-and-shoulder-strain-in-a-local-lantern-tournament';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-spd-sep-game')?.available.includes(id)??false;
 assert.equal(visible(["workshop-find-and-retest-usability-problems-in-an-original-lantern-game"]),false);
 assert.equal(visible(["workshop-give-a-lantern-game-visual-auditory-and-input-alternatives"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(reduceGameInjuryRisk).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
