import assert from 'node:assert/strict';
import test from 'node:test';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

test('workshop-compare-a-frozen-neural-tangent-with-a-changing-training-path compares the observed results before it advances',()=>{
  const id='workshop-compare-a-frozen-neural-tangent-with-a-changing-training-path';
  const scenes=[
    [[["other:a","run"],"つまみごとの積 1、1、二つの積を足した数 2"],[["other:b","run"],"つまみごとの積 1、-1、二つの積を足した数 0"]],
    [[["steps:0","run"],"二つのつまみ 1、1、動かしたつまみから出た数 1、最初の反応から見込んだ数 1"],[["steps:1","run"],"二つのつまみ 1.25、1.25、動かしたつまみから出た数 1.5625、最初の反応から見込んだ数 1.5"]],
    [[["rate:small","run"],"動かしたつまみから出た数 1.92299、最初の反応から見込んだ数 1.75"],[["rate:large","run"],"動かしたつまみから出た数 1.72266、最初の反応から見込んだ数 2"]]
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

test('workshop-compress-two-values-and-see-what-an-autoencoder-cannot-reconstruct compares the observed results before it advances',()=>{
  const id='workshop-compress-two-values-and-see-what-an-autoencoder-cannot-reconstruct';
  const scenes=[
    [[["panel:left","run"],"元の石 3、1、札に写った数 4"],[["panel:right","run"],"元の石 1、3、札に写った数 4"],[["panel:even","run"],"元の石 2、2、札に写った数 4"]],
    [[["panel:left","split:even","run"],"作り直した石 2、2、それぞれの差を二乗して足した数 2"],[["panel:even","run"],"作り直した石 2、2、それぞれの差を二乗して足した数 0"],[["panel:left","split:left","run"],"作り直した石 3、1、それぞれの差を二乗して足した数 0"],[["panel:even","run"],"作り直した石 3、1、それぞれの差を二乗して足した数 2"]],
    [[["keep:sum","run"],"明るさが左右で違うと分かった像 0体、元との差を二乗して足した数の平均 0.025"],[["keep:sides","run"],"明るさが左右で違うと分かった像 1体、元との差を二乗して足した数の平均 0"]]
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

test('workshop-train-a-shape-generator-and-check-its-variety compares the observed results before it advances',()=>{
  const id='workshop-train-a-shape-generator-and-check-its-variety';
  const scenes=[
    [[["style:one","steps:0","run"],"見分け役が手本とみなす割合 25%、100%、100%、次の一枚で試す形 三角、四角"],[["steps:2","run"],"作った枚数（丸・三角・四角） 4、1、1、見分け役が手本とみなす割合 33%、67%、67%"],[["style:mixed","steps:0","run"],"見分け役が手本とみなす割合 50%、50%、50%、次の一枚で試す形 丸、三角、四角"]],
    [[["style:one","run"],"形の種類 1種類、輪郭が読める絵 6 / 6枚"],[["style:mixed","run"],"形の種類 3種類、輪郭が読める絵 6 / 6枚"],[["style:rough","run"],"形の種類 3種類、輪郭が読める絵 4 / 6枚"]],
    [[["train:clean","test:clean","run"],"読めた札 3 / 3枚、読み違えた形 なし"],[["test:faint","run"],"読めた札 1 / 3枚、読み違えた形 丸、四角"],[["train:mixed","run"],"読めた札 3 / 3枚、読み違えた形 なし"],[["test:clean","run"],"読めた札 3 / 3枚、読み違えた形 なし"]]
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
