import test from 'node:test';
import assert from 'node:assert/strict';
import {imageKernelStrategies} from '../src/workshop-flip-a-filter-kernel-and-compare-blur-with-sharpening.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=imageKernelStrategies;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,0]);
 assert.deepEqual(trials.direction.run([trials.direction.answer].flat()).plot.rows.map(r=>r[2]),["置いた順で画素に掛ける","左が+1、中央が0、右が−1"]);
 assert.deepEqual(trials.blur.run([trials.blur.answer].flat()).plot.rows.map(r=>r[2]),["九つに同じ量","上下左右は2/16、角は1/16","二つを順にかける"]);
 assert.deepEqual(trials.sharp.run([trials.sharp.answer].flat()).plot.rows.map(r=>r[2]),["この窓の係数の和は0","範囲外の値は最後に扱う","ノイズも強まるか確かめる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-flip-a-filter-kernel-and-compare-blur-with-sharpening';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-image')?.available.includes(id)??false;
 assert.equal(visible(["workshop-read-color-histograms-and-stretch-contrast-without-using-outliers"]),false);
 assert.equal(visible(["workshop-rotate-the-hue-of-four-pigments-and-keep-the-gray-sample"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(imageKernelStrategies).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
