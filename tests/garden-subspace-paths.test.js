import test from 'node:test';
import assert from 'node:assert/strict';
import {subspaceTrials} from '../src/garden-subspace-paths.js';
import {checkNewEntrance,newEntrances} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

const id='garden-subspace-paths';

test('零、加算、実数倍の判定と、固定例からの反例を区別する',()=>{
 assert.equal(subspaceTrials.definition.run([0,2]).ok,false);
 assert.equal(subspaceTrials.definition.run([0,2,4]).ok,true);
 assert.equal(subspaceTrials.sets.run([0,4,5]).ok,true);
 assert.equal(subspaceTrials.sets.run([0,3,4,5]).ok,false);
 assert.match(subspaceTrials.sets.run([0,4,5]).lines.join(' '),/原点がない.*実数倍に閉じていません.*加算に閉じていません/);
 assert.match(subspaceTrials.witness.run([0]).lines[1],/\(0, 0\).*道にあります/);
 assert.match(subspaceTrials.witness.run([1]).lines[1],/\(1, 1\).*道の外です/);
 assert.match(subspaceTrials.witness.run([2]).lines[0],/\(1, 1\) は道の外です/);
});

test('有限と無限の基底、独立な組を拡張する理由を比べる',()=>{
 assert.match(subspaceTrials.finite.run([0]).lines[0],/0 は他の札をすべて０倍/);
 assert.equal(subspaceTrials.finite.run([1]).ok,false);
 assert.match(subspaceTrials.infinite.run([1]).lines[0],/必要な次数の札だけ/);
 assert.equal(subspaceTrials.infinite.run([0]).ok,false);
 assert.match(subspaceTrials.maximal.run([2]).lines.join(' '),/係数が０でなければ.*ツォルンの補題/);
 assert.equal(subspaceTrials.maximal.run([1]).ok,false);
});

test('試行と進行の判定が一致し、展示の二つの依頼の後に開く',()=>{
 const quest=newEntrances[id],trials=Object.values(subspaceTrials);
 assert.equal(quest.scenarios.length,trials.length);
 for(const [index,trial] of trials.entries()){
  assert.match(quest.scenarios[index].operationTrial,/^msf-subspace-/);
  for(const choices of [[],[0],[1],[2],[3],[4],[5],[0,2,4],[4,2,0],[0,2,2],[0,4,5],[0,3,4,5]]){
   assert.equal(trial.run(choices).ok,checkNewEntrance(id,index,choices));
  }
 }
 const opened=done=>unlockedQuestGroups(lateRegionQuestGroups('garden',done,false),questGroupPlans.garden,done).flatMap(group=>group.available).includes(id);
 assert.equal(opened(['garden-exhibit-sources']),false);
 assert.equal(opened(['garden-exhibit-sources','garden-display-controls']),true);
});
