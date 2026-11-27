import test from 'node:test';
import assert from 'node:assert/strict';
import {lampBinomialMass,lampTwoSidedP,lampStudy,lampTestTrials} from '../src/observatory-lamp-test.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('対称な二項分布の両端を含め、真ん中からの距離で p 値を出す',()=>{
 assert.equal(lampTwoSidedP(10,8),112/1024);
 assert.equal(lampTwoSidedP(10,9),22/1024);
 assert.equal(lampTwoSidedP(10,1),lampTwoSidedP(10,9));
 assert.equal(lampTwoSidedP(10,5),1);
 assert.deepEqual(lampBinomialMass(2,0.75),[1/16,6/16,9/16]);
});

test('決めた同じ棄却範囲を使い、帰無仮説での誤りと対立仮説での検出力を計算する',()=>{
 const ten=lampStudy(10,0.75),twenty=lampStudy(20,0.75);
 assert.deepEqual(ten.rejected,[0,1,9,10]);
 assert.deepEqual(twenty.rejected,[0,1,2,3,4,5,15,16,17,18,19,20]);
 assert.equal(ten.size,22/1024);
 assert.equal(twenty.size,43400/2**20);
 assert.equal(ten.power,255910/4**10);
 assert.equal(twenty.power,678592702312/4**20);
 assert.match(lampTestTrials.many.run([2]).lines[1],/22\.62％.*4\.90％/);
});

test('標本と観測の要約の両方のあとで開き、五つの場面で正答だけが進む',()=>{
 const id='observatory-lamp-test';
 const visible=done=>unlockedQuestGroups(lateRegionQuestGroups('observatory',done,false),questGroupPlans.observatory,done).flatMap(group=>group.available).includes(id);
 assert.equal(visible(['observatory-pattern-summary']),false);
 assert.equal(visible(['observatory-pattern-summary','observatory-sample-plans']),true);
 const trials=Object.values(lampTestTrials);
 assert.equal(newEntrances[id].scenarios.length,trials.length);
 for(const [stage,trial] of trials.entries())for(const selection of [[],[0],[1],[2],[3],[0,1],[1,1]]){
  assert.equal(trial.run(selection).ok,checkNewEntrance(id,stage,selection));
 }
});
