import test from 'node:test';
import assert from 'node:assert/strict';
import {lampInterval,indicatorMoments,uniformTimeMoments,clockTrials} from '../src/observatory-clock-waits.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('累積分布の差で区間と一点の確率を求める',()=>{
 assert.equal(lampInterval('uniform',3,5),1/2);
 assert.equal(lampInterval('uniform',1,7),1);
 assert.equal(lampInterval('uniform',4,4),0);
 assert.equal(lampInterval('exponential',1,2),1/4);
 assert.equal(lampInterval('exponential',0,4),15/16);
 assert.equal(lampInterval('normal',0,0),0);
 assert.ok(Math.abs(lampInterval('normal',-3,0)-lampInterval('normal',0,3))<1e-12);
 const plot=clockTrials.uniform.run([0]).plot;
 assert.deepEqual(plot.series[0].points[4],[1/6,0]);
 assert.deepEqual(plot.series[0].points[20],[5/6,1]);
});

test('指示変数と連続一様分布の期待値と分散を求める',()=>{
 assert.deepEqual(indicatorMoments(1/4),{mean:1/4,variance:3/16});
 assert.deepEqual(uniformTimeMoments(2,6),{mean:4,second:52/3,variance:4/3});
 assert.equal(uniformTimeMoments(0,4).variance,uniformTimeMoments(2,6).variance);
 assert.match(clockTrials.continuousMoments.run([1]).lines[1],/52\/3.*4\/3/);
});

test('離散分布の依頼を終えると開き、七つの場面で正答だけが進む',()=>{
 const id='observatory-clock-waits';
 const prior=['observatory-cloud-model','observatory-som-grid'];
 const visible=done=>unlockedQuestGroups(lateRegionQuestGroups('observatory',done,false),questGroupPlans.observatory,done).flatMap(group=>group.available).includes(id);
 assert.equal(visible(prior),false);
 assert.equal(visible([...prior,'observatory-lamp-counts']),true);
 const trials=Object.values(clockTrials);
 assert.equal(newEntrances[id].scenarios.length,trials.length);
 for(const [stage,trial] of trials.entries())for(const selection of [[],[0],[1],[2],[3],[0,1],[1,1]]){
  assert.equal(trial.run(selection).ok,checkNewEntrance(id,stage,selection));
 }
});
