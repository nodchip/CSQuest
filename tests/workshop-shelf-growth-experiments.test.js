import assert from 'node:assert/strict';
import test from 'node:test';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

test('workshop-read-one-shelf-half-the-shelves-or-all-of-them records computed observations before advancing',()=>{
  const scenes=[[[["n:16","run"],"半分にする 4回"],[["n:32","run"],"半分にする 5回"],[["n:64","run"],"半分にする 6回"]],[[["n:64","run"],"全枠を一つずつ読む 64回"],[["n:128","run"],"半分にする 7回"]],[[["shelf:located","method:direct","run"],"1回読んで見つけた"],[["shelf:ordered","run"],"置いた枠が分からない"],[["method:half","run"],"半分にした回数 4回"],[["shelf:mixed","run"],"どちらの半分にあるか判断できない"],[["method:walk","run"],"16回読んで見つけた"]]];
  for(const [stage,trials] of scenes.entries()){
    const actions=[];
    assert.equal(replayWorkshopExperiment('workshop-read-one-shelf-half-the-shelves-or-all-of-them',stage,actions).done,false);
    for(const [steps,expected] of trials){
      actions.push(...steps);
      assert.ok(replayWorkshopExperiment('workshop-read-one-shelf-half-the-shelves-or-all-of-them',stage,actions).observations.at(-1).includes(expected),expected);
    }
    assert.equal(replayWorkshopExperiment('workshop-read-one-shelf-half-the-shelves-or-all-of-them',stage,actions).done,true);
  }
});

test('workshop-count-powers-subsets-and-parade-orders records computed observations before advancing',()=>{
  const scenes=[[[["n:4","run"],"行列の並び 24通り"],[["n:8","run"],"行列の並び 40320通り"]],[[["n:16","run"],"合わせるときに移す札 64枚"],[["n:32","run"],"最小を探すときの比較 496回"],[["n:64","run"],"最小を探すときの比較 2016回"]],[[["n:4","run"],"行列の並び 24通りから120通り、5倍"],[["n:8","run"],"行列の並び 40320通りから362880通り、9倍"]]];
  for(const [stage,trials] of scenes.entries()){
    const actions=[];
    assert.equal(replayWorkshopExperiment('workshop-count-powers-subsets-and-parade-orders',stage,actions).done,false);
    for(const [steps,expected] of trials){
      actions.push(...steps);
      assert.ok(replayWorkshopExperiment('workshop-count-powers-subsets-and-parade-orders',stage,actions).observations.at(-1).includes(expected),expected);
    }
    assert.equal(replayWorkshopExperiment('workshop-count-powers-subsets-and-parade-orders',stage,actions).done,true);
  }
});
