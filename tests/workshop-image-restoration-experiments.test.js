import assert from 'node:assert/strict';
import test from 'node:test';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

test('workshop-separate-broad-stripes-and-a-fine-checker-pattern-by-frequency compares the observed results before it advances',()=>{
  const id='workshop-separate-broad-stripes-and-a-fine-checker-pattern-by-frequency';
  const scenes=[
    [[["band:original","run"],"平均の明るさ 128"],[["band:low","run"],"明るさの最小 96"],[["band:high","run"],"明るさの最小 -24"]],
    [[["cloth:plain","mode:high","run"],"明暗の最大の振れ 0"],[["cloth:woven","run"],"明暗の最大の振れ 24"],[["mode:paired","run"],"明暗の最大の振れ 32"],[["mode:single","run"],"絵の明るさに使えない値の最大の振れ 16"]],
    [[["band:low","run"],"元の布と最も違う場所の差 24"],[["band:high","run"],"元の布と最も違う場所の差 160"],[["band:combined","run"],"元の布と最も違う場所の差 0"]]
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

test('workshop-restore-a-painted-panel-without-magnifying-its-noise compares the observed results before it advances',()=>{
  const id='workshop-restore-a-painted-panel-without-magnifying-its-noise';
  const scenes=[
    [[["mode:blur","run"],"最初の区画から順に 2.5、5.5、8.5、5.5"],[["mode:grain","run"],"最初の区画から順に 3、2、8、10"],[["mode:steps","run"],"異なる明るさの数 2"]],
    [[["blur:half","grain:some","method:inverse","run"],"元の模様からの平均二乗のずれ 1"],[["method:balance","run"],"元の模様からの平均二乗のずれ 0.5"],[["grain:none","run"],"元の模様からの平均二乗のずれ 0"],[["blur:lost","grain:some","method:inverse","run"],"元の模様が記録にないため戻せない"],[["method:balance","run"],"記録した濃さに掛ける倍率 0"]]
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

test('workshop-restore-missing-mosaic-cells-by-solving-a-discrete-poisson-problem compares the observed results before it advances',()=>{
  const id='workshop-restore-missing-mosaic-cells-by-solving-a-discrete-poisson-problem';
  const scenes=[
    [[["passes:0","run"],"中央の明るさ 0"],[["passes:1","run"],"色が変わった外側の石 0"],[["passes:8","run"],"中央の明るさ 72.5"],[["passes:32","run"],"中央の明るさ 79.9982"]],
    [[["mode:smooth","run"],"中央の明るさ 79.9982"],[["mode:guide","run"],"中央の明るさ 99.998"]],
    [[["passes:8","reference:known","run"],"元の石からの平均的なずれ 4.8591"],[["passes:32","run"],"元の石からの平均的なずれ 0.0012"],[["reference:missing","run"],"見本がないため測れない"]]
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
