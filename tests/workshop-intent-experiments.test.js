import assert from 'node:assert/strict';
import test from 'node:test';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

test('workshop-choose-how-to-interpret-and-confirm-a-brain-interface-signal compares the observed results before it advances',()=>{
  const id='workshop-choose-how-to-interpret-and-confirm-a-brain-interface-signal';
  const scenes=[
    [[["wide","still","read","run"],"月の印 87"],[["flicker","read","run"],"星の印 49"],[["narrow","read","run"],"月の印 80"]],
    [[["clear","run"],"選んだ札 なし"],[["confirm","run"],"選んだ札 月の札"],[["dim","run"],"候補 どちらか決められない"],[["list","copy","run"],"帳面 星の札"]]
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

test('workshop-clarify-what-a-visitor-means-and-check-the-whole-dialogue-result compares the observed results before it advances',()=>{
  const id='workshop-clarify-what-a-visitor-means-and-check-the-whole-dialogue-result';
  const scenes=[
    [[["search","run"],"川のかたち、湖のしるし"],[["river","lend","run"],"貸出帳には書かない"],[["borrow","lake","tomorrow","lend","run"],"貸出帳 湖のしるし、明日の夕方"]],
    [[["read","read","read","read","read","run"],"両方が合った件数 3 / 5"],[["book","run"],"両方が合った件数 4 / 5"],[["purpose","run"],"両方が合った件数 5 / 5"]]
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
