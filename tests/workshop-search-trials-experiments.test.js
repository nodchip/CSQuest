import assert from 'node:assert/strict';
import test from 'node:test';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

test('workshop-time-the-same-archive-queries-at-two-scales records computed observations before advancing',()=>{
  const scenes=[[[["size:4096","target:first","run"],"左から順に調べる 1回"],[["target:absent","run"],"範囲を半分ずつ絞る 13回"],[["size:65536","run"],"左から順に調べる 65536回"]],[[["size:4096","run"],"1.494 ms"],[["size:65536","run"],"12.158 ms"]],[[["queries:same","prepare:omit","run"],"そろえていないもの なし"],[["queries:different","run"],"そろえていないもの 探す本"],[["queries:same","prepare:include","run"],"範囲を半分ずつ絞る 4109回"]]];
  for(const [stage,trials] of scenes.entries()){
    const actions=[];
    assert.equal(replayWorkshopExperiment('workshop-time-the-same-archive-queries-at-two-scales',stage,actions).done,false);
    for(const [steps,expected] of trials){
      actions.push(...steps);
      assert.ok(replayWorkshopExperiment('workshop-time-the-same-archive-queries-at-two-scales',stage,actions).observations.at(-1).includes(expected),expected);
    }
    assert.equal(replayWorkshopExperiment('workshop-time-the-same-archive-queries-at-two-scales',stage,actions).done,true);
  }
});

test('workshop-estimate-uncertainty-with-a-paired-confidence-interval-for-a-benchmark records computed observations before advancing',()=>{
  const scenes=[[[["rounds:usual","align:paired","run"],"差の平均 8.01ミリ秒"],[["align:shuffle","run"],"組を入れ替えたため"],[["rounds:noisy","align:paired","run"],"差の平均 8.76ミリ秒"]],[[["order:fixed","finish:eight","run"],"帳面に残った組 8組"],[["order:alternate","run"],"観測した平均差 8.76ミリ秒"],[["finish:favorable","run"],"帳面に残った組 3組"]]];
  for(const [stage,trials] of scenes.entries()){
    const actions=[];
    assert.equal(replayWorkshopExperiment('workshop-estimate-uncertainty-with-a-paired-confidence-interval-for-a-benchmark',stage,actions).done,false);
    for(const [steps,expected] of trials){
      actions.push(...steps);
      assert.ok(replayWorkshopExperiment('workshop-estimate-uncertainty-with-a-paired-confidence-interval-for-a-benchmark',stage,actions).observations.at(-1).includes(expected),expected);
    }
    assert.equal(replayWorkshopExperiment('workshop-estimate-uncertainty-with-a-paired-confidence-interval-for-a-benchmark',stage,actions).done,true);
  }
});
