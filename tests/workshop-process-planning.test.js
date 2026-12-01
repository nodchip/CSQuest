import assert from 'node:assert/strict';
import test from 'node:test';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

test('workshop-describe-the-key-door-and-lamp-so-a-planner-can-order-them compares the observed results before it advances',()=>{
  const id='workshop-describe-the-key-door-and-lamp-so-a-planner-can-order-them';
  const scenes=[
    [[["gate:shut","run"],"門が閉じている、届け先の帳面に残したいこと 灯りは書庫にある"],[["gate:open","run"],"門が開いている、届け先の帳面に残したいこと 灯りは書庫にある"]],
    [[["first:open","second:take","third:carry","run"],"門を開けるところで止まった。足りない記録は「鍵を持っている」"],[["first:take","second:open","run"],"鍵を拾った → 門が開いた → 灯りが書庫に着いた、最後の帳面 鍵を持っている、門が開いている、書庫にいる、灯りは書庫にある"]],
    [[["gate:shut","run"],"鍵を拾う → 門を開ける → 灯りを書庫へ運ぶ、手数 3手"],[["gate:open","run"],"見つかった作業順 灯りを書庫へ運ぶ、手数 1手"]]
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

test('workshop-protect-the-cleared-path-without-ordering-every-job compares the observed results before it advances',()=>{
  const id='workshop-protect-the-cleared-path-without-ordering-every-job';
  const scenes=[
    [[["first:hang","run"],"灯りを飾るところで止まった。灯りがまだない、道が通れない"],[["first:fetch","run"],"最後の様子 灯りがともった"],[["first:clear","run"],"道を片づける → 灯りを取ってくる"]],
    [[["when:before","run"],"最後の様子 灯りがともった"],[["when:middle","run"],"灯りを飾るところで止まった。道が通れない"],[["when:after","run"],"最後の様子 灯りがともった"]],
    [[["rule:fixed","run"],"条件を守れる並び 1通り"],[["rule:free","run"],"条件を守れる並び 2通り"]]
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

test('workshop-build-the-planning-layers-before-lighting-both-lamps compares the observed results before it advances',()=>{
  const id='workshop-build-the-planning-layers-before-lighting-both-lamps';
  const scenes=[
    [[["depth:1","run"],"右の灯りをともす、前の段から残せる札 石に力がある"],[["depth:2","run"],"右の灯りをともす、石に力を戻す、前の段から残せる札"]],
    [[["depth:1","run"],"左がともっている、右がともっている、二枚を同じ段に置けるか 置けない"],[["depth:3","run"],"二枚を同じ段に置けるか 置ける"]],
    [[["depth:2","run"],"二つの灯りをともす順 この回数では順が見つからない"],[["depth:3","run"],"右の灯りをともす → 石に力を戻す → 左の灯りをともす"]]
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
