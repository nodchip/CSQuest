import test from 'node:test';
import assert from 'node:assert/strict';
import {reuseTrainedInkRecognition} from '../src/workshop-follow-the-image-operations-of-a-trained-digit-recognition-model.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=reuseTrainedInkRecognition;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.layers.run([trials.layers.answer].flat()).plot.rows.map(r=>r[2]),["８×８×１","６×６×８","３×３×８","３・５・８"]);
 assert.deepEqual(trials.learn.run([trials.learn.answer].flat()).plot.rows.map(r=>r[2]),["25、24","29、30","学習は別の300枚"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-follow-the-image-operations-of-a-trained-digit-recognition-model';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-image')?.available.includes(id)??false;
 assert.equal(visible(["workshop-compare-cosine-wavelet-and-fourier-coefficients-for-small-patterns"]),false);
 assert.equal(visible(["workshop-prevent-false-stripes-and-test-whether-a-small-authorship-mark-survives"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(reuseTrainedInkRecognition).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
