import assert from 'node:assert/strict';
import test from 'node:test';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

test('workshop-confirm-a-voice-event-when-two-lantern-names-sound-alike compares the observed results before it advances',()=>{
  const id='workshop-confirm-a-voice-event-when-two-lantern-names-sound-alike';
  const scenes=[
    [[["start","partial","run"],"「青の…」まで聞こえた、選んだ灯り まだ選んでいない"],[["final","run"],"青の灯り、葵の灯り、選んだ灯り まだ選んでいない"],[["confirm:aoi","run"],"選んだ灯り 葵の灯り"]],
    [[["deny","run"],"声を聞く許しがない。一覧から選べる"],[["start","noise","run"],"名前を聞き取れなかった"],[["start","cancel","start","late","run"],"聞き取り中、選んだ灯り まだ選んでいない、聞き取りの記録 2番の結果を使わなかった"],[["list:aoi","run"],"一覧から葵の灯りを選んだ"]]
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
