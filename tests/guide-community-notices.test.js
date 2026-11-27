import test from 'node:test';
import assert from 'node:assert/strict';
import {guideCommunityTrials} from '../src/guide-community-notices.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('四人の声を区別し、二つの通行案内を受け入れる',()=>{
 const trial=guideCommunityTrials.stakeholders;
 assert.equal(trial.run([2,0,1,3]).ok,true);
 assert.equal(trial.run([2,1,0,3]).ok,false);
 assert.deepEqual(trial.run([2,0,1,3]).plot.rows.map(row=>row[0]),['丘の歌の教え手','川辺の地図の描き手','夜の運び手','案内所の当番']);
 const alternatives=guideCommunityTrials.nextPlan;
 assert.deepEqual(alternatives.alternateAnswers,[[1]]);
 assert.equal(alternatives.run([0]).ok,true);
 assert.equal(alternatives.run([1]).ok,true);
 assert.equal(alternatives.run([0,1]).ok,false);
 assert.equal(alternatives.run([3]).ok,false);
});

test('提案の根拠と調査を終えてから開き、七つの場面で判定を照合する',()=>{
 const id='guide-community-notices';
 const visible=done=>unlockedQuestGroups(lateRegionQuestGroups('guide',done,false),questGroupPlans.guide,done).flatMap(group=>group.available).includes(id);
 const prerequisites=['guide-study-plan','guide-notice-arguments'];
 assert.equal(visible(prerequisites.slice(0,1)),false);
 assert.equal(visible(prerequisites),true);
 assert.equal(newEntrances[id].scenarios.length,7);
 Object.values(guideCommunityTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],[0,1],[2,0,1,3],[3,1,0,2]])assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice));
 });
});
