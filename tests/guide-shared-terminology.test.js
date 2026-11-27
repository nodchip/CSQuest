import test from 'node:test';
import assert from 'node:assert/strict';
import {guideSharedTerminologyTrials} from '../src/guide-shared-terminology.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=guideSharedTerminologyTrials;
 assert.deepEqual(Object.values(trials).map(trial=>trial.answer),[0,1,2,0,1]);
 assert.match(trials.describe.run([0]).lines[0],/道具や役割/);
 assert.deepEqual(trials.flags.run([1]).plot.rows.map(row=>row.slice(2)),[['Leader','変わらない'],['Follower','変わらない']]);
 assert.equal(trials.flags.run([0]).ok,false);
 assert.deepEqual(trials.transition.run([2]).plot.rows.map(row=>row.slice(1)),[['受け付ける','受け付けない'],['受け付けない','受け付ける'],['受け付ける','受け付ける']]);
 assert.match(trials.workplace.run([0]).lines[0],/守秘/);
 assert.match(trials.maintain.run([1]).lines[0],/互換性/);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='guide-shared-terminology';
 const visible=done=>unlockedQuestGroups(lateRegionQuestGroups('guide',done,false),questGroupPlans.guide,done).find(group=>group.id==='local-56')?.available.includes(id)??false;
 assert.equal(visible(["guide-access-workshop"]),false);
 assert.equal(visible(["guide-access-workshop","guide-team-review"]),true);
 assert.equal(newEntrances[id].scenarios.length,5);
 Object.values(guideSharedTerminologyTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
