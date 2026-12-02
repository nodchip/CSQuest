import assert from 'node:assert/strict';
import test from 'node:test';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

test('workshop-choose-safe-guard-conditions-and-test-timing-in-a-model-drawbridge compares the observed results before it advances',()=>{
  const id='workshop-choose-safe-guard-conditions-and-test-timing-in-a-model-drawbridge';
  const scenes=[
    [[["order:checked","gate:closed","reading:fresh","run"],"橋を上げる"],[["gate:open","run"],"通り道を閉じるまで待つ"],[["gate:closed","reading:old","run"],"片側の札が古いので待つ"],[["reading:missing","run"],"片側から札が来ない"],[["reading:disagree","run"],"二つの札が食い違う"],[["order:unchecked","reading:fresh","run"],"係の合図を確かめるまで待つ"]],
    [[["work:quiet","halt:plain","run"],"停止するまで 165ミリ秒"],[["halt:edge","run"],"停止するまで 200ミリ秒"],[["work:busy","halt:plain","run"],"停止するまで 205ミリ秒"],[["work:quiet","halt:slow","run"],"停止したが約束の時刻を過ぎた"]]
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

test('workshop-predict-how-a-warning-policy-changes-the-data-seen-next-day compares the observed results before it advances',()=>{
  const id='workshop-predict-how-a-warning-policy-changes-the-data-seen-next-day';
  const scenes=[
    [[["notice:none","run"],"100人、足を取られた報告 20件、20％"],[["notice:river","run"],"川沿いの道 50人、足を取られた報告 10件、20％"]],
    [[["roads:equal","policy:count","run"],"翌日に注意札を出す道 石畳の道"],[["policy:rate","run"],"どちらにも出さない"],[["roads:different","policy:count","run"],"翌日に注意札を出す道 石畳の道"],[["policy:rate","run"],"翌日に注意札を出す道 川沿いの道"],[["policy:independent","run"],"翌日に注意札を出す道 川沿いの道"]]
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
