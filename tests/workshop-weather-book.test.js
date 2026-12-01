import assert from 'node:assert/strict';
import test from 'node:test';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

test('workshop-sum-only-the-hidden-weather-states-that-are-needed compares the observed results before it advances',()=>{
  const id='workshop-sum-only-the-hidden-weather-states-that-are-needed';
  const scenes=[
    [[["bell:any","run"],"滑る見込み 31%"],[["bell:heard","run"],"滑る見込み 39.17%"]],
    [[["length:3","run"],"すべての組を扱う帳面の記入欄 7個"],[["length:5","run"],"隣の知らせだけで足りる帳面の記入欄 9個"],[["length:8","run"],"隣の知らせだけで足りる帳面の記入欄 15個"]],
    [[["first:A","run"],"39.17%、いちばん大きな途中の表 4行"],[["first:B","run"],"39.17%、いちばん大きな途中の表 8行"]]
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

test('workshop-read-the-second-bell-to-reconsider-the-first-days-fog compares the observed results before it advances',()=>{
  const id='workshop-read-the-second-bell-to-reconsider-the-first-days-fog';
  const scenes=[
    [[["weather:clear","run"],"鳴る見込み 20%、明日、霧が出る見込み 25%"],[["weather:fog","run"],"鳴る見込み 80%、明日、霧が出る見込み 75%"]],
    [[["bell:shut","run"],"二日目の霧の見込み 65%"],[["bell:quiet","run"],"二日目の霧の見込み 31.71%"],[["bell:ring","run"],"二日目の霧の見込み 88.14%"]],
    [[["bell:shut","run"],"初日の霧の見込み 80%"],[["bell:quiet","run"],"初日の霧の見込み 68.29%"],[["bell:ring","run"],"初日の霧の見込み 88.14%"]]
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

test('workshop-share-one-mountain-weather-record-between-the-travelers compares the observed results before it advances',()=>{
  const id='workshop-share-one-mountain-weather-record-between-the-travelers';
  const scenes=[
    [[["first:west","second:west","run"],"西の峠、開く冊数 1冊"],[["second:east","run"],"西の峠、東の峠、開く冊数 2冊"],[["first:east","run"],"東の峠、開く冊数 1冊"]],
    [[["first:west","second:west","run"],"二人とも遅れる見込み 19.9%"],[["second:east","run"],"二人とも遅れる見込み 9.61%"]],
    [[["third:west","run"],"三人目が遅れる見込み 64.19%"],[["third:east","run"],"三人目が遅れる見込み 31%"]]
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
