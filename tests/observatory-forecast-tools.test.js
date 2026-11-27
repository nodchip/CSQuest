import test from 'node:test';
import assert from 'node:assert/strict';
import {forecastToolTrials,bridgeRetryProbability} from '../src/observatory-forecast-tools.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('同じ箱に入る確率と、特定の箱に入る確率の違いを確かめる',()=>{
 assert.match(forecastToolTrials.collision.run([0]).lines[1],/11\/32.*34.38％/);
 assert.match(forecastToolTrials.collision.run([2]).lines[0],/33.01％/);
 assert.match(forecastToolTrials.model.run([1]).lines[1],/必ず箱が重なります/);
});

test('四つの塔の橋を数え、三回まで試す成功確率を確かめる',()=>{
 assert.match(forecastToolTrials.assignment.run([0]).lines[0],/橋は 0 本/);
 assert.match(forecastToolTrials.assignment.run([2]).lines[0],/橋は 3 本。B–C、C–A、C–D/);
 assert.match(forecastToolTrials.expectation.run([0]).lines[0],/０本が 2\/16.*３本が 6\/16.*４本が 0\/16/);
 assert.deepEqual([0,1,2,3].map(bridgeRetryProbability),[0,3/8,39/64,387/512]);
 assert.match(forecastToolTrials.retry.run([1]).lines[2],/387\/512/);
});

test('鐘と点灯の試験のあとで開き、六つの場面で正答だけが進む',()=>{
 const id='observatory-forecast-tools';
 const visible=done=>unlockedQuestGroups(lateRegionQuestGroups('observatory',done,false),questGroupPlans.observatory,done).flatMap(group=>group.available).includes(id);
 assert.equal(visible(['observatory-bell-conditions']),false);
 assert.equal(visible(['observatory-bell-conditions','observatory-lamp-averages']),true);
 const trials=Object.values(forecastToolTrials);
 assert.equal(newEntrances[id].scenarios.length,trials.length);
 for(const [stage,trial] of trials.entries())for(const selection of [[],[0],[1],[2],[3],[0,1],[1,1]]){
  assert.equal(trial.run(selection).ok,checkNewEntrance(id,stage,selection));
 }
});
