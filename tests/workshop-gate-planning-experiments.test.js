import assert from 'node:assert/strict';
import test from 'node:test';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

test('workshop-track-what-a-door-action-changes-and-when-a-track-is-shared compares the observed results before it advances',()=>{
  const id='workshop-track-what-a-door-action-changes-and-when-a-track-is-shared';
  const scenes=[
    [[["order:push","run"],"最後の戸 閉じている、部屋の灯り ともったまま"],[["order:ready","run"],"最後の戸 開いている、部屋の灯り ともったまま"],[["order:unlock","run"],"鍵を持っていない"]],
    [[["event:off","run"],"鐘2 灯りはともっている、鐘3 灯りはともっている、鐘4 灯りは消えている"],[["event:keep","run"],"鐘4 灯りはともっている"]],
    [[["track:same","run"],"二台が使う道の共通部分 3から4の手前まで、二台が使う時刻 重ならない"],[["track:other","run"],"二台が使う道の共通部分 重ならない"]],
    [[["track:same","start:2","run"],"時刻の共通部分 2から3の手前まで、二台が同時に同じ道にいるか いる"],[["track:other","run"],"道の共通部分 重ならない、時刻の共通部分 2から3の手前まで、二台が同時に同じ道にいるか いない"],[["track:same","start:3","run"],"時刻の共通部分 重ならない、二台が同時に同じ道にいるか いない"]]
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

test('workshop-ask-for-a-reachable-gate-or-for-a-complete-consistent-plan compares the observed results before it advances',()=>{
  const id='workshop-ask-for-a-reachable-gate-or-for-a-complete-consistent-plan';
  const scenes=[
    [[["start:a","depth:direct","run"],"行ける札 b、d"],[["depth:deep","run"],"行ける札 b、d、c"],[["start:b","run"],"行ける札 c"]],
    [[["plan:east","run"],"二枚の決まりと合うか 合う"],[["plan:west","run"],"二枚の決まりと合うか 合う"],[["plan:both","run"],"どちらを選ぶ理由もなくなる"],[["plan:none","run"],"反対側を選ぶ決まりが働く"]],
    [[["closed:none","run"],"残った見回りの案 東門、西門、案の数 2通り"],[["closed:east","run"],"残った見回りの案 西門、案の数 1通り"],[["closed:west","run"],"残った見回りの案 東門、案の数 1通り"]]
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

test('workshop-choose-how-to-plan-the-same-delivery-before-moving compares the observed results before it advances',()=>{
  const id='workshop-choose-how-to-plan-the-same-delivery-before-moving';
  const scenes=[
    [[["gate:open","run"],"届ける順 灯りを届ける、手数 1"],[["gate:shut","run"],"届ける順 鍵を拾う → 門を開ける → 灯りを届ける、手数 3"]],
    [[["gate:east","key:west","run"],"この門は開かなかった"],[["key:east","run"],"門を開けて灯りを届けた"],[["gate:west","run"],"この門は開かなかった"],[["key:west","run"],"門を開けて灯りを届けた"]],
    [[["turns:2","run"],"この手数ではまだ届けられなかった"],[["turns:3","run"],"鍵を拾う → 門を開ける → 灯りを届ける"]]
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
