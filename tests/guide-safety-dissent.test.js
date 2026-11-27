import test from 'node:test';
import assert from 'node:assert/strict';
import {guideDissentTrials} from '../src/guide-safety-dissent.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('利害と緊急性で経路を区別し、一律の保護を選ばない',()=>{
 const trials=guideDissentTrials;
 assert.equal(trials.observed.run([1]).ok,false);
 assert.equal(trials.paths.run([1,2,0]).ok,true);
 assert.equal(trials.paths.run([1,0,2]).ok,false);
 assert.equal(trials.urgent.run([2]).ok,true);
 assert.equal(trials.protections.run([0]).ok,false);
 assert.equal(trials.protections.run([1]).ok,true);
 assert.equal(trials.safeguard.run([0]).ok,true);
});

test('掲示と公開判断を終えて開き、六場面で判定が一致する',()=>{
 const id='guide-safety-dissent';
 const visible=done=>unlockedQuestGroups(lateRegionQuestGroups('guide',done,false),questGroupPlans.guide,done).flatMap(group=>group.available).includes(id);
 assert.equal(visible(['guide-public-notices']),false);
 assert.equal(visible(['guide-public-notices','guide-release-quality']),true);
 assert.equal(newEntrances[id].scenarios.length,6);
 Object.values(guideDissentTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],[0,1],[1,2,0],[1,0,2],[0,1,1]])assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice));
 });
});
