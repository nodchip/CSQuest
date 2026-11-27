import test from 'node:test';
import assert from 'node:assert/strict';
import {flowerNumbers,gardenRouteTimes,flowerRouteTrials} from '../src/garden-flower-routes.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('三つの花壇の重なりを数え、直積では二つの位置を区別する',()=>{
 const {sizes,pairs,triple,total,product}=flowerNumbers();
 assert.deepEqual(sizes,[3,3,3]);
 assert.deepEqual(pairs,[2,1,2]);
 assert.equal(triple,1);
 assert.equal(total,5);
 assert.equal(product.length,9);
 assert.ok(product.some(([a,b])=>a==='B'&&b==='C'));
 assert.ok(product.some(([a,b])=>a==='C'&&b==='B'));
 assert.match(flowerRouteTrials.operations.run([1]).lines[1],/\{B, C\}.*\{A\}.*\{A, E, F\}/);
});

test('色の関係は複数・未割当を許し、配達の関数は各村の時刻を一つに決める',()=>{
 assert.deepEqual(flowerRouteTrials.relation.run([1]).plot.rows,[['北','赤'],['北','青'],['東','白']]);
 assert.deepEqual(gardenRouteTimes(),[['北','赤','朝'],['東','赤','朝'],['南','青','昼']]);
 assert.match(flowerRouteTrials.compose.run([2]).lines[1],/終域は赤・青・白、値域は赤・青/);
});

test('庭の鏡の依頼のあとに開き、六つの場面で正答だけが進む',()=>{
 const id='garden-flower-routes';
 const visible=done=>unlockedQuestGroups(lateRegionQuestGroups('garden',done,false),questGroupPlans.garden,done).flatMap(group=>group.available).includes(id);
 assert.equal(visible(['garden-bend-path']),false);
 assert.equal(visible(['garden-bend-path','garden-mirror-directions']),true);
 const trials=Object.values(flowerRouteTrials);
 assert.equal(newEntrances[id].scenarios.length,trials.length);
 for(const [stage,trial] of trials.entries())for(const selection of [[],[0],[1],[2],[3],[0,1],[1,1]]){
  assert.equal(trial.run(selection).ok,checkNewEntrance(id,stage,selection));
 }
});
