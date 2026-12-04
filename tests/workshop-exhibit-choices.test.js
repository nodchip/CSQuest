import assert from 'node:assert/strict';
import test from 'node:test';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

test('workshop-compare-two-exhibits-and-work-out-what-affects-presence compares the observed results before it advances',()=>{
  const id='workshop-compare-two-exhibits-and-work-out-what-affects-presence';
  const scenes=[
    [[["field:narrow","delay:slow","run"],"窓の外から見ているように感じた"],[["field:wide","delay:fast","run"],"部屋の中にいるように感じた"],[["delay:slow","run"],"この組み合わせでは、まだ感想を聞いていない"]],
    [[["order:same","run"],"感想の平均 2.5 / 5、目印に届いた回数 12 / 20、早くまねる窓 感想の平均 4 / 5"],[["order:mixed","run"],"感想の平均 3 / 5、目印に届いた回数 14 / 20、早くまねる窓 感想の平均 3.5 / 5"]]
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

test('workshop-prepare-both-branches-before-the-museum-film-reaches-a-fork compares the observed results before it advances',()=>{
  const id='workshop-prepare-both-branches-before-the-museum-film-reaches-a-fork';
  const scenes=[
    [[["path:fall","prepare:after","run"],"間に合わない、追加の待ち時間 0.2秒"],[["path:mill","run"],"選んだ道 水車、場面が変わる刻に 間に合う、追加の待ち時間 0秒"],[["path:fall","prepare:early","run"],"選んだ道 滝、場面が変わる刻に 間に合う、追加の待ち時間 0秒"]],
    [[["path:fall","arrival:right","run"],"選んだ道 滝、窓に映す絵 分かれ道で待つ、声と文字の案内 滝への道は左です"],[["arrival:both","run"],"選んだ道 滝、窓に映す絵 滝へ進む"],[["path:mill","arrival:right","run"],"選んだ道 水車、窓に映す絵 水車へ進む、声と文字の案内 水車への道は右です"]]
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

test('workshop-watch-an-all-around-recording-and-compare-moving-in-a-modeled-room compares the observed results before it advances',()=>{
  const id='workshop-watch-an-all-around-recording-and-compare-moving-in-a-modeled-room';
  const scenes=[
    [[["angle:90","frame:1","run"],"540ます、映す刻 1枚目、窓に入る目印 右で鳥が止まっている"],[["frame:2","run"],"540ます、映す刻 2枚目、窓に入る目印 右で鳥が羽ばたく"],[["angle:180","run"],"帯の左から 0ます、映す刻 2枚目、窓に入る目印 帯の継ぎ目の木"]],
    [[["kind:panorama","seat:left","run"],"赤い旗の横の位置 1、青い旗の横の位置 1.5、二つの旗の間隔 0.5"],[["seat:right","run"],"赤い旗の横の位置 1、青い旗の横の位置 1.5、二つの旗の間隔 0.5"],[["kind:geometry","seat:left","run"],"赤い旗の横の位置 1、青い旗の横の位置 1.5、二つの旗の間隔 0.5"],[["seat:right","run"],"赤い旗の横の位置 -1、青い旗の横の位置 0.5、二つの旗の間隔 1.5"],[["kind:depth","run"],"未確定、金、未確定、写っていない場所 5ます"]]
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
