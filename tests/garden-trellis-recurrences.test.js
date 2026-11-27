import test from 'node:test';
import assert from 'node:assert/strict';
import {trellisStats,inspectTrellis,paintedTrellis,trellisRecurrenceTrials} from '../src/garden-trellis-recurrences.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('異なる形の二分木で葉と分岐の関係が成り立つ',()=>{
 assert.deepEqual(trellisStats(null),{leaves:1,forks:0});
 assert.deepEqual(trellisStats([[[null,null],null],[null,null]]),{leaves:5,forks:4});
 assert.match(trellisRecurrenceTrials.structural.run([1]).lines[1],/L=B\+1/);
});

test('基底・分割・漸化式を具体的な値と独立の式で比べる',()=>{
 assert.deepEqual([1,2,4,8,16,32].map(inspectTrellis),[1,3,7,15,31,63]);
 for(const n of [0,3,4.5])assert.throws(()=>inspectTrellis(n),RangeError);
 for(let k=0;k<10;k++)assert.equal(paintedTrellis(k),2*3**k-1);
 assert.deepEqual(trellisRecurrenceTrials.stairs.run([2]).plot.rows,[[0,1],[1,1],[2,2],[3,3],[4,5],[5,8],[6,13]]);
});

test('花壇の二件のあとに開き、帰納の順序と各答えを判定する',()=>{
 const id='garden-trellis-recurrences';
 const visible=done=>unlockedQuestGroups(lateRegionQuestGroups('garden',done,false),questGroupPlans.garden,done).flatMap(group=>group.available).includes(id);
 assert.equal(visible(['garden-flower-routes']),false);
 assert.equal(visible(['garden-delivery-ledger','garden-flower-routes']),true);
 const trials=Object.values(trellisRecurrenceTrials);
 assert.equal(newEntrances[id].scenarios.length,trials.length);
 for(const [stage,trial] of trials.entries())for(const selection of [[],[0],[1],[2],[3],[0,1],[1,1],[2,0,3],[0,2,3],[2,0,2]]){
  assert.equal(trial.run(selection).ok,checkNewEntrance(id,stage,selection));
 }
});
