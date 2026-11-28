import test from 'node:test';
import assert from 'node:assert/strict';
import {lampIndependencePathsCases} from '../src/workshop-close-or-open-an-evidence-path-before-reading-the-lamps.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=lampIndependencePathsCases;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0,2]);
 assert.deepEqual(trials.fork.run([trials.fork.answer].flat()).plot.rows.map(r=>r[2]),["通る","閉じる","閉じる"]);
 assert.deepEqual(trials.collider.run([trials.collider.answer].flat()).plot.rows.map(r=>r[2]),["この道筋は閉じる","この道筋は開く","Xの子を観測したので道筋は開く"]);
 assert.deepEqual(trials.blanket.run([trials.blanket.answer].flat()).plot.rows.map(r=>r[1]),["A、BはXの親","CはXの子","DはXの子のもう一つの親","EはXの孫"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-close-or-open-an-evidence-path-before-reading-the-lamps';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='reason-about-uncertainty-over-time-and-between-people')?.available.includes(id)??false;
 assert.equal(visible(["workshop-cover-the-ledgers-when-the-expected-damage-justifies-it"]),false);
 assert.equal(visible(["workshop-sum-only-the-hidden-weather-states-that-are-needed"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(lampIndependencePathsCases).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
