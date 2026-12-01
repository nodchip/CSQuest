import assert from 'node:assert/strict';
import test from 'node:test';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

test('workshop-compress-repeated-image-values-and-count-the-cost-of-the-codebook compares the observed results before it advances',()=>{
  const id='workshop-compress-repeated-image-values-and-count-the-cost-of-the-codebook';
  const scenes=[
    [[["row:plain","run"],"色と回数で書く印の数 5"],[["row:bands","run"],"色と回数で書く印の数 20"],[["row:mixed","run"],"色と回数で書く印の数 40"]],
    [[["rows:1","run"],"対応の記録も届けるときの印の数 30、読み戻した色 元と同じ"],[["rows:10","run"],"対応の記録も届けるときの印の数 156、読み戻した色 元と同じ"]]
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

test('workshop-compare-cosine-wavelet-and-fourier-coefficients-for-small-patterns compares the observed results before it advances',()=>{
  const id='workshop-compare-cosine-wavelet-and-fourier-coefficients-for-small-patterns';
  const scenes=[
    [[["patch:top","run"],"上下の明暗の印 4"],[["patch:left","run"],"左右の明暗の印 4"],[["patch:corners","run"],"斜めの明暗の印 4"]],
    [[["patch:top","run"],"二組の平均の差の半分 2"],[["patch:left","run"],"最初の二組の差の半分 2、2"]],
    [[["start:crest","run"],"（2、0） ／ （2、0）"],[["start:next","run"],"（0、2） ／ （0、-2）"]]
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

test('workshop-prevent-false-stripes-and-test-whether-a-small-authorship-mark-survives compares the observed results before it advances',()=>{
  const id='workshop-prevent-false-stripes-and-test-whether-a-small-authorship-mark-survives';
  const scenes=[
    [[["count:8","cycles:2","soften:off","run"],"山が二つの見本との最大の差 0"],[["cycles:6","run"],"山が二つの見本との最大の差 0"],[["count:16","run"],"山が二つの見本との最大の差 1.4142"],[["count:8","soften:on","run"],"測った明暗 0、0、0、0、0、0、0、0"]],
    [[["embed:off","copy:exact","run"],"工房の印と一致 しない"],[["embed:on","run"],"写した明るさ 101、102、151、200"],[["copy:four","run"],"写した明るさ 100、100、148、200"]]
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
