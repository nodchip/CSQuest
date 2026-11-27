import test from 'node:test';
import assert from 'node:assert/strict';
import {stratifiedRain,betaAfterRecords,samplePlanTrials} from '../src/observatory-sample-plans.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('日数で重みづけし、標本と母集団の区別を保つ',()=>{
 const ridge={total:12,rained:3,sampled:4,sampleRain:1};
 const valley={total:4,rained:3,sampled:4,sampleRain:3};
 assert.deepEqual(stratifiedRain([ridge,valley]),{weighted:3/8,unweighted:1/2,population:3/8});
 assert.deepEqual(stratifiedRain([{...ridge,sampleRain:2},valley]),{weighted:9/16,unweighted:5/8,population:3/8});
});

test('事前分布ごとに事後分布と半分を超える確率を計算する',()=>{
 assert.deepEqual(betaAfterRecords(2,2,6,2),{posterior:[8,4],mean:2/3,aboveHalf:227/256});
 assert.deepEqual(betaAfterRecords(1,1,6,2),{posterior:[7,3],mean:0.7,aboveHalf:233/256});
 assert.deepEqual(betaAfterRecords(1,1,0,0),{posterior:[1,1],mean:0.5,aboveHalf:0.5});
});

test('観測の要約のあとに開き、五つの場面で正答だけが進む',()=>{
 const id='observatory-sample-plans';
 const visible=done=>unlockedQuestGroups(lateRegionQuestGroups('observatory',done,false),questGroupPlans.observatory,done).flatMap(group=>group.available).includes(id);
 const required=['observatory-brightness-inference','observatory-curve-fit'];
 assert.equal(visible(required),false);
 assert.equal(visible([...required,'observatory-pattern-summary']),true);
 const trials=Object.values(samplePlanTrials);
 assert.equal(newEntrances[id].scenarios.length,trials.length);
 for(const [stage,trial] of trials.entries())for(const selection of [[],[0],[1],[2],[3],[0,1],[1,1]]){
  assert.equal(trial.run(selection).ok,checkNewEntrance(id,stage,selection));
 }
});
