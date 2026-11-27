import test from 'node:test';
import assert from 'node:assert/strict';
import {gardenPermutations,gardenCombinations,gardenProgression,gardenFeastTrials} from '../src/garden-feast-counts.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('順序、円卓の回転、手札の選び方を区別する',()=>{
 assert.equal(gardenPermutations(5,2),20);
 assert.equal(gardenCombinations(5,2),10);
 assert.equal(gardenCombinations(5,0),1);
 assert.equal(gardenCombinations(4,3),4);
 assert.match(gardenFeastTrials.ring.run([0]).lines[1],/4! = 24.*3! = 12/);
 assert.match(gardenFeastTrials.hands.run([2]).lines[1],/3744/);
});

test('等差・等比の合計と、鳩の巣原理の根拠を確かめる',()=>{
 assert.deepEqual(gardenProgression(2,3,10,false),[2,5,8,11,14,17,20,23,26,29]);
 assert.deepEqual(gardenProgression(1,3,5,true),[1,3,9,27,81]);
 assert.equal(gardenFeastTrials.pigeonhole.run([1,0,3]).ok,true);
 assert.equal(gardenFeastTrials.pigeonhole.run([0,1,3]).ok,false);
 assert.deepEqual(gardenFeastTrials.residues.run([1]).plot,[[3,3],[7,2],[11,1],[19,4],[23,3],[30,0]]);
});

test('前の二件のあとに開き、七つの場面で正答だけが進む',()=>{
 const id='garden-feast-counts';
 const visible=done=>unlockedQuestGroups(lateRegionQuestGroups('garden',done,false),questGroupPlans.garden,done).flatMap(group=>group.available).includes(id);
 assert.equal(visible(['garden-infinite-patterns']),false);
 assert.equal(visible(['garden-infinite-patterns','garden-trellis-recurrences']),true);
 const trials=Object.values(gardenFeastTrials);
 assert.equal(newEntrances[id].scenarios.length,trials.length);
 for(const [stage,trial] of trials.entries())for(const selection of [[],[0],[1],[2],[3],[0,1],[1,1],[1,0,3],[0,1,3]]){
  assert.equal(trial.run(selection).ok,checkNewEntrance(id,stage,selection));
 }
});
