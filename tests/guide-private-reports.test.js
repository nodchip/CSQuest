import test from 'node:test';
import assert from 'node:assert/strict';
import {guideResponseCounts,guidePrivateReportTrials} from '../src/guide-private-reports.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';

test('局所ランダム化の一回・二回の確率と、保護の対象を区別する',()=>{
 assert.deepEqual(guideResponseCounts('yes'),{yes:3,no:1});
 assert.deepEqual(guideResponseCounts('no'),{yes:1,no:3});
 assert.deepEqual(guidePrivateReportTrials.repeats.run([0]).plot.rows,[['はい','9 / 16','1 / 16'],['いいえ','1 / 16','9 / 16']]);
 assert.equal(guidePrivateReportTrials.endpoints.run([0]).ok,false);
 assert.equal(guidePrivateReportTrials.endpoints.run([1]).ok,true);
 assert.equal(guidePrivateReportTrials.estimates.run([0]).ok,false);
});

test('通行記録の後に開き、六場面の判定を照合する',()=>{
 const id='guide-private-reports';
 const visible=done=>lateRegionQuestGroups('guide',done,false).find(group=>group.id==='local-20').available.includes(id);
 assert.equal(visible([]),false);
 assert.equal(visible(['guide-travel-data']),true);
 assert.equal(newEntrances[id].scenarios.length,6);
 Object.values(guidePrivateReportTrials).forEach((trial,i)=>{
  assert.equal(trial.run([trial.answer]).ok,true);
  for(const choice of [[],[0],[1],[2],[3],[0,1]])assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice));
 });
});
