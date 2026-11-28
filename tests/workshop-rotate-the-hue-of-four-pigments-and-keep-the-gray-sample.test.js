import test from 'node:test';
import assert from 'node:assert/strict';
import {rotateGlazedPigments} from '../src/workshop-rotate-the-hue-of-four-pigments-and-keep-the-gray-sample.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=rotateGlazedPigments;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.hue.run([trials.hue.answer].flat()).plot.rows.map(r=>r[2]),["色相を+120°","色相を+120°","色相を+120°","他の見本と同じ処理"]);
 assert.deepEqual(trials.measure.run([trials.measure.answer].flat()).plot.rows.map(r=>r[2]),["元の色相から角度を足す","同じVでも違う色は同じ明るさに感じるとは限らない","灰色は R=G=B"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-rotate-the-hue-of-four-pigments-and-keep-the-gray-sample';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-image')?.available.includes(id)??false;
 assert.equal(visible(["workshop-clean-a-speck-or-fill-a-hole-by-changing-the-order-of-binary-filters"]),false);
 assert.equal(visible(["workshop-read-color-histograms-and-stretch-contrast-without-using-outliers"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(rotateGlazedPigments).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
