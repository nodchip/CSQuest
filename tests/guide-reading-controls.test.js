import test from 'node:test';
import assert from 'node:assert/strict';
import {guideReadingControlsTrials} from '../src/guide-reading-controls.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=guideReadingControlsTrials;
 assert.equal(trials.controls.run([2,0,3,1]).plot.rows.length,4);
 assert.equal(trials.evaluation.run([1]).ok,false);
 assert.equal(trials.interests.run([1]).plot.rows.length,3);
 assert.match(trials.law.run([0]).lines[0],/技術・サービス/);
 assert.match(trials.response.run([1]).lines[0],/マラケシュ条約/);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='guide-reading-controls';
 const visible=done=>unlockedQuestGroups(lateRegionQuestGroups('guide',done,false),questGroupPlans.guide,done).find(group=>group.id==='local-48')?.available.includes(id)??false;
 assert.equal(visible(["guide-training-sources"]),false);
 assert.equal(visible(["guide-training-sources","guide-cross-border-rights"]),true);
 assert.equal(newEntrances[id].scenarios.length,6);
 Object.values(guideReadingControlsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
