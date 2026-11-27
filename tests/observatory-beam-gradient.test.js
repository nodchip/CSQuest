import test from 'node:test';
import assert from 'node:assert/strict';
import {beamHeight,beamGradient,beamPath,beamVelocity,beamReadings,beamJacobian,beamGradientTrials} from '../src/observatory-beam-gradient.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

const approx=(actual,expected)=>assert.ok(Math.abs(actual-expected)<1e-7);
const delta=0.0001;

test('偏微分は片方だけ変えた差商の極限と一致する',()=>{
 for(const [x,y] of [[0,0],[1,1],[2,-0.5]]){
  const [dx,dy]=beamGradient(x,y);
  approx(dx,(beamHeight(x+delta,y)-beamHeight(x-delta,y))/(2*delta));
  approx(dy,(beamHeight(x,y+delta)-beamHeight(x,y-delta))/(2*delta));
 }
 assert.deepEqual(beamGradientTrials.partials.run([1]).plot,[[-0.5,2.5,4],[0.5,3.5,6],[0.125,3.125,5.25]]);
 approx(beamHeight(1.5,0.7),4.28);
});

test('曲線に沿う変化率を勾配とヤコビ行列から確認する',()=>{
 assert.deepEqual(beamPath(1),[1,1]);
 assert.deepEqual(beamVelocity(1),[1,2]);
 const before=beamPath(1-delta),after=beamPath(1+delta);
 approx((beamHeight(...after)-beamHeight(...before))/(2*delta),13);
 const beforeRead=beamReadings(...before),afterRead=beamReadings(...after);
 assert.deepEqual(beamJacobian(1,1),[[2,1],[1,1]]);
 for(const [index,rate] of [4,3].entries())approx((afterRead[index]-beforeRead[index])/(2*delta),rate);
});

test('光の軌道と近似の依頼のあとで開き、五つの場面で正答だけが進む',()=>{
 const id='observatory-beam-gradient';
 const visible=done=>unlockedQuestGroups(lateRegionQuestGroups('observatory',done,false),questGroupPlans.observatory,done).flatMap(group=>group.available).includes(id);
 assert.equal(visible(['observatory-orbit-lights']),false);
 assert.equal(visible(['observatory-orbit-lights','observatory-taylor-lamps']),true);
 const trials=Object.values(beamGradientTrials);
 assert.equal(newEntrances[id].scenarios.length,trials.length);
 for(const [stage,trial] of trials.entries())for(const selection of [[],[0],[1],[2],[3],[0,1],[1,1]]){
  assert.equal(trial.run(selection).ok,checkNewEntrance(id,stage,selection));
 }
});
