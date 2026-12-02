import assert from 'node:assert/strict';
import test from 'node:test';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

test('workshop-compare-work-that-outgrows-or-falls-below-a-baseline records computed observations before advancing',()=>{
  const scenes=[[[["n:2","run"],"一つずつ控える 0.5倍"],[["n:8","run"],"一つずつ控える 0.125倍"],[["n:32","run"],"板ごとに控える 32倍"]],[[["n:2","work:small","mark:quarter","run"],"目印より大きい"],[["n:8","run"],"目印より小さい"],[["n:2","work:large","mark:four","run"],"目印より小さい"],[["n:8","run"],"目印より大きい"],[["work:same","mark:same","run"],"目印と同じ"]],[[["n:8","bounds:narrow","run"],"上下の目印の間に入る"],[["n:9","run"],"上の目印を超える"],[["bounds:fit","run"],"上下の目印の間に入る"],[["n:32","run"],"仕事 1倍"],[["n:33","run"],"仕事 2倍"]]];
  for(const [stage,trials] of scenes.entries()){
    const actions=[];
    assert.equal(replayWorkshopExperiment('workshop-compare-work-that-outgrows-or-falls-below-a-baseline',stage,actions).done,false);
    for(const [steps,expected] of trials){
      actions.push(...steps);
      assert.ok(replayWorkshopExperiment('workshop-compare-work-that-outgrows-or-falls-below-a-baseline',stage,actions).observations.at(-1).includes(expected),expected);
    }
    assert.equal(replayWorkshopExperiment('workshop-compare-work-that-outgrows-or-falls-below-a-baseline',stage,actions).done,true);
  }
});

test('workshop-count-work-at-each-level-of-the-packing-tree records computed observations before advancing',()=>{
  const scenes=[[[["n:8","plan:look","run"],"すべての段 4回"],[["plan:join","run"],"すべての段 32回"],[["plan:four","run"],"すべての段 120回"]],[[["n:2","run"],"すべての段 6回"],[["n:4","run"],"すべての段 28回"],[["n:8","run"],"4段目 1箱の仕事が64つ、合わせて64回"]],[[["n:16","plan:look","run"],"すべての段 5回"],[["plan:join","run"],"すべての段 80回"],[["plan:four","run"],"最後の段の方が多い"],[["plan:lift","run"],"最初の段の方が多い"]]];
  for(const [stage,trials] of scenes.entries()){
    const actions=[];
    assert.equal(replayWorkshopExperiment('workshop-count-work-at-each-level-of-the-packing-tree',stage,actions).done,false);
    for(const [steps,expected] of trials){
      actions.push(...steps);
      assert.ok(replayWorkshopExperiment('workshop-count-work-at-each-level-of-the-packing-tree',stage,actions).observations.at(-1).includes(expected),expected);
    }
    assert.equal(replayWorkshopExperiment('workshop-count-work-at-each-level-of-the-packing-tree',stage,actions).done,true);
  }
});
