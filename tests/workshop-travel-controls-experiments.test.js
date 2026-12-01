import assert from 'node:assert/strict';
import test from 'node:test';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

test('workshop-compare-reach-and-target-size-at-a-trail-control compares the observed results before it advances',()=>{
  const id='workshop-compare-reach-and-target-size-at-a-trail-control';
  const scenes=[
    [[["placement:narrow","run"],"札の押しにくさの目安 2.58"],[["placement:near","run"],"札の押しにくさの目安 1.58"],[["placement:far","run"],"札の押しにくさの目安 2.32"]],
    [[["height:high","gap:tight","run"],"手が届いたか 届かない"],[["height:low","run"],"狙った札 2回、隣を押した回数 3回"],[["gap:spaced","run"],"隣を押した回数 0回"]]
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

test('workshop-design-for-resumption-and-review-a-default-choice compares the observed results before it advances',()=>{
  const id='workshop-design-for-resumption-and-review-a-default-choice';
  const scenes=[
    [[["interruption:after","cue:none","run"],"見つけた次の札 分からない"],[["cue:color","run"],"見つけた次の札 分からない"],[["cue:labels","run"],"見つけた次の札 橋の札"],[["interruption:during","run"],"実際に終えた札 出発の札、旅人が戻ったとき見つけた次の札 渡し場の札"]],
    [[["preset:yes","run"],"最後に受け取る人数 15 / 20人"],[["preset:no","run"],"最後に受け取る人数 7 / 20人"]]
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

test('workshop-redesign-a-map-for-two-different-travel-conditions compares the observed results before it advances',()=>{
  const id='workshop-redesign-a-map-for-two-different-travel-conditions';
  const scenes=[
    [[["style:color","spacing:tight","run"],"道を取り違えた、五回のうち隣の札を押した回数 3回"],[["style:marked","run"],"見分けられた、五回のうち隣の札を押した回数 3回"],[["spacing:wide","run"],"見分けられた、五回のうち隣の札を押した回数 0回"]],
    [[["view:glare","hand:gloves","run"],"狙った札を押せた回数 5回"],[["view:inside","run"],"狙った札を押せた回数 5回"],[["hand:bare","run"],"隣の札を押した回数 0回"]]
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
