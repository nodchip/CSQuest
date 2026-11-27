import test from 'node:test';
import assert from 'node:assert/strict';
import {guideModerationTrials} from '../src/guide-public-notices.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('批判・個人の記録・異議を区別し、確認と説明を順に進める',()=>{
 const trials=guideModerationTrials;
 assert.equal(trials.opinion.run([0]).ok,false);
 assert.equal(trials.narrow.run([0]).ok,true);
 assert.equal(trials.context.run([1]).ok,false);
 assert.equal(trials.procedure.run([1,0,3,2]).ok,true);
 assert.equal(trials.procedure.run([1,3,0,2]).ok,false);
 assert.equal(trials.responsibility.run([1]).ok,true);
 assert.equal(trials.appeal.run([0]).ok,true);
 assert.equal(trials.appeal.run([2]).ok,false);
});

test('集まりと調査を終えた後に開き、七場面で判定を照合する',()=>{
 const id='guide-public-notices';
 const visible=done=>unlockedQuestGroups(lateRegionQuestGroups('guide',done,false),questGroupPlans.guide,done).flatMap(group=>group.available).includes(id);
 assert.equal(visible(['guide-privacy-context']),false);
 assert.equal(visible(['guide-privacy-context','guide-research-privacy']),true);
 assert.equal(newEntrances[id].scenarios.length,7);
 Object.values(guideModerationTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],[0,1],[1,0,3,2],[1,3,0,2],[1,0,3,1]])assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice));
 });
});
