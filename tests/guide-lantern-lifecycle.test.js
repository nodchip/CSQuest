import test from 'node:test';
import assert from 'node:assert/strict';
import {guideLanternLifecycleTrials,lanternLifecyclePlans,lanternLifecycleTotal} from '../src/guide-lantern-lifecycle.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=guideLanternLifecycleTrials;
 assert.deepEqual(lanternLifecyclePlans.map(plan=>lanternLifecycleTotal(plan,0.2)),[77,96]);
 assert.deepEqual(lanternLifecyclePlans.map(plan=>lanternLifecycleTotal(plan,0.5)),[167,132]);
 assert.equal(trials.totals.run([1]).ok,false);
 assert.equal(trials.network.run([1]).plot.rows.length,3);
 assert.match(trials.guidelines.run([0]).lines[0],/共用の設備をどう数えたか/);
 assert.match(newEntrances['guide-lantern-lifecycle'].lesson,/ITU-T L\.1410/);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='guide-lantern-lifecycle';
 const visible=done=>unlockedQuestGroups(lateRegionQuestGroups('guide',done,false),questGroupPlans.guide,done).find(group=>group.id==='local-32')?.available.includes(id)??false;
 assert.equal(visible(["guide-technology-values"]),false);
 assert.equal(visible(["guide-technology-values","guide-ewaste-policy"]),true);
 assert.equal(newEntrances[id].scenarios.length,7);
 Object.values(guideLanternLifecycleTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
