import test from 'node:test';
import assert from 'node:assert/strict';
import {guideWorkforceAccessTrials} from '../src/guide-workforce-access.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=guideWorkforceAccessTrials;
 assert.deepEqual(Object.values(trials).map(trial=>trial.answer),[1,0,2,1,0,2]);
 assert.deepEqual(trials.capacity.run([1]).plot.rows.map(row=>row.slice(1)),[['12','18'],['24','6'],['18','12']]);
 assert.equal(trials.capacity.run([0]).ok,false);
 assert.match(trials.skills.run([0]).lines[0],/品質/);
 assert.deepEqual(trials.access.run([2]).plot.rows[0].slice(1),['82％','56％','26']);
 assert.match(trials.exposure.run([0]).lines[0],/仕事を失った人を数えた帳面/);
 assert.match(trials.exposure.run([1]).lines[0],/四人のうち一人/);
 assert.match(newEntrances['guide-workforce-access'].lesson,/ILO.*四分の一/);
 assert.equal(trials.roles.run([0]).plot.rows.length,3);
 assert.match(trials.plan.run([2]).lines[0],/住民が使える経路/);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='guide-workforce-access';
 const visible=done=>unlockedQuestGroups(lateRegionQuestGroups('guide',done,false),questGroupPlans.guide,done).find(group=>group.id==='local-50')?.available.includes(id)??false;
 assert.equal(visible(["guide-reading-controls","guide-market-services"]),false);
 assert.equal(visible(["guide-reading-controls","guide-market-services","guide-message-market"]),true);
 assert.equal(newEntrances[id].scenarios.length,6);
 Object.values(guideWorkforceAccessTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
