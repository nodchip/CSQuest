import test from 'node:test';
import assert from 'node:assert/strict';
import {recordBins,windRecords,summaryTrials} from '../src/observatory-wind-records.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('区間の境目を重複させず、密度の棒の面積と観測の割合を一致させる',()=>{
 assert.deepEqual(recordBins([0,1,6,8],[0,1,6,8]).map(bin=>bin.count),[1,1,2]);
 const bins=recordBins(windRecords,[0,1,6,8]);
 assert.deepEqual(bins.map(bin=>bin.count),[2,5,1]);
 assert.deepEqual(bins.map(bin=>bin.width),[1,5,2]);
 assert.deepEqual(bins.map(bin=>bin.density),[0.25,0.125,0.0625]);
 const areas=bins.map(bin=>bin.density*bin.width);
 assert.deepEqual(areas,[2/8,5/8,1/8]);
 assert.equal(areas.reduce((sum,area)=>sum+area,0),1);
 assert.deepEqual(summaryTrials.boundaries.run([0]).plot.prediction,[3,4,1]);
 assert.deepEqual(summaryTrials.equal.run([2]).plot.heights,[3,2,2,1]);
 assert.deepEqual(summaryTrials.density.run([1]).plot.heights,[2,5,1]);
});

test('８日の平均、中央値、四分位範囲と範囲を区別する',()=>{
 assert.match(summaryTrials.center.run([2]).lines[0],/平均は 3.1875.*中央値 3/);
 assert.match(summaryTrials.center.run([2]).lines[1],/0.875.*5.*4.125.*7.25/);
});

test('確率の応用のあとで開き、六つの場面で正答だけが進む',()=>{
 const id='observatory-wind-records',prior=['observatory-bell-conditions','observatory-lamp-averages'];
 const visible=done=>unlockedQuestGroups(lateRegionQuestGroups('observatory',done,false),questGroupPlans.observatory,done).flatMap(group=>group.available).includes(id);
 assert.equal(visible(prior),false);
 assert.equal(visible([...prior,'observatory-forecast-tools']),true);
 const trials=Object.values(summaryTrials);
 assert.equal(newEntrances[id].scenarios.length,trials.length);
 for(const [stage,trial] of trials.entries())for(const selection of [[],[0],[1],[2],[3],[0,1],[1,1]]){
  assert.equal(trial.run(selection).ok,checkNewEntrance(id,stage,selection));
 }
});
