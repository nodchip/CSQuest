import assert from 'node:assert/strict';
import test from 'node:test';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

test('workshop-check-real-handwriting-data-for-bias-at-each-decision-stage compares the observed results before it advances',()=>{
  const id='workshop-check-real-handwriting-data-for-bias-at-each-decision-stage';
  const scenes=[
    [[["test:unseen","run"],"試験で読めた札 89 / 90枚、この成績で確かめられること 練習に使っていない札での成績"],[["test:copied","run"],"試験で読めた札 90 / 90枚、この成績で確かめられること 控えた答えを返せる"]],
    [[["strokes:normal","digit:3","run"],"89 / 90枚、選んだ数字で読めた札 30 / 30枚"],[["strokes:thin","run"],"83 / 90枚、選んだ数字で読めた札 30 / 30枚"],[["digit:5","run"],"83 / 90枚、選んだ数字で読めた札 30 / 30枚"],[["digit:8","run"],"83 / 90枚、選んだ数字で読めた札 23 / 30枚"]],
    [[["review:auto","run"],"係が読み直した札 0枚、読み直して直した送り先 0件、行き先を取り違えた荷 7件"],[["review:hand","run"],"係が読み直した札 90枚、読み直して直した送り先 7件、行き先を取り違えた荷 0件"]]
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

test('workshop-read-a-convolution-filter-and-reuse-it-across-an-image compares the observed results before it advances',()=>{
  const id='workshop-read-a-convolution-filter-and-reuse-it-across-an-image';
  const scenes=[
    [[["image:rise","run"],"窓が返した数 16"],[["image:fall","run"],"窓が返した数 -16"],[["image:even","run"],"窓が返した数 0"]],
    [[["edge:left","run"],"二段の反応 16、16 ／ 16、16、四か所で一番大きい反応 16"],[["edge:right","run"],"二段の反応 0、16 ／ 0、16、四か所で一番大きい反応 16"]],
    [[["shape:stripe","run"],"縦の境目 あり、横の境目 なし、二つを組み合わせた印 縦だけ残る"],[["shape:square","run"],"縦の境目 あり、横の境目 あり、二つを組み合わせた印 縦と横がそろう"]]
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

test('workshop-compare-recurrent-memory-causal-attention-and-generative-output compares the observed results before it advances',()=>{
  const id='workshop-compare-recurrent-memory-causal-attention-and-generative-output';
  const scenes=[
    [[["row:early","run"],"一枚読むごとの控え 2 → 1 → 0.5"],[["row:late","run"],"一枚読むごとの控え 0 → 2 → 1"]],
    [[["scope:past","run"],"札ごとの割合 25%、75%、札から合わせた数 7"],[["scope:all","run"],"札ごとの割合 7.7%、23.1%、69.2%、札から合わせた数 16"]],
    [[["device:memory","row:early","run"],"一語を決める手掛かり 0.5、巻物に足した語 消える"],[["device:refer","run"],"一語を決める手掛かり 0.5、巻物に足した語 消える"],[["row:late","run"],"一語を決める手掛かり 1.5、巻物に足した語 ともる"],[["device:memory","run"],"一語を決める手掛かり 1、巻物に足した語 ともる"]]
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
