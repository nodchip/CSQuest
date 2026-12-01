import assert from 'node:assert/strict';
import test from 'node:test';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

test('workshop-set-a-festival-time-and-format-it-for-each-reader compares the observed results before it advances',()=>{
  const id='workshop-set-a-festival-time-and-format-it-for-each-reader';
  const scenes=[
    [[["zone:tokyo","language:ja","run"],"その町の日付 4月4日、その町の時計 08:30"],[["zone:la","run"],"その町の日付 4月3日、その町の時計 16:30"],[["language:gb","run"],"札に印刷された時刻 03/04/2024"],[["language:us","run"],"札に印刷された時刻 04/03/2024"]],
    [[["label:short","order:dayFirst","run"],"受け取った人が読んだ日 4月3日、祭りの開始日と一致 する"],[["order:monthFirst","run"],"受け取った人が読んだ日 3月4日、祭りの開始日と一致 しない"],[["label:named","run"],"受け取った人が読んだ日 4月3日、祭りの開始日と一致 する"]]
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

test('workshop-check-what-a-route-symbol-means-to-each-traveler compares the observed results before it advances',()=>{
  const id='workshop-check-what-a-route-symbol-means-to-each-traveler';
  const scenes=[
    [[["person:carpenter","run"],"最初に思った意味 荷物を置く所だと思った"],[["person:riverside","run"],"ここから引き返せという印だと思った"],[["person:keeper","run"],"昔からここでは閉鎖の印に使う"]],
    [[["person:carpenter","sign:alone","run"],"旅人が選んだ行動 荷物を置きに行く"],[["person:riverside","run"],"来た道を引き返す"],[["person:carpenter","sign:explained","run"],"案内が知らせたい行動 選べた"],[["person:riverside","run"],"旅人が選んだ行動 東の道へ回る"]]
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

test('workshop-review-a-small-sample-and-design-route-information-for-more-people compares the observed results before it advances',()=>{
  const id='workshop-review-a-small-sample-and-design-route-information-for-more-people';
  const scenes=[
    [[["recruit:early","run"],"通れる道を選べた人 5人、夜に試した人 0人"],[["recruit:many","run"],"通れる道を選べた人 10人、夜に試した人 0人"],[["recruit:broader","run"],"夜に試した人 2人、階段を使わない入口で試した人 2人"]],
    [[["design:color","run"],"同じ迂回先を選べた人 5 / 8人"],[["design:separate","run"],"同じ迂回先を選べた人 6 / 8人"],[["design:accessible","run"],"同じ迂回先を選べた人 8 / 8人"]]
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
