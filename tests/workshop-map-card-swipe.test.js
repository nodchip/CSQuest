import assert from 'node:assert/strict';
import test from 'node:test';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

test('workshop-turn-a-map-card-with-a-touch-gesture-without-blocking-page-scroll compares the observed results before it advances',()=>{
  const id='workshop-turn-a-map-card-with-a-touch-gesture-without-blocking-page-scroll';
  const scenes=[
    [[["swipeLeft"],"左へ動かして次の札を開いた。森の道"],[["vertical"],"縦へ動かした。札はそのまま。森の道"]],
    [[["cancel"],"取り消した。札はそのまま。森の道"],[["previous"],"前の札を開いた。海の道"],[["next"],"次の札を開いた。森の道"]]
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
