import assert from 'node:assert/strict';
import test from 'node:test';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

test('workshop-ask-what-five-guaranteed-crates-are-worth compares the observed results before it advances',()=>{
  const id='workshop-ask-what-five-guaranteed-crates-are-worth';
  const scenes=[
    [[["boat:small","run"],"5箱が100%、一回あたりの平均 5箱"],[["boat:large","run"],"0箱が50%／10箱が50%、一回あたりの平均 5箱"]],
    [[["aim:quantity","run"],"小舟の平均点 5、大舟の平均点 5、平均点が高い舟 同点"],[["aim:early","run"],"小舟の平均点 2.24、大舟の平均点 1.58、平均点が高い舟 小舟"]],
    [[["odds:0.5","scale:plain","run"],"平均点が高い舟 小舟"],[["odds:0.75","run"],"大舟の平均点 2.37、平均点が高い舟 大舟"],[["scale:wide","run"],"大舟の平均点 7.74、平均点が高い舟 大舟"]]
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

test('workshop-choose-a-mixed-strategy-at-the-two-color-table compares the observed results before it advances',()=>{
  const id='workshop-choose-a-mixed-strategy-at-the-two-color-table';
  const scenes=[
    [[["host:white","guest:white","run"],"勝った人 見習い、一人で札を替えると勝てる人 客"],[["guest:black","run"],"勝った人 客、一人で札を替えると勝てる人 見習い"],[["host:black","run"],"勝った人 見習い"],[["guest:white","run"],"勝った人 客"]],
    [[["guest:0.25","run"],"出すときの平均点 -0.5、見習いが毎回黒を出すときの平均点 0.5"],[["guest:0.5","run"],"出すときの平均点 0"],[["guest:0.75","run"],"出すときの平均点 0.5、見習いが毎回黒を出すときの平均点 -0.5"]],
    [[["host:0.5","guest:0.5","run"],"平均点 0、客だけが変えて増やせる平均点 0"],[["host:0.75","run"],"平均点 0、客だけが変えて増やせる平均点 0.5"],[["host:0.5","guest:0.75","run"],"平均点 0.5、客だけが変えて増やせる平均点 0"]]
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

test('workshop-cover-the-ledgers-when-the-expected-damage-justifies-it compares the observed results before it advances',()=>{
  const id='workshop-cover-the-ledgers-when-the-expected-damage-justifies-it';
  const scenes=[
    [[["weather:fog","run"],"平均の手間 7.71、布を掛けるときの手間 4、平均の手間が少ない方 布を掛ける"],[["weather:bright","run"],"平均の手間 2.25、布を掛けるときの手間 4、平均の手間が少ない方 布を掛けない"]],
    [[["goods:ledger","run"],"平均の手間 7.71、平均の手間が少ない方 布を掛ける"],[["goods:box","run"],"平均の手間 2.57、平均の手間が少ない方 布を掛けない"]],
    [[["aim:average","run"],"選ぶ方 布を掛けない"],[["aim:worst","run"],"選ぶ方 布を掛ける"]]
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
