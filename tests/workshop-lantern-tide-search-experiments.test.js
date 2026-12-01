import assert from 'node:assert/strict';
import test from 'node:test';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

test('workshop-test-a-new-lantern-pattern-from-two-parent-patterns compares the observed results before it advances',()=>{
  const id='workshop-test-a-new-lantern-pattern-from-two-parent-patterns';
  const scenes=[
    [[["card:A","run"],"灯りの並び 灯・消・消・灯（3点）"],[["card:B","run"],"灯りの並び 消・灯・灯・灯（2点）"],[["card:C","run"],"灯りの並び 灯・灯・消・灯（2点）"]],
    [[["edit:combineA","run"],"できた札 灯・消・灯・灯（4点）"],[["edit:combineB","run"],"できた札 消・灯・消・灯（1点）"],[["edit:flip3","run"],"できた札 灯・消・灯・灯（4点）"],[["edit:flip1","run"],"できた札 消・消・消・灯（2点）"]],
    [[["method:all","start:AB","run"],"点検した枚数 16枚、点検した中で一番の札 灯・消・灯・灯（4点）"],[["method:sample","run"],"点検した枚数 4枚、点検した中で一番の札 灯・消・灯・灯（4点）"],[["start:AC","run"],"点検した枚数 4枚、点検した中で一番の札 灯・消・消・灯（3点）"]]
  ];
  for(const [stage,scene] of scenes.entries()){
    const actions=[];
    assert.equal(replayWorkshopExperiment(id,stage,actions).done,false);
    for(const [trial,expected] of scene){
      actions.push(...trial);
      assert.ok(replayWorkshopExperiment(id,stage,actions).observations.at(-1).includes(expected),expected);
    }
    assert.equal(replayWorkshopExperiment(id,stage,actions).done,true);
  }
});

test('workshop-let-a-warmer-search-cross-the-ridge-before-cooling compares the observed results before it advances',()=>{
  const id='workshop-let-a-warmer-search-cross-the-ridge-before-cooling';
  const scenes=[
    [[["temperature:4","draw:0.4","run"],"進む確率 60.7％、くじの結果 尾根の途中へ進んだ"],[["temperature:1","run"],"進む確率 13.5％、くじの結果 谷にとどまった"],[["draw:0.1","run"],"進む確率 13.5％、くじの結果 尾根の途中へ進んだ"]],
    [[["schedule:cold","run"],"最後の負担 2、見つけた一番小さい負担 2"],[["schedule:cooling","run"],"最後の負担 0、見つけた一番小さい負担 0"],[["schedule:warm","run"],"最後の負担 3、見つけた一番小さい負担 0"]],
    [[["schedule:cooling","run"],"くじごとに最後の負担 0、2、0"],[["schedule:warm","run"],"くじごとに最後の負担 3、0、3"],[["schedule:cold","run"],"くじごとに最後の負担 2、2、0"]]
  ];
  for(const [stage,scene] of scenes.entries()){
    const actions=[];
    assert.equal(replayWorkshopExperiment(id,stage,actions).done,false);
    for(const [trial,expected] of scene){
      actions.push(...trial);
      assert.ok(replayWorkshopExperiment(id,stage,actions).observations.at(-1).includes(expected),expected);
    }
    assert.equal(replayWorkshopExperiment(id,stage,actions).done,true);
  }
});

test('workshop-choose-a-plan-after-the-tide-can-change-it compares the observed results before it advances',()=>{
  const id='workshop-choose-a-plan-after-the-tide-can-change-it';
  const scenes=[
    [[["odds:3","mode:ship","run"],"一日あたりの平均 6個"],[["mode:cart","run"],"一日あたりの平均 5個"],[["odds:2","mode:ship","run"],"一日あたりの平均 4個"],[["mode:cart","run"],"一日あたりの平均 5個"]],
    [[["odds:3","mode:wait","run"],"一日あたりの平均 7.25個"],[["mode:book","run"],"一日あたりの平均 7個"],[["odds:2","mode:wait","run"],"一日あたりの平均 6.5個"]],
    [[["trips:1","tide:rough","cart:ready","run"],"いま取る手 荷車を使う、先の潮も見込んだ荷の平均 5個"],[["trips:2","run"],"いま取る手 荷車を使う、先の潮も見込んだ荷の平均 11個"],[["tide:calm","run"],"いま取る手 船を出す、先の潮も見込んだ荷の平均 15.25個"],[["cart:spent","run"],"先の潮も見込んだ荷の平均 14個"]]
  ];
  for(const [stage,scene] of scenes.entries()){
    const actions=[];
    assert.equal(replayWorkshopExperiment(id,stage,actions).done,false);
    for(const [trial,expected] of scene){
      actions.push(...trial);
      assert.ok(replayWorkshopExperiment(id,stage,actions).observations.at(-1).includes(expected),expected);
    }
    assert.equal(replayWorkshopExperiment(id,stage,actions).done,true);
  }
});
