import test from 'node:test';
import assert from 'node:assert/strict';
import {samplingAndMark} from '../src/workshop-prevent-false-stripes-and-test-whether-a-small-authorship-mark-survives.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=samplingAndMark;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.sampling.run([trials.sampling.answer].flat()).plot.rows.map(r=>r[2]),["8点の位置で余弦の値を取る","同じ8点で余弦の値を取る","計測点は n/8、nは整数"]);
 assert.deepEqual(trials.mark.run([trials.mark.answer].flat()).plot.rows.map(r=>r[2]),["1、0","1、0","絵の明るさを少しずつ丸める"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-prevent-false-stripes-and-test-whether-a-small-authorship-mark-survives';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-image')?.available.includes(id)??false;
 assert.equal(visible(["workshop-compress-repeated-image-values-and-count-the-cost-of-the-codebook"]),false);
 assert.equal(visible(["workshop-compare-cosine-wavelet-and-fourier-coefficients-for-small-patterns"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(samplingAndMark).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
