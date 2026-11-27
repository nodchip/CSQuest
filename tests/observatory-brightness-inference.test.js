import test from 'node:test';
import assert from 'node:assert/strict';
import {signalLikelihood,inferenceLineScores,unknownSpreadInterval,inferenceTrials} from '../src/observatory-brightness-inference.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('ベルヌーイの尤度は観測した割合で最大になり、境界の場合も扱う',()=>{
 const optimum=signalLikelihood(6,8,3/4);
 for(let i=0;i<=1000;i++)assert.ok(signalLikelihood(6,8,i/1000)<=optimum);
 assert.equal(signalLikelihood(6,8,0),0);
 assert.equal(signalLikelihood(6,8,1),0);
 assert.equal(signalLikelihood(0,8,0),1);
 assert.equal(signalLikelihood(0,8,1),0);
});

test('最小二乗と正規尤度、既知・未知の標準偏差の区間を照合する',()=>{
 const lines=inferenceLineScores();
 assert.deepEqual(lines.map(line=>line.residuals),[[1,-1,2],[0,-1,3]]);
 assert.deepEqual(lines.map(line=>line.sse),[6,10]);
 assert.deepEqual(lines.map(line=>line.relativeLikelihood),[Math.exp(-3),Math.exp(-5)]);
 assert.match(inferenceTrials.known.run([0]).lines[1],/0.98.*\[9.02, 10.98\]/);
 const unknown=unknownSpreadInterval(10,3);
 assert.equal(unknown.se,1);
 assert.equal(unknown.margin,2.306);
 assert.equal(unknown.low.toFixed(3),'7.694');
 assert.equal(unknown.high.toFixed(3),'12.306');
});

test('確率の応用と風の記録のあとで開き、六つの場面で正答だけが進む',()=>{
 const id='observatory-brightness-inference';
 const visible=done=>unlockedQuestGroups(lateRegionQuestGroups('observatory',done,false),questGroupPlans.observatory,done).flatMap(group=>group.available).includes(id);
 assert.equal(visible(['observatory-forecast-tools']),false);
 assert.equal(visible(['observatory-forecast-tools','observatory-wind-records']),true);
 const trials=Object.values(inferenceTrials);
 assert.equal(newEntrances[id].scenarios.length,trials.length);
 for(const [stage,trial] of trials.entries())for(const selection of [[],[0],[1],[2],[3],[0,1],[1,1]]){
  assert.equal(trial.run(selection).ok,checkNewEntrance(id,stage,selection));
 }
});
