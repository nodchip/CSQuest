import assert from 'node:assert/strict';
import test from 'node:test';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

test('workshop-assign-roles-for-shared-cargo-and-compare-a-competing-claim compares the observed results before it advances',()=>{
  const id='workshop-assign-roles-for-shared-cargo-and-compare-a-competing-claim';
  const scenes=[
    [[["hands:one","signal:clear","run"],"荷の様子 右を持つ人を待つ"],[["hands:both","signal:wait","run"],"持ち上げられるが、道が空いた合図を待つ"],[["signal:clear","run"],"二人で持ち上げ、案内役の合図で通る"]],
    [[["delay:none","tell:no","run"],"一組目が道に入る鐘 1、二組目が道に入る鐘 2、通り道での結果 別の鐘で通れる"],[["delay:late","run"],"同じ鐘で二組が入り、止まる"],[["tell:yes","run"],"一組目が道に入る鐘 2、二組目が道に入る鐘 3、通り道での結果 別の鐘で通れる"]],
    [[["rule:first","other:7","run"],"舟を使う組 1組目、支払う銅貨 9枚"],[["rule:second","run"],"舟を使う組 1組目、支払う銅貨 7枚"],[["other:10","run"],"舟を使う組 2組目、支払う銅貨 9枚"]]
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

test('workshop-update-every-bird-from-the-same-neighbor-snapshot compares the observed results before it advances',()=>{
  const id='workshop-update-every-bird-from-the-same-neighbor-snapshot';
  const scenes=[
    [[["rule:leave","run"],"一回飛んだ位置 0.25、1.75、3"],[["rule:align","run"],"一回飛んだ位置 0.5、1、3.5"],[["rule:collect","run"],"一回飛んだ位置 1.25、1.25、2.25"]],
    [[["timing:same","run"],"新しい速さ 0.5、0、-0.5、一回飛んだ位置 0.5、1、3.5"],[["timing:serial","run"],"新しい速さ 0.5、-0.125、-1、一回飛んだ位置 0.5、0.875、3"]],
    [[["range:2","strength:soft","run"],"鐘3 位置 0.531、2.219、4／一番近い二羽の間 1.688"],[["range:4","run"],"鐘3 位置 0.486、2.078、2.436／一番近い二羽の間 0.357"],[["strength:strong","run"],"鐘3 位置 0.85、1.059、3.092／一番近い二羽の間 0.209"]]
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

test('workshop-learn-to-pick-the-same-lamp-while-the-other-helper-learns-too compares the observed results before it advances',()=>{
  const id='workshop-learn-to-pick-the-same-lamp-while-the-other-helper-learns-too';
  const scenes=[
    [[["other:red","run"],"二体に入る点 1点ずつ"],[["other:blue","run"],"二体に入る点 0点ずつ"]],
    [[["trial:no","run"],"試し1 赤・青で0点、試し2 赤・青で0点"],[["trial:yes","run"],"試し1 赤・赤で1点、試し2 赤・赤で1点"]],
    [[["trial:no","run"],"試し3 赤・青で0点、試し4 赤・青で0点"],[["trial:once","run"],"試し3 青・青で1点、試し4 赤・青で0点"],[["trial:twice","run"],"試し3 青・青で1点、試し4 青・青で1点"]]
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
