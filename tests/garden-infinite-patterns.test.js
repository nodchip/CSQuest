import test from 'node:test';
import assert from 'node:assert/strict';
import {firstReducedRatios,plantDiagonal,infinitePlantTrials} from '../src/garden-infinite-patterns.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('既約分数を有限の段に分け、符号と順序を保つ',()=>{
 assert.deepEqual(firstReducedRatios(7),[[0,1],[-1,1],[1,1],[-2,1],[-1,2],[1,2],[2,1]]);
 const ratios=firstReducedRatios(50);
 assert.equal(new Set(ratios.map(([p,q])=>p/q)).size,50);
 assert.ok(ratios.every((row,i)=>i===0||Math.abs(row[0])+row[1]>=Math.abs(ratios[i-1][0])+ratios[i-1][1]));
 assert.ok(ratios.some(([p,q])=>p===-2&&q===3));
});

test('対角線を反転した並びは各行の対応する位置と異なる',()=>{
 const rows=['0100','1110','1011','0110'];
 const output=plantDiagonal(rows);
 assert.deepEqual(output,[[1,0,1],[2,1,0],[3,1,0],[4,0,1]]);
 const missing=output.map(([, ,bit])=>bit).join('');
 assert.equal(missing,'1001');
 assert.ok(rows.every((row,i)=>row[i]!==missing[i]));
});

test('花壇の二件のあとに開き、対角線論法の順序と各答えを判定する',()=>{
 const id='garden-infinite-patterns';
 const visible=done=>unlockedQuestGroups(lateRegionQuestGroups('garden',done,false),questGroupPlans.garden,done).flatMap(group=>group.available).includes(id);
 assert.equal(visible(['garden-flower-routes']),false);
 assert.equal(visible(['garden-delivery-ledger','garden-flower-routes']),true);
 const trials=Object.values(infinitePlantTrials);
 assert.equal(newEntrances[id].scenarios.length,trials.length);
 for(const [stage,trial] of trials.entries())for(const selection of [[],[0],[1],[2],[3],[0,1],[1,1],[1,3,0],[3,1,0],[1,3,3]]){
  assert.equal(trial.run(selection).ok,checkNewEntrance(id,stage,selection));
 }
});
