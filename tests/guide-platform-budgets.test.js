import assert from 'node:assert/strict';
import test from 'node:test';
import {frameBudget,locationBudget,mapMemory,mapStorage,platformTrials,syncOnTrail} from '../src/guide-platform-budgets.js';
import {newEntrances} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('a sixteen-millisecond frame budget is enforced on each frame',()=>{
 assert.deepEqual(frameBudget('reduced'),{frames:[11,13,16,11,14],late:0});
 assert.deepEqual(frameBudget('full'),{frames:[16,17,20,13,17],late:3});
 assert.deepEqual(frameBudget('wait'),{frames:[22,23,26,19,23],late:5});
});

test('persistent capacity and decoded working memory follow separate limits',()=>{
 assert.deepEqual(mapStorage('large'),{count:3,total:62});
 assert.deepEqual(mapStorage('smaller'),{count:3,total:44});
 assert.deepEqual(mapStorage('one'),{count:1,total:26});
 assert.deepEqual(mapMemory('all'),{used:78,displayed:true});
 assert.deepEqual(mapMemory('one'),{used:42,displayed:true});
 assert.deepEqual(mapMemory('none'),{used:24,displayed:false});
});

test('edits persist across app termination, and a retry after a lost acknowledgement is deduplicated',()=>{
 const disk=syncOnTrail('disk');
 assert.deepEqual(disk.received,['甲','乙','丙']);
 assert.match(disk.trace[0],/1 枚引き継ぎ/);
 assert.match(disk.trace[1],/時刻 4 に 2 枚.*新たに 2 枚.*返事が途中で消え/);
 assert.match(disk.trace[2],/時刻 5 に 2 枚.*新たに 0 枚/);
 assert.match(disk.trace[3],/時刻 6 に 1 枚.*新たに 1 枚/);
 assert.deepEqual(syncOnTrail('memory').received,['乙','丙']);
 assert.deepEqual(syncOnTrail('send').received,['丙']);
});

test('both the location budget and the permission-free fallback matter',()=>{
 assert.deepEqual(locationBudget('continuous'),{cost:12,covers:true,fallback:false});
 assert.deepEqual(locationBudget('onDemand'),{cost:4,covers:true,fallback:true});
 assert.deepEqual(locationBudget('absent'),{cost:0,covers:false,fallback:false});
});

test('each stage accepts exactly the reviewed plan',()=>{
 const {scenarios}=newEntrances['guide-platform-budgets'];
 assert.equal(scenarios.length,8);
 for(const [index,[id,trial]] of Object.entries(platformTrials).entries()){
  assert.equal(scenarios[index].operationTrial,'spd-platform-'+id);
  assert.deepEqual(scenarios[index].answer,[trial.answer]);
  assert.equal(trial.choices.length,3);
  assert.deepEqual([0,1,2].filter(option=>trial.run([option]).ok),[trial.answer]);
  assert.equal(trial.run([]).ok,false);
  assert.equal(trial.run([0,1]).ok,false);
 }
});

test('the devices quest comes after the two public-advice quests and survives older saves',()=>{
 const available=done=>unlockedQuestGroups(lateRegionQuestGroups('guide',done,true),questGroupPlans.guide,done)
  .flatMap(group=>group.available);
 assert(!available(['guide-privacy']).includes('guide-platform-budgets'));
 assert(available(['guide-privacy','guide-release-duty']).includes('guide-platform-budgets'));
 assert(available(['guide-platform-budgets']).includes('guide-platform-budgets'));
});
