import test from 'node:test';
import assert from 'node:assert/strict';
import {windLightCovariance,projectionError,windMovingAverages,patternSummaryTrials} from '../src/observatory-pattern-summary.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('相関と二つの分散、方向ごとに失う分散を計算する',()=>{
 const points=[[-3,-1],[-1,-3],[1,3],[3,1]];
 const {vx,vy,cov,correlation}=windLightCovariance(points);
 assert.deepEqual([vx,vy,cov,correlation],[5,5,3,0.6]);
 assert.equal(windLightCovariance(points.map(([x,y])=>[100*x,y])).correlation,0.6);
 assert.equal(windLightCovariance(points.map(([,y])=>[1,y])).correlation,null);
 assert.deepEqual([[1,1],[1,0],[1,-1]].map(v=>projectionError(points,v)),[2,5,8]);
 const square=[[-2,-2],[-2,2],[2,-2],[2,2]];
 assert.equal(projectionError(square,[1,2]),4);
});

test('中心付き移動平均では窓のない端を省き、短い山をならす',()=>{
 assert.deepEqual(windMovingAverages(3).map(({day,value})=>[day,value]),[[2,2],[3,4],[4,4],[5,4],[6,2]]);
 assert.deepEqual(windMovingAverages(5).map(({day,value})=>[day,value]),[[3,3.2],[4,3.2],[5,3.2]]);
 assert.match(patternSummaryTrials.live.run([2]).lines[1],/2、2、8.*平均は 4.*６日目/);
});

test('推定の二件のあとで開き、六つの場面で正答だけが進む',()=>{
 const id='observatory-pattern-summary';
 const visible=done=>unlockedQuestGroups(lateRegionQuestGroups('observatory',done,false),questGroupPlans.observatory,done).flatMap(group=>group.available).includes(id);
 assert.equal(visible(['observatory-brightness-inference']),false);
 assert.equal(visible(['observatory-brightness-inference','observatory-curve-fit']),true);
 const trials=Object.values(patternSummaryTrials);
 assert.equal(newEntrances[id].scenarios.length,trials.length);
 for(const [stage,trial] of trials.entries())for(const selection of [[],[0],[1],[2],[3],[0,1],[1,1]]){
  assert.equal(trial.run(selection).ok,checkNewEntrance(id,stage,selection));
 }
});
