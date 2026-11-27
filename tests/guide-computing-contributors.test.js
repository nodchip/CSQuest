import test from 'node:test';
import assert from 'node:assert/strict';
import {guideComputingContributorsTrials} from '../src/guide-computing-contributors.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=guideComputingContributorsTrials;
 assert.deepEqual(Object.values(trials).map(trial=>trial.answer),[1,0,2,1,0]);
 assert.match(trials.transition.run([1]).lines[0],/Scout/);
 assert.deepEqual(trials.edit.run([0]).plot.rows.map(row=>row.slice(1)),[['A X Y B C','B の前'],['A X B Y C','C の前']]);
 assert.equal(trials.edit.run([1]).ok,false);
 assert.match(trials.collaboration.run([2]).lines[0],/別の競合/);
 assert.deepEqual(trials.bridge.run([1]).plot.rows.map(row=>row.slice(1)),[['届く','ある'],['届く','ない'],['C に届かない','ない']]);
 assert.equal(trials.exhibit.run([0]).plot.rows.length,3);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='guide-computing-contributors';
 const visible=done=>unlockedQuestGroups(lateRegionQuestGroups('guide',done,false),questGroupPlans.guide,done).find(group=>group.id==='local-58')?.available.includes(id)??false;
 assert.equal(visible(["guide-shared-terminology","guide-learning-routes"]),false);
 assert.equal(visible(["guide-shared-terminology","guide-learning-routes","guide-structural-routes"]),true);
 assert.equal(newEntrances[id].scenarios.length,5);
 Object.values(guideComputingContributorsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
