import test from 'node:test';
import assert from 'node:assert/strict';
import {clothTransformComparison} from '../src/workshop-compare-cosine-wavelet-and-fourier-coefficients-for-small-patterns.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=clothTransformComparison;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2,1]);
 assert.deepEqual(trials.cosine.run([trials.cosine.answer].flat()).plot.rows.map(r=>r[2]),["画素と重みの積の和","上下に明暗が違う","左右には差がない"]);
 assert.deepEqual(trials.haar.run([trials.haar.answer].flat()).plot.rows.map(r=>r[2]),["（左−右）÷2","平均どうしの差も半分にする"]);
 assert.deepEqual(trials.fourier.run([trials.fourier.answer].flat()).plot.rows.map(r=>r[2]),["正負の周波数の対","値がどの係数へまとまるかを比較"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-compare-cosine-wavelet-and-fourier-coefficients-for-small-patterns';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-image')?.available.includes(id)??false;
 assert.equal(visible(["workshop-restore-missing-mosaic-cells-by-solving-a-discrete-poisson-problem"]),false);
 assert.equal(visible(["workshop-compress-repeated-image-values-and-count-the-cost-of-the-codebook"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(clothTransformComparison).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
