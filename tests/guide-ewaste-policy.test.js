import test from 'node:test';
import assert from 'node:assert/strict';
import {guideEwastePolicyTrials} from '../src/guide-ewaste-policy.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=guideEwastePolicyTrials;
 assert.equal(trials.estimate.run([1]).ok,false);
 assert.match(trials.estimate.run([0]).lines[0],/100台.*27台.*73台/);
 assert.match(newEntrances['guide-ewaste-policy'].lesson,/6,200万トン.*22.3％/);
 assert.deepEqual(trials.plans.run([1]).plot.rows.map(row=>row.slice(1)),[['0','0','6'],['0','6','0'],['3','3','0']]);
 assert.equal(trials.societies.run([2]).ok,false);
 assert.match(trials.borders.run([2]).lines[0],/事前通告と同意/);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='guide-ewaste-policy';
 const visible=done=>unlockedQuestGroups(lateRegionQuestGroups('guide',done,false),questGroupPlans.guide,done).find(group=>group.id==='local-30')?.available.includes(id)??false;
 assert.equal(visible(["guide-mentored-work","guide-credentials-codes"]),false);
 assert.equal(visible(["guide-mentored-work","guide-credentials-codes","guide-technology-values"]),true);
 assert.equal(newEntrances[id].scenarios.length,7);
 Object.values(guideEwastePolicyTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
