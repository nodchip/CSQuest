import assert from 'node:assert/strict';
import test from 'node:test';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

test('workshop-combine-the-bell-and-dew-using-the-fog-as-a-common-cause compares the observed results before it advances',()=>{
  const id='workshop-combine-the-bell-and-dew-using-the-fog-as-a-common-cause';
  const scenes=[
    [[["bell:yes","dew:yes","run"],"霧の朝 12%、全体のうち、条件に合う霧のない朝 2%"],[["bell:no","dew:no","run"],"霧の朝 1%、全体のうち、条件に合う霧のない朝 54%"]],
    [[["sky:all","run"],"二つの割合を掛けた値 8.4%、鐘と露がそろう割合 14%"],[["sky:fog","run"],"二つの割合を掛けた値 60%、鐘と露がそろう割合 60%"],[["sky:clear","run"],"二つの割合を掛けた値 2.5%、鐘と露がそろう割合 2.5%"]],
    [[["dew:any","run"],"絞った朝のうち霧だった割合 66.67%"],[["dew:yes","run"],"絞った朝のうち霧だった割合 85.71%"],[["dew:no","run"],"絞った朝のうち霧だった割合 40%"]]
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

test('workshop-draw-one-lantern-color-at-a-time-from-its-neighbors compares the observed results before it advances',()=>{
  const id='workshop-draw-one-lantern-color-at-a-time-from-its-neighbors';
  const scenes=[
    [[["same:1","run"],"袋に入った札 4枚、白・白 25%"],[["same:3","run"],"袋に入った札 8枚、白・白 37.5%、白・青 12.5%"]],
    [[["order:left","run"],"右のくじ 隣は青、青は75%、引いた数90% → 青・白"],[["order:right","run"],"左のくじ 隣は青、青は75%、引いた数90% → 白・青"]],
    [[["hold:free","start:white","count:8","run"],"左が青だった回数 5 / 8"],[["start:blue","run"],"左が青だった回数 6 / 8"],[["count:64","run"],"左が青だった回数 31 / 64"],[["hold:white","run"],"左が青だった回数 14 / 64、左が青だった割合 21.88%、組を全部数えたときの目安 25%"]]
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

test('workshop-count-shared-coin-outcomes-only-once compares the observed results before it advances',()=>{
  const id='workshop-count-shared-coin-outcomes-only-once';
  const scenes=[
    [[["heads:0","run"],"集めた木札 裏・裏、全体に占める割合 25%"],[["heads:1","run"],"集めた木札 裏・表／表・裏、全体に占める割合 50%"],[["heads:2","run"],"集めた木札 表・表、全体に占める割合 25%"]],
    [[["set:any","run"],"重なった木札 表・表、束に残る木札 裏・表／表・裏／表・表、束に入る割合 75%"],[["set:both","run"],"束に残る木札 表・表、束に入る割合 25%"]],
    [[["partner:right","run"],"割合を掛けた値 25%、同時にそろう割合 25%"],[["partner:reverse","run"],"割合を掛けた値 25%、同時にそろう割合 0%"]]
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
