import assert from 'node:assert/strict';
import test from 'node:test';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

test('workshop-move-a-game-piece-to-the-flag-with-buttons-or-arrow-keys compares the observed results before it advances',()=>{
  const id='workshop-move-a-game-piece-to-the-flag-with-buttons-or-arrow-keys';
  const scenes=[
    [[["right","run"],"2列目、1行目"],[["right","down","run"],"3列目、2行目。旗に着いた"]],
    [[["right","right","run"],"4列目、1行目。盤の端なので"],[["held","run"],"4列目、1行目。押し続けの合図では"]]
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
