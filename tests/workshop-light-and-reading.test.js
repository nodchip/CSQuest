import assert from 'node:assert/strict';
import test from 'node:test';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

test('workshop-follow-light-through-the-eye-and-compare-color-luminance compares the observed results before it advances',()=>{
  const id='workshop-follow-light-through-the-eye-and-compare-color-luminance';
  const scenes=[
    [[["lens:fit","screen:ready","run"],"光の幅 0目盛り、光を受けた知らせ 中央に集まった"],[["lens:weak","run"],"光の幅 2目盛り、光を受けた知らせ 左右に広がった"],[["lens:fit","screen:off","run"],"幕がなく知らせは出ない"]],
    [[["board:cream","size:small","run"],"字の目盛り 30、字と背景の明暗の比 2.94対１"],[["size:large","run"],"字の目盛り 66、字と背景の明暗の比 2.94対１"],[["board:night","run"],"字の目盛り 66、字と背景の明暗の比 5.04対１"]],
    [[["mark:red","board:cream","run"],"字の明るさ 0.2126、字と背景の明暗の比 3.72対１"],[["mark:blue","run"],"字の明るさ 0.0722、字と背景の明暗の比 8対１"],[["mark:red","board:night","run"],"字の明るさ 0.2126、字と背景の明暗の比 3.97対１"],[["mark:blue","run"],"字の明るさ 0.0722、字と背景の明暗の比 1.85対１"]]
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

test('workshop-check-what-a-graph-shows-and-plan-a-test-with-its-readers compares the observed results before it advances',()=>{
  const id='workshop-check-what-a-graph-shows-and-plan-a-test-with-its-readers';
  const scenes=[
    [[["purpose:worker","run"],"一番少ない日 2日目"],[["purpose:neighbor","run"],"箱の数 西48箱、東50箱、箱の差 2箱"],[["purpose:festival","run"],"最初の日からの変化 4箱増えた"]],
    [[["start:0","run"],"棒の長さ 48と50、東の棒は西の何倍か 1.04倍"],[["start:45","run"],"棒の長さ 3と5、東の棒は西の何倍か 1.67倍"]],
    [[["order:same","run"],"平均13拍、45からの図 2 / 4人が正答、平均10拍"],[["order:balanced","run"],"平均11拍、45からの図 2 / 4人が正答、平均12拍"]],
    [[["task:difference","run"],"試した問い 東西の箱の差"],[["task:trend","run"],"この問いの試験はまだない"]]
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
