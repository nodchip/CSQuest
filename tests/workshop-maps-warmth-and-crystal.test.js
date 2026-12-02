import assert from 'node:assert/strict';
import test from 'node:test';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

test('workshop-choose-a-map-projection-and-a-rate-that-matches-the-question compares the observed results before it advances',()=>{
  const id='workshop-choose-a-map-projection-and-a-rate-that-matches-the-question';
  const scenes=[
    [[["mode:equal","band:base","run"],"高さ 0.524目盛り"],[["band:north","run"],"高さ 0.524目盛り"],[["mode:mercator","band:base","run"],"高さ 0.549目盛り"],[["band:north","run"],"高さ 1.146目盛り"]],
    [[["projection:area","run"],"北の広さ 1倍、南の道しるべの角度 90度、北の道しるべの角度 28.1度"],[["projection:mercator","run"],"北の広さ 4倍、南の道しるべの角度 90度、北の道しるべの角度 90度"]],
    [[["metric:count","run"],"山道 80件（住民4000人）、色が濃い土地 山道"],[["metric:per","run"],"山道 20件（住民4000人）、色が濃い土地 川岸"]]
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

test('workshop-display-a-scalar-field-and-find-where-it-crosses-one-value compares the observed results before it advances',()=>{
  const id='workshop-display-a-scalar-field-and-find-where-it-crosses-one-value';
  const scenes=[
    [[["layer:0","run"],"北西 2目盛り、北東 8目盛り"],[["layer:1","run"],"北西 8目盛り、北東 10目盛り"]],
    [[["target:2","run"],"距離 0歩"],[["target:5","run"],"距離 0.5歩"],[["target:7","run"],"距離 0.833歩"]],
    [[["target:5","run"],"北西 1歩、北東 この間にはない、南西 1.333歩、南東 0歩"],[["target:7","run"],"北西 1.667歩、北東 この間にはない、南西 2歩、南東 1歩"]]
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

test('workshop-combine-what-you-see-through-the-front-and-back-of-a-volume compares the observed results before it advances',()=>{
  const id='workshop-combine-what-you-see-through-the-front-and-back-of-a-volume';
  const scenes=[
    [[["style:clear","run"],"赤い層から見えた分 0%、青い層から見えた分 50%、背景が見えた分 50%"],[["style:half","run"],"赤い層から見えた分 50%、青い層から見えた分 25%、背景が見えた分 25%"],[["style:solid","run"],"赤い層から見えた分 100%、青い層から見えた分 0%、背景が見えた分 0%"]],
    [[["first:red","run"],"赤い層から見えた分 50%、青い層から見えた分 25%、背景が見えた分 25%"],[["first:blue","run"],"赤い層から見えた分 25%、青い層から見えた分 50%、背景が見えた分 25%"]],
    [[["stride:0.5","run"],"調べた回数 3回、薄い層に当たった回数 0回"],[["stride:0.2","run"],"調べた回数 6回、薄い層に当たった回数 1回"]]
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
