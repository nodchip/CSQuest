import test from 'node:test';
import assert from 'node:assert/strict';
import {guideAccessibleServicesTrials} from '../src/guide-accessible-services.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=guideAccessibleServicesTrials;
 assert.deepEqual(trials.contrast.run([0]).plot.rows.map(row=>row[2]),['4.4781 : 1','4.5422 : 1']);
 assert.equal(trials.contrast.run([1]).ok,false);
 assert.equal(trials.interactions.run([1]).ok,false);
 assert.match(trials.laws.run([0]).lines[0],/適用条件/);
 assert.equal(trials.team.run([2]).ok,false);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='guide-accessible-services';
 const visible=done=>unlockedQuestGroups(lateRegionQuestGroups('guide',done,false),questGroupPlans.guide,done).find(group=>group.id==='local-36')?.available.includes(id)??false;
 assert.equal(visible(["guide-river-observations","guide-context-directions"]),false);
 assert.equal(visible(["guide-river-observations","guide-context-directions","guide-notice-exposure"]),true);
 assert.equal(newEntrances[id].scenarios.length,6);
 Object.values(guideAccessibleServicesTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
