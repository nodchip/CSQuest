import test from 'node:test';
import assert from 'node:assert/strict';
import {averageTrialSummary,lampTailApproximation,averageTrials} from '../src/observatory-lamp-averages.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('平均が一定範囲内、中心ちょうど、標準化した範囲内になる確率を区別する',()=>{
 const rows=[4,16,64].map(averageTrialSummary);
 assert.deepEqual(rows.map(row=>row.within.toFixed(5)),['0.37500','0.78989','0.96723']);
 assert.deepEqual(rows.map(row=>row.exactly.toFixed(5)),['0.37500','0.19638','0.09935']);
 assert.deepEqual(rows.map(row=>row.standardized.toFixed(5)),['0.37500','0.54550','0.61827']);
 assert.deepEqual(rows.map(row=>row.sd),[1/4,1/8,1/16]);
 assert.match(averageTrials.shared.run([0]).lines[0],/すべて０か、すべて１/);
});

test('連続補正つきの正規近似を正確な二項分布と比べる',()=>{
 const {exact,normal,adjusted}=lampTailApproximation();
 assert.deepEqual([exact,normal,adjusted].map(value=>value.toFixed(5)),['0.03277','0.04550','0.03359']);
 assert.ok(Math.abs(adjusted-exact)<Math.abs(normal-exact));
 assert.match(averageTrials.approximation.run([0]).lines[0],/23回以下.*41回以上/);
});

test('鐘の依頼のあとで開き、五つの場面で正答だけが進む',()=>{
 const id='observatory-lamp-averages';
 const prior=['observatory-lamp-counts','observatory-clock-waits'];
 const visible=done=>unlockedQuestGroups(lateRegionQuestGroups('observatory',done,false),questGroupPlans.observatory,done).flatMap(group=>group.available).includes(id);
 assert.equal(visible(prior),false);
 assert.equal(visible([...prior,'observatory-bell-conditions']),true);
 const trials=Object.values(averageTrials);
 assert.equal(newEntrances[id].scenarios.length,trials.length);
 for(const [stage,trial] of trials.entries())for(const selection of [[],[0],[1],[2],[3],[0,1],[1,1]]){
  assert.equal(trial.run(selection).ok,checkNewEntrance(id,stage,selection));
 }
});
