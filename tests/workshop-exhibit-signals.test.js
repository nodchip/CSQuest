import assert from 'node:assert/strict';
import test from 'node:test';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

test('workshop-choose-which-kind-of-touch-feedback-fits-a-workshop-demo compares the observed results before it advances',()=>{
  const id='workshop-choose-which-kind-of-touch-feedback-fits-a-workshop-demo';
  const scenes=[
    [[["touch","grip","run"],"その感触は返らない"],[["glove","run"],"人差し指の先だけ"],[["force","brace","run"],"ひじを曲げると押し返された"],[["select","grip","run"],"持ち手が一度震えた"]],
    [[["choose","run"],"震えていない"],[["confirm","run"],"持ち手が震えた"],[["disconnect","choose","confirm","run"],"手元の合図を出さずに確定した"],[["connect","stop","choose","confirm","run"],"小槌に決まりました"]]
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

test('workshop-combine-a-point-and-a-spoken-request-only-when-they-belong-together compares the observed results before it advances',()=>{
  const id='workshop-combine-a-point-and-a-spoken-request-only-when-they-belong-together';
  const scenes=[
    [[["bridge","wait650","ask","run"],"近い時刻に指した場所がない"],[["slope","wait150","ask","run"],"北へ上る道を案内した"]],
    [[["bridge","ask","run"],"どちらの道か尋ねた"],[["choose","run"],"南へ曲がる道を案内した"],[["list","run"],"北へ上る道を案内した"]]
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

test('workshop-keep-gaze-control-and-augmented-reality-labels-clear-when-tracking-changes compares the observed results before it advances',()=>{
  const id='workshop-keep-gaze-control-and-augmented-reality-labels-clear-when-tracking-changes';
  const scenes=[
    [[["look","run"],"開いた札 なし"],[["confirm","run"],"開いた札 すみれの札"],[["lost","run"],"目を見失ったので印を外した"],[["list","run"],"開いた札 かしの札"]],
    [[["align","run"],"白い戸に目印"],[["glare","run"],"白い戸の下"],[["lost","run"],"戸の上の目印 なし"],[["list","run"],"一覧で確かめた戸 白い戸"]]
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
