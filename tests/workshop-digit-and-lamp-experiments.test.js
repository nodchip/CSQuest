import assert from 'node:assert/strict';
import test from 'node:test';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import {assessDigitCards,digitCardLabels} from '../src/workshop-digit-model.js';

test('browser inference agrees with the reference confusion matrices',()=>{
  const confusion=state=>assessDigitCards(state).map(group=>
    digitCardLabels.map(label=>group.filter(prediction=>prediction===label).length));
  assert.deepEqual(confusion('before'),[[0,0,30],[0,25,5],[2,4,24]]);
  assert.deepEqual(confusion('after'),[[30,0,0],[1,29,0],[0,0,30]]);
});

test('workshop-follow-the-image-operations-of-a-trained-digit-recognition-model compares the observed results before it advances',()=>{
  const id='workshop-follow-the-image-operations-of-a-trained-digit-recognition-model';
  const scenes=[
    [[["digit:3","part:input","run"],"すべての見本の値の数 64"],[["part:filtered","window:0","run"],"この見本に残った跡 0"],[["window:1","run"],"この見本に残った跡 9"],[["part:pooled","run"],"すべての見本の値の数 72"],[["digit:8","run"],"道具が読んだ数字 8"]],
    [[["practice:before","digit:3","run"],"三種類で読めた札 49 / 90枚"],[["practice:after","run"],"三種類で読めた札 89 / 90枚"],[["digit:5","run"],"この数字で読めた札 29 / 30枚"],[["digit:8","run"],"この数字で読めた札 30 / 30枚"]]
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

test('workshop-read-light-with-a-voltage-divider-and-control-the-lantern-brightness compares the observed results before it advances',()=>{
  const id='workshop-read-light-with-a-voltage-divider-and-control-the-lantern-brightness';
  const scenes=[
    [[["light:dark","side:upper","run"],"二つの部品の間で測った値 0.825"],[["light:sun","run"],"二つの部品の間で測った値 2.2"],[["side:lower","run"],"二つの部品の間で測った値 1.1"],[["light:dark","run"],"二つの部品の間で測った値 2.475"]],
    [[["sample:steady","interval:1","smooth:off","run"],"最大の幅 27ポイント"],[["sample:moving","run"],"最大の幅 83ポイント"],[["interval:2","run"],"順に読み取った目盛り 256、284、330、682"],[["interval:1","smooth:on","run"],"最大の幅 41ポイント"]]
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

test('workshop-read-a-turning-dial-and-map-its-voltage-to-a-lamp-setting compares the observed results before it advances',()=>{
  const id='workshop-read-a-turning-dial-and-map-its-voltage-to-a-lamp-setting';
  const scenes=[
    [[["stop:low","run"],"道具が読み取った目盛り 256"],[["stop:center","run"],"道具が読み取った目盛り 512"],[["stop:high","run"],"道具が読み取った目盛り 767"]],
    [[["stop:low","method:whole","smooth:off","run"],"灯りの強さ 25%"],[["stop:high","run"],"灯りの強さ 75%"],[["stop:low","method:adjusted","run"],"灯りの強さ 0%"],[["stop:high","run"],"灯りの強さ 100%"],[["stop:loose","run"],"範囲の外に出た値 あった"],[["stop:shaky","run"],"灯りの強さ 49%、50%、50%、51%"],[["smooth:on","run"],"灯りの強さ 49%、50%、50%、50%"]]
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
