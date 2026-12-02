import assert from 'node:assert/strict';
import test from 'node:test';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

test('workshop-read-vector-fields-and-identify-visualization-applications compares the observed results before it advances',()=>{
  const id='workshop-read-vector-fields-and-identify-visualization-applications';
  const scenes=[
    [[["place:east","run"],"風が進む方角 北、風の速さ 1歩分"],[["place:north","run"],"風が進む方角 西、風の速さ 1歩分"],[["place:west","run"],"風が進む方角 南、風の速さ 1歩分"]],
    [[["step:1","run"],"距離 2歩"],[["step:0.5","run"],"距離 1.563歩"],[["step:0.25","run"],"距離 1.274歩"]],
    [[["sheet:warm","run"],"同じ５目盛りになる線"],[["sheet:slice","run"],"結晶の真ん中の層"],[["sheet:hill","run"],"同じ高さの線"],[["sheet:wind","run"],"風が進む向きと速さ"],[["sheet:ward","run"],"門町は８件、橋町は２件"]]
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

test('workshop-reduce-many-measurements-and-read-them-with-parallel-axes compares the observed results before it advances',()=>{
  const id='workshop-reduce-many-measurements-and-read-them-with-parallel-axes';
  const scenes=[
    [[["axis:large","run"],"残る散らばり 70%、火花の目盛り 省かれる"],[["axis:alarm","run"],"残る散らばり 50%、火花の目盛り 残る"],[["axis:all","run"],"残る散らばり 100%、火花の目盛り 残る"]],
    [[["show:wind","run"],"門 ぬくもり 2、風 8、泉 ぬくもり 8、風 2"],[["show:sound","run"],"橋 明るさ 4、音 9"],[["show:all","run"],"橋 ぬくもり 5、風 5、明るさ 4、音 9"]],
    [[["range:local","run"],"朝の山が占める高さ 100%、夕の山が占める高さ 100%"],[["range:shared","run"],"朝の山が占める高さ 50%、夕の山が占める高さ 100%"]]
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

test('workshop-group-a-chart-without-making-color-the-only-way-to-read-it compares the observed results before it advances',()=>{
  const id='workshop-group-a-chart-without-making-color-the-only-way-to-read-it';
  const scenes=[
    [[["layout:near","run"],"近い二つずつが同じ形"],[["layout:mixed","run"],"形を見ると離れた印どうしが同じ"],[["layout:frame","run"],"丸と三角が同じ枠に入る"]],
    [[["keys:color","tone:color","run"],"川の道 緑、森の道 赤"],[["tone:gray","run"],"川の道 灰色、森の道 灰色"],[["keys:mark","run"],"川の道 ● 通れます、森の道 ▲ 通れません"]],
    [[["read:large","run"],"川の道 通れます、森の道 通れません"],[["read:text","run"],"川の道 通れます、森の道 通れません"]]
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
