import test from 'node:test';
import assert from 'node:assert/strict';
import {clothRegionMetrics} from '../src/workshop-label-the-patches-of-a-cloth-and-measure-their-shapes.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=clothRegionMetrics;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.components.run([trials.components.answer].flat()).plot.rows.map(r=>r[2]),["上下左右でひと続き","方形と角だけが触れる","どの白い画素からも離れる"]);
 assert.deepEqual(trials.features.run([trials.features.answer].flat()).plot.rows.map(r=>r[2]),["画素中心の平均","五つの座標をそれぞれ平均"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-label-the-patches-of-a-cloth-and-measure-their-shapes';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-image')?.available.includes(id)??false;
 assert.equal(visible(["workshop-keep-gaze-control-and-augmented-reality-labels-clear-when-tracking-changes"]),false);
 assert.equal(visible(["workshop-clarify-what-a-visitor-means-and-check-the-whole-dialogue-result"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(clothRegionMetrics).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
