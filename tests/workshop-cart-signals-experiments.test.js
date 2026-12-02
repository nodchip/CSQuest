import assert from 'node:assert/strict';
import test from 'node:test';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

test('workshop-connect-robot-nodes-with-topics-services-and-a-cancellable-movement-action compares the observed results before it advances',()=>{
  const id='workshop-connect-robot-nodes-with-topics-services-and-a-cancellable-movement-action';
  const scenes=[
    [[["report","report","run"],"荷車を見守る係が受け取った札 2枚"],[["old","run"],"遅れて届いた古い札を使わなかった"],[["ask","reply","run"],"道の図 頼んだ係に届いた"]],
    [[["request","accept","move","run"],"進み具合 1 / 3"],[["cancel","run"],"取り消しの返事を待つ"],[["stop","run"],"取り消して止まった"],[["request","accept","old","run"],"前の仕事の知らせなので"],[["move","move","move","run"],"2番の荷を届けた"]]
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

test('workshop-make-a-model-cart-stop-and-communicate-its-state-when-people-share-the-path compares the observed results before it advances',()=>{
  const id='workshop-make-a-model-cart-stop-and-communicate-its-state-when-people-share-the-path';
  const scenes=[
    [[["verify","move","run"],"荷車の位置 1"],[["person","move","run"],"人が横切っているので待つ"],[["blind","move","run"],"道の様子が分からないので待つ"],[["hand","run"],"係が手元の札で止めた"]],
    [[["run"],"立て札 人が横切っているので待つ"],[["clear","move","run"],"道は見えるが、係が確かめるまで待つ"],[["verify","move","run"],"荷車の位置 1"]]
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
