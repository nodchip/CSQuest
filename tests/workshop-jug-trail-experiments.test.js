import assert from 'node:assert/strict';
import test from 'node:test';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

test('workshop-discover-the-jug-puzzle-by-generating-its-next-states compares the observed results before it advances',()=>{
  const id='workshop-discover-the-jug-puzzle-by-generating-its-next-states';
  const scenes=[
    [[["case:full","run"],"大から中へ注ぐと5杯移る、大から小へ注ぐと3杯移る"],[["case:middle","run"],"中から大へ注ぐと5杯移る"],[["case:goal","run"],"四杯ずつに分かれたか 分かれた"]],
    [[["1-0"],"水は移らなかった"],[["0-1"],"大・中・小は3・5・0杯"],[["1-2"],"大・中・小は3・2・3杯"],[["2-0"],"大・中・小は6・2・0杯"],[["1-2"],"大・中・小は6・0・2杯"],[["0-1"],"大・中・小は1・5・2杯"],[["1-2"],"大・中・小は1・4・3杯"],[["2-0"],"大・中・小は4・4・0杯"]],
    [[["repeat:repeat","run"],"三手先までに調べた組 25組"],[["repeat:once","run"],"三手先までに調べた組 8組"]],
    [[["plan:old","run"],"元の手順 次の一手で止まった"],[["plan:new","run"],"四杯ずつまでに注ぐ回数 9回"]]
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

test('workshop-choose-which-unmarked-trail-to-examine-next compares the observed results before it advances',()=>{
  const id='workshop-choose-which-unmarked-trail-to-examine-next';
  const scenes=[
    [[["mode:width","run"],"最初に着いた道 S → G、道の本数 1、かかった費用 9"],[["mode:depth","run"],"最初に着いた道 S → A → C → G、道の本数 3、かかった費用 6"],[["mode:cost","run"],"最初に着いた道 S → B → D → G、道の本数 3、かかった費用 3"]],
    [[["depth:2","method:width","run"],"調べた回数 7回、一度に机に置いた札の最多 4枚"],[["method:deepen","run"],"調べた回数 11回、一度に机に置いた札の最多 3枚"],[["depth:6","method:width","run"],"調べた回数 127回、一度に机に置いた札の最多 64枚"],[["method:deepen","run"],"調べた回数 247回、一度に机に置いた札の最多 7枚"]],
    [[["seen:all","run"],"場所を調べた回数 10回、出ていく道を確かめた回数 9回"],[["seen:once","run"],"場所を調べた回数 4回、出ていく道を確かめた回数 6回"]]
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
