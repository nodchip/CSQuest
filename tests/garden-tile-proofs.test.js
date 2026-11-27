import test from 'node:test';
import assert from 'node:assert/strict';
import {tileLength,tileProofTrials} from '../src/garden-tile-proofs.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('４と７で作れない17と、基底18から21、およびそれ以降を区別する',()=>{
 assert.equal(tileLength(17),null);
 assert.deepEqual([18,19,20,21].map(tileLength),[[1,2],[3,1],[5,0],[0,3]]);
 for(let n=18;n<100;n++){
  const [a,b]=tileLength(n);
  assert.equal(4*a+7*b,n);
  assert.ok(a>=0&&b>=0);
 }
});

test('直接証明と背理法を、それぞれ必要な札の順で確認する',()=>{
 assert.equal(tileProofTrials.direct.run([2,0,3]).ok,true);
 assert.equal(tileProofTrials.direct.run([2,3,0]).ok,false);
 assert.equal(tileProofTrials.contradiction.run([1,3,0,4]).ok,true);
 assert.equal(tileProofTrials.contradiction.run([1,2,4]).ok,false);
 assert.match(tileProofTrials.contradiction.run([1,3,0,4]).lines.at(-1),/互いに素という条件と矛盾/);
 assert.match(tileProofTrials.strong.run([2]).lines[0],/n−4 は18以上/);
});

test('庭の数え方二件のあとに開き、各証明と解釈の誤答を止める',()=>{
 const id='garden-tile-proofs';
 const visible=done=>unlockedQuestGroups(lateRegionQuestGroups('garden',done,false),questGroupPlans.garden,done).flatMap(group=>group.available).includes(id);
 assert.equal(visible(['garden-infinite-patterns']),false);
 assert.equal(visible(['garden-infinite-patterns','garden-trellis-recurrences']),true);
 const trials=Object.values(tileProofTrials);
 assert.equal(newEntrances[id].scenarios.length,trials.length);
 for(const [stage,trial] of trials.entries())for(const selection of [[],[0],[1],[2],[3],[4],[0,1],[1,1],[2,0,3],[0,2,3],[1,3,0,4],[1,0,3,4]]){
  assert.equal(trial.run(selection).ok,checkNewEntrance(id,stage,selection));
 }
});
