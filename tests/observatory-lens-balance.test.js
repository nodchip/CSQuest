import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {lensError,lensSlope,unevenLens,lensCost,lensSteps,lensBalanceTrials} from '../src/observatory-lens-balance.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('狭義凸の誤差と、局所最小値が二つある断面を区別する',()=>{
 assert.equal(lensError(4,2),0);
 assert.deepEqual(lensSlope(4,2),[0,0]);
 assert.ok(lensError(2,1)<(lensError(0,0)+lensError(4,2))/2);
 assert.ok(Math.abs(unevenLens(-1)+5/12)<1e-12);
 for(const x of [-1,2])for(const h of [-0.1,0.1])assert.ok(unevenLens(x)<unevenLens(x+h));
 assert.ok(unevenLens(2)<unevenLens(-1));
 assert.ok(unevenLens(0)>unevenLens(0.1));
});

test('勾配降下の刻みで誤差が変わり、制約の追加で最適点が動く',()=>{
 assert.deepEqual(lensSteps(0.25,3).map(({error})=>error),[24,4,1,0.25]);
 assert.deepEqual(lensSteps(0.75,3).map(({error})=>error),[24,36,129,512.25]);
 assert.deepEqual([lensCost(4,2),lensCost(0,6),lensCost(6,0),lensCost(3,3)],[24,72,36,27]);
 for(let x=0;x<3;x+=0.125)assert.ok(lensCost(x,6-x)>lensCost(3,3));
 assert.match(lensBalanceTrials.feasible.run([1]).lines[1],/2x−4y/);
});

test('勾配の依頼のあとに開き、六つの場面で正答だけが進む',()=>{
 const id='observatory-lens-balance';
 const visible=done=>unlockedQuestGroups(lateRegionQuestGroups('observatory',done,false),questGroupPlans.observatory,done).flatMap(group=>group.available).includes(id);
 const required=['observatory-orbit-lights','observatory-taylor-lamps'];
 assert.equal(visible(required),false);
 assert.equal(visible([...required,'observatory-beam-gradient']),true);
 const trials=Object.values(lensBalanceTrials);
 assert.equal(newEntrances[id].scenarios.length,trials.length);
 for(const [stage,trial] of trials.entries())for(const selection of [[],[0],[1],[2],[3],[0,1],[1,1]]){
  assert.equal(trial.run(selection).ok,checkNewEntrance(id,stage,selection));
 }
});

test('trial results determine advancement',()=>{
 const id="observatory-lens-balance";
 const trials=[[[["run"],"ぼやけ 24"],[["mark:center","run"],"ぼやけ 0"],[["mark:right","run"],"ぼやけ 24"]],[[["mark:-1","run"],"高さ -0.4167"],[["mark:0","run"],"高さ 0"],[["mark:2","run"],"高さ -2.6667"]],[[["run"],"1歩目 横 2・奥 2、ぼやけ 4"],[["step:0.75","run"],"1歩目 横 6・奥 6、ぼやけ 36"]],[[["run"],"合計が6か 合計 8"],[["way:balance","run"],"腕を保つ重りの量 24"],[["way:reverse","run"],"腕を保つ重りの量 36"]],[[["run"],"必要な重り 72"],[["x:3","run"],"必要な重り 27"],[["x:4","run"],"必要な重り 24"],[["x:6","run"],"必要な重り 36"]],[[["run"],"必要な重り 72"],[["x:2","run"],"必要な重り 36"],[["x:3","run"],"必要な重り 27"],[["x:4","run"],"横の腕が3を越える"]]];
 for(const [stage,comparisons] of trials.entries()){
  const actions=[];
  assert.equal(replayWorkshopExperiment(id,stage,actions).done,false);
  for(const [i,[trial,expected]] of comparisons.entries()){
   actions.push(...trial);
   const view=replayWorkshopExperiment(id,stage,actions);
   assert.ok(view.observations.at(-1).includes(expected),view.observations.at(-1));
   assert.equal(view.done,i===comparisons.length-1);
  }
 }
});
