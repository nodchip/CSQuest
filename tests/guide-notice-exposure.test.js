import test from 'node:test';
import assert from 'node:assert/strict';
import {guideNoticeExposureTrials} from '../src/guide-notice-exposure.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=guideNoticeExposureTrials;
 assert.equal(trials.experiment.run([1]).ok,false);
 assert.match(trials.experiment.run([0]).lines[0],/0.11標準偏差/);
 assert.equal(trials.experiment.run([0]).plot.rows.length,2);
 assert.equal(trials.evaluate.run([0]).ok,false);
 assert.equal(trials.wellbeing.run([2]).plot.rows.length,3);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='guide-notice-exposure';
 const visible=done=>unlockedQuestGroups(lateRegionQuestGroups('guide',done,false),questGroupPlans.guide,done).find(group=>group.id==='local-36')?.available.includes(id)??false;
 assert.equal(visible(["guide-river-observations"]),false);
 assert.equal(visible(["guide-river-observations","guide-context-directions"]),true);
 assert.equal(newEntrances[id].scenarios.length,7);
 Object.values(guideNoticeExposureTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
