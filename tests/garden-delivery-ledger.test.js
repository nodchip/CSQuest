import test from 'node:test';
import assert from 'node:assert/strict';
import {supplyTrials} from '../src/garden-delivery-ledger.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('三次元の矢印で演算の性質を確認する',()=>{
 assert.match(supplyTrials.add.run([0]).lines[0],/\(1, 2, 5\).*\(1, 2, 5\)/);
 assert.match(supplyTrials.add.run([2]).lines[1],/\(-2, -1, 1\).*\(0, 0, 0\)/);
 assert.match(supplyTrials.scalar.run([0]).lines[0],/\(-2, -8, -2\).*\(-5, 1, 4\)/);
 assert.match(supplyTrials.scalar.run([1]).lines[0],/\(-2, -8, -2\).*\(-2, -8, -2\)/);
 assert.match(supplyTrials.limits.run([2]).lines[0],/０倍は \(0, 0, 0\)、１倍は \(2, 1, -1\)/);
});

test('二つの品物、袋の合計、異なる単位の報告を式にする',()=>{
 assert.match(supplyTrials.crops.run([0]).lines[0],/左辺に入れると 10、15.*右辺は 10、15/);
 assert.match(supplyTrials.crops.run([1]).lines[0],/左辺に入れると 10、15.*右辺は 15、10/);
 assert.match(supplyTrials.crops.run([2]).lines[0],/左辺に入れると 18、7/);
 assert.match(supplyTrials.count.run([1]).lines[0],/左辺は 7、15/);
 assert.match(supplyTrials.reconcile.run([1]).lines[0],/20でも21でも/);
 assert.match(supplyTrials.reconcile.run([2]).lines[1],/種 10 小袋、球根 15 個/);
});

test('両方の前提を終えると依頼が開き、各段階で正答だけを受理する',()=>{
 const id='garden-delivery-ledger';
 const visible=done=>unlockedQuestGroups(lateRegionQuestGroups('garden',done,false),questGroupPlans.garden,done).flatMap(group=>group.available).includes(id);
 assert.equal(visible(['garden-bend-path']),false);
 assert.equal(visible(['garden-bend-path','garden-mirror-directions']),true);
 const trials=Object.values(supplyTrials);
 assert.equal(newEntrances[id].scenarios.length,trials.length);
 for(const [stage,trial] of trials.entries())for(const selection of [[],[0],[1],[2],[3],[0,1],[1,1]]){
  assert.equal(trial.run(selection).ok,checkNewEntrance(id,stage,selection));
 }
});
