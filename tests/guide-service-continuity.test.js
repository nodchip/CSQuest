import test from 'node:test';
import assert from 'node:assert/strict';
import {guideServiceContinuityTrials} from '../src/guide-service-continuity.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

const id='guide-service-continuity';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=guideServiceContinuityTrials;
 assert.deepEqual(Object.values(trials).map(trial=>trial.answer),[0,1,2,1,0]);
 assert.equal(trials.families.run([0]).plot.rows.length,4);
 assert.equal(trials.families.run([1]).ok,false);
 assert.deepEqual(trials.evidence.run([1]).plot.rows.map(row=>row[1]),['69件','190件超']);
 assert.match(newEntrances[id].lesson,/6,912件.*19,000件超/);
 assert.match(trials.evidence.run([1]).lines[0],/見積もりと確認数/);
 assert.match(trials.dependency.run([2]).lines[0],/代わりの手段/);
 assert.equal(trials.continuity.run([0]).ok,false);
 assert.equal(trials.continuity.run([1]).plot.rows.length,3);
 assert.match(trials.recovery.run([0]).lines[0],/別の環境/);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const visible=done=>unlockedQuestGroups(lateRegionQuestGroups('guide',done,false),questGroupPlans.guide,done).find(group=>group.id==='local-62')?.available.includes(id)??false;
 assert.equal(visible(["guide-festival-cultures"]),false);
 assert.equal(visible(["guide-festival-cultures","guide-trusted-reports"]),true);
 assert.equal(newEntrances[id].scenarios.length,5);
 Object.values(guideServiceContinuityTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
