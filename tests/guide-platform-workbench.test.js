import assert from 'node:assert/strict';
import test from 'node:test';
import {
 locationWorkbench,mobileBuilds,routeBreakdown,runPlatformScript,runPlatformStudy,scriptOrder,studyOrder,
 testSensorRule,workbenchTrials,
} from '../src/guide-platform-workbench.js';
import {newEntrances} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('pure route calculations are independent of mobile authorization and remote responses',()=>{
 assert.equal(routeBreakdown([7,9,4]),20);
 assert.equal(routeBreakdown([3,2]),5);
 assert.equal(routeBreakdown([]),0);
 assert.deepEqual(locationWorkbench('fallback'),[
  {status:'ok',region:'north'},{status:'ok',region:'south'},{status:'offline',region:'south'},{status:'server',region:'north'},
 ]);
 assert.deepEqual(locationWorkbench('fixed').map(item=>item.status),['ok','ok','empty','empty']);
 assert.deepEqual(locationWorkbench('wait').map(item=>item.status),['ok','waiting','waiting','server']);
});

test('the matching language and environment allow each supplied project to finish its checks',()=>{
 assert.deepEqual(mobileBuilds(0),[
  {language:'Kotlin',environment:'Android Studio',checked:true},
  {language:'Swift',environment:'Xcode',checked:true},
 ]);
 assert.deepEqual(mobileBuilds(1).map(item=>item.checked),[false,false]);
 assert.deepEqual(mobileBuilds(2).map(item=>item.checked),[true,false]);
});

test('boundary input reveals the fault missed by ordinary input',()=>{
 assert.deepEqual(testSensorRule('normal'),[{value:12,expected:'on',actual:'on'}]);
 assert.deepEqual(testSensorRule('faulty'),[
  {value:9,expected:'off',actual:'off'},{value:10,expected:'on',actual:'off'},{value:12,expected:'on',actual:'on'},
 ]);
 assert(testSensorRule('fixed').every(({expected,actual})=>expected===actual));
});

test('study requires baseline, prediction and transfer to the device',()=>{
 assert.equal(runPlatformStudy([0,2,1,3,4]).ok,false);
 assert.equal(runPlatformStudy([0,1,2,3]).ok,false);
 assert.equal(runPlatformStudy([0,1,2,3,4,5]).ok,false);
 assert.equal(runPlatformStudy(studyOrder).ok,true);
});

test('script execution distinguishes a valid pipeline, early count and a failed batch',()=>{
 assert.equal(runPlatformScript([2,0,1,3]).ok,false);
 assert.match(runPlatformScript([2,0,1,3]).lines.join(' '),/数を行に絞ることはできない/);
 assert.equal(runPlatformScript([4,2,1,0,3]).ok,false);
 assert.equal(runPlatformScript([2,1,0]).ok,false);
 assert.equal(runPlatformScript(scriptOrder).ok,true);
 assert.match(runPlatformScript(scriptOrder).lines.at(-1),/3 件/);
 assert.match(workbenchTrials.batch.run([0]).lines[2],/読めない巻物。0 件/);
 assert.match(workbenchTrials.batch.run([2]).lines[2],/読めない巻物。読込み失敗/);
});

test('the grouped projects require both devices quests, preserve progress and gate each answer',()=>{
 const available=done=>unlockedQuestGroups(lateRegionQuestGroups('guide',done,true),questGroupPlans.guide,done)
  .flatMap(group=>group.available);
 const questId='guide-platform-workbench';
 assert(!available(['guide-platform-budgets']).includes(questId));
 assert(available(['guide-platform-budgets','guide-platform-io']).includes(questId));
 assert(available([questId]).includes(questId));
 const {scenarios}=newEntrances[questId];
 assert.equal(scenarios.length,8);
 for(const scenario of scenarios){
  const id=scenario.operationTrial.replace('spd-workbench-','');
  if(id==='study')assert.deepEqual(scenario.answer,studyOrder);
  else if(id==='pipeline')assert.deepEqual(scenario.answer,scriptOrder);
  else {
   const trial=workbenchTrials[id];
   assert.deepEqual(scenario.answer,[trial.answer]);
   assert.deepEqual([0,1,2].filter(option=>trial.run([option]).ok),[trial.answer]);
   assert.equal(trial.run([]).ok,false);
   assert.equal(trial.run([0,1]).ok,false);
  }
 }
});
