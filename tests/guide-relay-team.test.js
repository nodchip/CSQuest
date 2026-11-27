import test from 'node:test';
import assert from 'node:assert/strict';
import {guideRelayTeamTrials} from '../src/guide-relay-team.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('対立の理由と役割の制約を区別し、調整した二つの役を受け入れる',()=>{
 assert.equal(guideRelayTeamTrials.plan.run([0]).ok,false);
 assert.equal(guideRelayTeamTrials.disagreement.run([1,0,2]).ok,true);
 assert.equal(guideRelayTeamTrials.disagreement.run([0,1,2]).ok,false);
 assert.equal(guideRelayTeamTrials.selfAssess.run([0]).ok,true);
 assert.equal(guideRelayTeamTrials.selfAssess.run([1]).ok,true);
 assert.equal(guideRelayTeamTrials.selfAssess.run([2]).ok,false);
 assert.equal(guideRelayTeamTrials.sensitive.run([0]).ok,false);
 assert.equal(guideRelayTeamTrials.sensitive.run([2]).ok,true);
});

test('点検と発表の次に開き、七つの場面で選択の判定を照合する',()=>{
 const id='guide-relay-team';
 const visible=done=>unlockedQuestGroups(lateRegionQuestGroups('guide',done,false),questGroupPlans.guide,done).flatMap(group=>group.available).includes(id);
 assert.equal(visible(['guide-notice-review']),false);
 assert.equal(visible(['guide-notice-review','guide-bridge-briefing']),true);
 assert.equal(newEntrances[id].scenarios.length,7);
 Object.values(guideRelayTeamTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],[0,1],[1,0,2],[1,2,0],[1,0,1]])assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice));
 });
});
