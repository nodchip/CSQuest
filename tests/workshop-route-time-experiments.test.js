import assert from 'node:assert/strict';
import test from 'node:test';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

test('workshop-verify-paired-route-times-with-a-real-statistics-package compares the observed results before it advances',()=>{
  const id='workshop-verify-paired-route-times-with-a-real-statistics-package';
  const scenes=[
    [[["pair:labels","run"],"上から六人の時間差 6、3、4、9、2、7秒"],[["pair:sorted","run"],"別の人の時間が混ざった"]],
    [[["sample:early","direction:gain","run"],"平均差の推定範囲（95％） 2.397〜7.937秒"],[["direction:delay","run"],"平均差の推定範囲（95％） -7.937〜-2.397秒"],[["sample:all","direction:gain","run"],"平均差の推定範囲（95％） -8.952〜11.238秒"]]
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

test('workshop-explore-an-outlying-route-time-with-a-dot-plot-and-effect-sizes compares the observed results before it advances',()=>{
  const id='workshop-explore-an-outlying-route-time-with-a-dot-plot-and-effect-sizes';
  const scenes=[
    [[["sample:early","run"],"ばらつき一つ分と比べた平均差 1.957倍"],[["sample:all","run"],"ばらつき一つ分と比べた平均差 0.105倍"]],
    [[["record:time","sample:all","run"],"七人目が遅れたときの書き付け 帳面には残らない"],[["record:condition","sample:early","run"],"平均の差 5.17秒"],[["sample:all","run"],"七人目が遅れたときの書き付け 門前の札を読み直した"]]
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

test('workshop-choose-tests-for-paired-independent-and-small-count-research compares the observed results before it advances',()=>{
  const id='workshop-choose-tests-for-paired-independent-and-small-count-research';
  const scenes=[
    [[["case:same","way:same","run"],"珍しいか 0.491％"],[["case:other","run"],"前と後で同じ人の札がそろっていない"],[["way:other","run"],"珍しいか 44.488％"],[["case:signs","way:signs","run"],"出る割合 11.888％"]],
    [[["case:same","run"],"決めておいた目安 下回った。"],[["case:other","run"],"44.488％、平均差の推定範囲（95％） -10.833〜5.167秒、決めておいた目安 下回らなかった"],[["case:signs","run"],"11.888％、決めておいた目安 下回らなかった"]]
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
