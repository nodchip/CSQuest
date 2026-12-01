import assert from 'node:assert/strict';
import test from 'node:test';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

test('workshop-make-one-workshop-exhibit-operable-from-seated-or-standing-positions compares the observed results before it advances',()=>{
  const id='workshop-make-one-workshop-exhibit-operable-from-seated-or-standing-positions';
  const scenes=[
    [[["visitor:seated","controls:grip","run"],"橋を選ぶ できない"],[["controls:buttons","run"],"選んだ橋を動かす できた"],[["visitor:switch","controls:lowGrip","run"],"橋を選ぶ できた、選んだ橋を動かす できない"],[["controls:switch","run"],"選んだ橋を動かす できた"],[["visitor:standing","controls:grip","run"],"選んだ橋を動かす できた"]],
    [[["visitor:seated","controls:buttons","stop:separate","run"],"止める所に手が届かない"],[["stop:same","run"],"試した後の橋 45度"],[["visitor:switch","controls:switch","run"],"記録 自分で最後までできた"]]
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

test('workshop-make-the-exhibits-light-and-sound-cues-available-in-other-forms compares the observed results before it advances',()=>{
  const id='workshop-make-the-exhibits-light-and-sound-cues-available-in-other-forms';
  const scenes=[
    [[["visitor:quiet","sign:original","run"],"右の案内が始まります 届かない"],[["sign:late","run"],"右の案内が始まります 案内のあとに届く"],[["sign:timely","run"],"右の案内が始まります 間に合う"],[["visitor:reader","sign:original","run"],"次へ進めます 届かない"],[["sign:timely","run"],"右の台で橋を選んでください 間に合う"]],
    [[["visitor:reader","sign:timely","focus:reset","run"],"入口へ戻される"],[["focus:keep","run"],"右の台で橋を選べる"],[["visitor:quiet","sign:late","run"],"必要な知らせを待つ"],[["sign:timely","run"],"右の台で橋を選べる"]]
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

test('workshop-share-a-room-plan-without-exposing-private-scans-or-location-tags compares the observed results before it advances',()=>{
  const id='workshop-share-a-room-plan-without-exposing-private-scans-or-location-tags';
  const scenes=[
    [[["drawing:full","attachment:full","run"],"絵に写った人 2人、絵に写った私物 1点"],[["drawing:plan","run"],"添え物の中身 測ったときの絵、撮った場所と時刻"],[["attachment:clean","run"],"添え物の中身 なし"]],
    [[["tag:old","permit:unknown","run"],"今の案内と一致 しない"],[["tag:new","run"],"今の案内と一致 する、扉を開けてよいか 入場札が未確認なので開けない"],[["permit:checked","run"],"入場札を確かめたので開ける"]]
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
