import test from 'node:test';
import assert from 'node:assert/strict';
import {imageRedundancyPacking} from '../src/workshop-compress-repeated-image-values-and-count-the-cost-of-the-codebook.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=imageRedundancyPacking;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.runs.run([trials.runs.answer].flat()).plot.rows.map(r=>r[2]),["Ａを８回","色と回数の組を４つ","８画素で16ビット"]);
 assert.deepEqual(trials.huffman.run([trials.huffman.answer].flat()).plot.rows.map(r=>r[2]),["0","10","110","111"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-compress-repeated-image-values-and-count-the-cost-of-the-codebook';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-image')?.available.includes(id)??false;
 assert.equal(visible(["workshop-restore-a-painted-panel-without-magnifying-its-noise"]),false);
 assert.equal(visible(["workshop-restore-missing-mosaic-cells-by-solving-a-discrete-poisson-problem"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(imageRedundancyPacking).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
