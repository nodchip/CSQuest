import test from 'node:test';
import assert from 'node:assert/strict';
import {paintInkBands} from '../src/workshop-paint-a-cel-shaded-ball-with-three-bands-and-an-outline.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=paintInkBands;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0,2]);
 assert.deepEqual(trials.illustrate.run([trials.illustrate.answer].flat()).plot.rows.map(r=>r[2]),["輪郭の内側まで塗る","ふち2画素を濃くする"]);
 assert.deepEqual(trials.fragment.run([trials.fragment.answer].flat()).plot.rows.map(r=>r[2]),["6画素","1画素","8画素","2画素未満は輪郭色を優先"]);
 assert.deepEqual(trials.recognize.run([trials.recognize.answer].flat()).plot.rows.map(r=>r[2]),["完成画像だけ","完成画像だけ","調べられない"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-paint-a-cel-shaded-ball-with-three-bands-and-an-outline';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-shading')?.available.includes(id)??false;
 assert.equal(visible(["workshop-trace-light-inside-wax-and-check-the-edge-of-a-soft-shadow"]),false);
 assert.equal(visible(["workshop-synthesize-a-view-and-mark-places-absent-from-both-images"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(paintInkBands).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
