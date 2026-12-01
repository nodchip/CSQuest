import assert from 'node:assert/strict';
import test from 'node:test';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

test('workshop-copy-a-demonstration-and-test-two-possible-reward-explanations compares the observed results before it advances',()=>{
  const id='workshop-copy-a-demonstration-and-test-two-possible-reward-explanations';
  const scenes=[
    [[["weather:rain","run"],"回り道"],[["weather:dry","run"],"この様子の見本がなく止まる"]],
    [[["priority:wet","run"],"近道の手間 6歩分、回り道の手間 4歩分"],[["priority:sun","run"],"見本の道と 合う"]],
    [[["weather:dry","ask:no","run"],"濡れた床が困るなら 近道、日なたが困るなら 回り道"],[["weather:shade","run"],"濡れた床が困るなら 近道、日なたが困るなら 近道"],[["weather:dry","ask:yes","run"],"濡れた床で壺を落としそうだった"]]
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

test('workshop-match-learning-methods-to-the-kind-of-evidence-and-task compares the observed results before it advances',()=>{
  const id='workshop-match-learning-methods-to-the-kind-of-evidence-and-task';
  const scenes=[
    [[["method:crew","place:hill","rain:yes","run"],"渡した係 丘の見張り"],[["method:late","run"],"73.11%"],[["rain:no","run"],"26.89%"]],
    [[["copies:1","source:separate","run"],"1回、雨の見込み 80%"],[["copies:2","run"],"2回、雨の見込み 94.12%"],[["source:shared","run"],"1回、雨の見込み 80%"]],
    [[["device:layers","digit:3","run"],"89 / 90枚"],[["device:neighbor","run"],"90 / 90枚"],[["digit:8","run"],"30 / 30枚"]]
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

test('workshop-learn-from-self-play-and-measure-a-retail-association compares the observed results before it advances',()=>{
  const id='workshop-learn-from-self-play-and-measure-a-retail-association';
  const scenes=[
    [[["practice:0","opponent:1","run"],"1 → 1 → 1 → 1 → 1、見習いの人形 勝ち"],[["practice:40","run"],"2 → 1 → 2、見習いの人形 勝ち"],[["practice:0","opponent:2","run"],"1 → 2 → 1 → 1、見習いの人形 負け"],[["practice:40","run"],"2 → 2 → 1、見習いの人形 勝ち"]],
    [[["time:early","group:first","run"],"49 / 83件（59.04%）"],[["group:all","run"],"49 / 619件（7.92%）"],[["time:later","group:first","run"],"2 / 4件（50%）"],[["group:all","run"],"2 / 522件（0.38%）"]],
    [[["time:early","run"],"4.25倍、品Aが入った取引 83件"],[["time:later","run"],"87倍、品Aが入った取引 4件"]]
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
