import test from 'node:test';
import assert from 'node:assert/strict';
import {guideContextDirectionsTrials,contextRoute} from '../src/guide-context-directions.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=guideContextDirectionsTrials;
 assert.match(contextRoute({position:'east',status:'open',fresh:true}),/候補/);
 assert.match(contextRoute({position:'east',status:'open',fresh:false}),/分からない/);
 assert.match(contextRoute({position:'west',status:'open',fresh:true}),/ほかの道/);
 assert.match(contextRoute({position:null,status:'open',fresh:true}),/岸を手で選べる/);
 assert.match(contextRoute({position:null,status:'closed',fresh:true}),/休止/);
 assert.equal(trials.privacy.run([0]).ok,false);
 assert.match(trials.correction.run([0]).lines[0],/利用者が変えられる/);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='guide-context-directions';
 const visible=done=>unlockedQuestGroups(lateRegionQuestGroups('guide',done,false),questGroupPlans.guide,done).find(group=>group.id==='local-34')?.available.includes(id)??false;
 assert.equal(visible(["guide-lantern-lifecycle","guide-system-footprint"]),false);
 assert.equal(visible(["guide-lantern-lifecycle","guide-system-footprint","guide-river-observations"]),true);
 assert.equal(newEntrances[id].scenarios.length,6);
 Object.values(guideContextDirectionsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
