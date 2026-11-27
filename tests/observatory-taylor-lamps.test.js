import test from 'node:test';
import assert from 'node:assert/strict';
import {taylorPolynomial,taylorErrorLimit,taylorLampTrials} from '../src/observatory-taylor-lamps.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('値・導関数から係数を作り、一次と二次の中心の違いを反映する',()=>{
 assert.equal(taylorPolynomial([6,4,2],0.5),33/4);
 assert.equal(taylorPolynomial([1,1,1,1],0.25),493/384);
 assert.equal(taylorPolynomial([Math.E,Math.E,Math.E],0),Math.E);
 const at=1.25,exact=Math.exp(at);
 assert.ok(exact-taylorPolynomial([Math.E,Math.E,Math.E],at-1)<exact-taylorPolynomial([1,1,1],at));
});

test('正弦と指数の近似値を直接計算し、テイラーの誤差上限に収まる',()=>{
 const sine=taylorPolynomial([0,1,0,-1,0,1],0.5);
 assert.equal(sine,0.5-0.5**3/6+0.5**5/120);
 assert.ok(Math.abs(Math.sin(0.5)-sine)<taylorErrorLimit(1,0.5,5));
 assert.ok(Math.abs(taylorErrorLimit(1,0.5,5)-0.5**6/720)<1e-18);
 for(const x of [-1,0.25,1.5]){
  const error=Math.abs(Math.exp(x)-taylorPolynomial([1,1,1,1],x));
  assert.ok(error<taylorErrorLimit(Math.exp(Math.max(0,x)),x,3));
 }
 assert.match(taylorLampTrials.radius.run([2]).lines[1],/1\.875.*１、０、１、０/);
});

test('変化率と積分の依頼のあとに開き、六つの場面で正答だけが進む',()=>{
 const id='observatory-taylor-lamps';
 const visible=done=>unlockedQuestGroups(lateRegionQuestGroups('observatory',done,false),questGroupPlans.observatory,done).flatMap(group=>group.available).includes(id);
 assert.equal(visible(['observatory-pulse-rates']),false);
 assert.equal(visible(['observatory-pulse-rates','observatory-stream-integrals']),true);
 const trials=Object.values(taylorLampTrials);
 assert.equal(newEntrances[id].scenarios.length,trials.length);
 for(const [stage,trial] of trials.entries())for(const selection of [[],[0],[1],[2],[3],[0,1],[1,1]]){
  assert.equal(trial.run(selection).ok,checkNewEntrance(id,stage,selection));
 }
});
