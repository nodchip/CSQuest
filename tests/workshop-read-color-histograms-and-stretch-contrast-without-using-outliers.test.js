import test from 'node:test';
import assert from 'node:assert/strict';
import {colorHistogramStretch} from '../src/workshop-read-color-histograms-and-stretch-contrast-without-using-outliers.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=colorHistogramStretch;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.distribution.run([trials.distribution.answer].flat()).plot.rows.map(r=>r[2]),["各１","各１","場所は使わない"]);
 assert.deepEqual(trials.stretch.run([trials.stretch.answer].flat()).plot.rows.map(r=>r[2]),["0に対応させる","255に対応させる","（値−8）÷（200−8）×255"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-read-color-histograms-and-stretch-contrast-without-using-outliers';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-image')?.available.includes(id)??false;
 assert.equal(visible(["workshop-label-the-patches-of-a-cloth-and-measure-their-shapes"]),false);
 assert.equal(visible(["workshop-clean-a-speck-or-fill-a-hole-by-changing-the-order-of-binary-filters"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(colorHistogramStretch).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
