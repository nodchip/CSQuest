import {test} from 'node:test';
import assert from 'node:assert/strict';
import {eigenMirrorTrials,mirrorInBasis} from '../src/garden-mirror-directions.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('固有基底の順序を変えると対角成分の順序も変わる',()=>{
 assert.deepEqual(mirrorInBasis(false).basis,[[1,1],[0,1]]);
 assert.deepEqual(mirrorInBasis(false).diagonal,[[2,0],[0,3]]);
 assert.deepEqual(mirrorInBasis(true).basis,[[1,1],[1,0]]);
 assert.deepEqual(mirrorInBasis(true).diagonal,[[3,0],[0,2]]);
 assert.match(eigenMirrorTrials.diagonal.run([1]).lines[0],/鏡を通した表は \(3, 2\)、\(3, 0\).*倍率を掛けた表は \(2, 3\)、\(2, 0\)/);
 assert.match(eigenMirrorTrials.diagonal.run([2]).lines[1],/縦に進む矢印は作れません/);
});

test('三回分を固有基底で計算し、元の座標での反復と照らし合わせる',()=>{
 assert.match(eigenMirrorTrials.repeat.run([0]).lines[0],/\(15, 9\).*\(35, 27\)/);
 assert.match(eigenMirrorTrials.repeat.run([1]).lines[0],/\(35, 27\).*\(35, 27\)/);
 assert.match(eigenMirrorTrials.repeat.run([2]).lines[0],/\(16, 27\).*\(35, 27\)/);
 assert.match(eigenMirrorTrials.comparison.run([2]).lines[1],/Bで \(1, 2\)、Cで \(0, 2\)/);
});

test('固有方向の依頼は前の依頼を終えると開き、正答だけで進む',()=>{
 const id='garden-mirror-directions';
 const prior=['garden-projected-light','garden-compress-patterns'];
 const visible=done=>unlockedQuestGroups(lateRegionQuestGroups('garden',done,false),questGroupPlans.garden,done).flatMap(group=>group.available).includes(id);
 assert.equal(visible(prior),false);
 assert.equal(visible([...prior,'garden-bend-path']),true);
 const trials=Object.values(eigenMirrorTrials);
 assert.equal(newEntrances[id].scenarios.length,trials.length);
 for(const [stage,trial] of trials.entries()){
  assert.equal(trial.run([]).ok,false);
  assert.equal(trial.run([0,1]).ok,false);
  for(const i of trial.choices.keys()){
   assert.equal(trial.run([i]).ok,i===trial.answer);
   assert.equal(checkNewEntrance(id,stage,[i]),i===trial.answer);
  }
 }
});
