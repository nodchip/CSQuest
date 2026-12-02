import assert from 'node:assert/strict';
import test from 'node:test';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

test('workshop-design-a-real-time-lantern-response-from-an-end-to-end-latency-budget compares the observed results before it advances',()=>{
  const id='workshop-design-a-real-time-lantern-response-from-an-end-to-end-latency-budget';
  const scenes=[
    [[["output:1","queue:0","run"],"色が変わるまで 6ミリ秒"],[["output:3","run"],"約束の時刻までに出た"],[["output:4","run"],"色が変わるまで 9ミリ秒"],[["output:3","queue:2","run"],"色が変わるまで 10ミリ秒"]],
    [[["use:stop","load:quiet","run"],"すべて時刻までに出た"],[["load:busy","run"],"2枚が時刻を過ぎた"],[["use:heat","load:quiet","run"],"どれもいまの温度を表示した"],[["load:busy","run"],"2枚に「少し前の温度」と表示した"]]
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

test('workshop-reduce-lantern-power-with-sleep-and-coordinate-loosely-timed-readings compares the observed results before it advances',()=>{
  const id='workshop-reduce-lantern-power-with-sleep-and-coordinate-loosely-timed-readings';
  const scenes=[
    [[["awake:100","wake:fast","run"],"平均して使う力 40目盛り"],[["awake:25","run"],"平均して使う力 10.75目盛り"],[["awake:5","run"],"平均して使う力 2.95目盛り"],[["wake:slow","run"],"起きるのを待つ間に遅れた"]],
    [[["read:early","urgent:batch","run"],"前の回の温度と混ざった"],[["read:ready","run"],"急ぐ合図への返事 6拍。時刻を過ぎた"],[["urgent:separate","run"],"急ぐ合図への返事 3拍。間に合った"]]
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
