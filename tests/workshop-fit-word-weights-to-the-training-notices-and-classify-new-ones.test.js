import test from 'node:test';
import assert from 'node:assert/strict';
import {TrainedNoticeNeighbors} from '../src/workshop-fit-word-weights-to-the-training-notices-and-classify-new-ones.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=TrainedNoticeNeighbors;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0,2]);
 assert.deepEqual(trials.fit.run([trials.fit.answer].flat()).plot.rows.map(r=>r[3]),["訓練","訓練","訓練","訓練","試験","試験"]);
 assert.deepEqual(trials.neighbors.run([trials.neighbors.answer].flat()).plot.rows.map(r=>r[4]),["6.246","2.402"]);
 assert.deepEqual(trials.limits.run([trials.limits.answer].flat()).plot.rows.map(r=>r[2]),["四語が各１","四語が各１"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-fit-word-weights-to-the-training-notices-and-classify-new-ones';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='read-meaning-in-the-words-and-their-context')?.available.includes(id)??false;
 assert.equal(visible(["workshop-extract-who-carried-what-and-whether-it-arrived"]),false);
 assert.equal(visible(["workshop-keep-a-negation-in-translation-even-when-word-overlap-is-high"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(TrainedNoticeNeighbors).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
