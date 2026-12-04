import assert from 'node:assert/strict';
import test from 'node:test';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

test('workshop-show-a-spatial-measurement-and-a-category-count-in-different-views compares the observed results before it advances',()=>{
  const id='workshop-show-a-spatial-measurement-and-a-category-count-in-different-views';
  const scenes=[
    [[["dataset:heat","diagram:map","run"],"北西の東隣は北東"],[["diagram:ranks","run"],"数の順からは東隣を読めない"],[["dataset:cargo","run"],"門 8、橋 5、倉 3"]],
    [[["clean:raw","run"],"札の数 5枚、0と記した場所 北東、南東"],[["clean:edited","run"],"札の数 4枚、0と記した場所 南東、未測定と記した場所 北東"]],
    [[["label:blank","run"],"北東の表示 空白、南東の表示 0"],[["label:written","run"],"北東の表示 未測定、南東の表示 0"]],
    [[["month:all","window:west","chosen:none","run"],"元の帳面 8枚、表示している札 4枚"],[["month:early","run"],"元の帳面 8枚、表示している札 2枚"],[["window:east","chosen:south","run"],"元の帳面 8枚、表示している札 2枚、南東の札 9"]]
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

test('workshop-pick-a-statistical-view-and-keep-a-peak-when-cutting-chart-points compares the observed results before it advances',()=>{
  const id='workshop-pick-a-statistical-view-and-keep-a-peak-when-cutting-chart-points';
  const scenes=[
    [[["chart:hours","run"],"最も高かった時刻 4刻目"],[["chart:rain","run"],"図に出した組 0と3、0と3、2と3、5と8"],[["chart:count","run"],"水位の範囲と件数、高さ4以上の点 1件"],[["chart:stations","run"],"知らせが一番多い番所 下流"]],
    [[["edge:twice","run"],"前の箱 4件、後ろの箱 3件、二つの箱で数えた札 7件"],[["edge:once","run"],"前の箱 3件、後ろの箱 3件、二つの箱で数えた札 6件"]],
    [[["thin:all","run"],"図で一番高い水位 8"],[["thin:skip","run"],"図で一番高い水位 3"],[["thin:peaks","run"],"図に残した点 3点、残った時刻と水位 1刻に3、4刻に8、5刻に3、図で一番高い水位 8"]]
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

test('workshop-compare-word-rates-and-select-formats-that-preserve-the-data compares the observed results before it advances',()=>{
  const id='workshop-compare-word-rates-and-select-formats-that-preserve-the-data';
  const scenes=[
    [[["mode:count","run"],"短い知らせ 40語のうち8回、長い記録 120語のうち12回"],[["mode:rate","run"],"短い知らせ 100語あたり20回（全40語）、長い記録 100語あたり10回（全120語）"]],
    [[["view:count","run"],"知らせ1 1回、知らせ2 1回"],[["view:context","run"],"知らせ1 川は増水していない、知らせ2 川が増水したので道を閉じた"]],
    [[["source:route","style:numbers","run"],"道の目盛り、保てた項目の数 1 / 3"],[["style:structure","run"],"道の目盛り、出発点の目印、単位、保てた項目の数 3 / 3"],[["source:image","style:numbers","run"],"絵のます目、保てた項目の数 1 / 3"],[["style:structure","run"],"絵のます目、出発点の目印、単位、保てた項目の数 3 / 3"],[["source:series","style:numbers","run"],"観測値の並び、保てた項目の数 1 / 3"],[["style:structure","run"],"時刻・高さ・地点の区別、単位、保てた項目の数 3 / 3"]]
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
