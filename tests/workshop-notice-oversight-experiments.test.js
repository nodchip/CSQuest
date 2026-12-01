import assert from 'node:assert/strict';
import test from 'node:test';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

test('workshop-audit-a-route-ranking-model-with-two-groups-of-travelers compares the observed results before it advances',()=>{
  const id='workshop-audit-a-route-ranking-model-with-two-groups-of-travelers';
  const scenes=[
    [[["group:all","run"],"食い違った割合 16％"],[["group:day","run"],"食い違った割合 10％"],[["group:hill","run"],"食い違った割合 30％"]],
    [[["contact:square","check:day","run"],"水晶の案内 坂道が使えると案内した"],[["contact:both","run"],"水晶の案内 坂道は通れない"],[["check:night","run"],"作り手が閉鎖に気づくまで その夜の引き継ぎまで"]],
    [[["sign:old","register:person","run"],"旅人を一人ずつ追える記録 残る"],[["sign:current","run"],"門番の札で迂回路を確かめられる"],[["register:route","run"],"旅人を一人ずつ追える記録 残らない"]]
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

test('workshop-assign-owners-and-protect-a-delivery-record-through-retirement compares the observed results before it advances',()=>{
  const id='workshop-assign-owners-and-protect-a-delivery-record-through-retirement';
  const scenes=[
    [[["phase:start","owner:runner","run"],"配達に要らない家の人の名前も集める"],[["owner:steward","run"],"要らない欄を作る前に外せた"],[["phase:work","owner:keeper","run"],"古い受取人の控えを渡す前に直せた"],[["phase:end","owner:runner","run"],"持ち出した控えを引き取れた"]],
    [[["scope:original","receipt:none","run"],"配達先が載った控え 1部が残った"],[["scope:both","receipt:copies","run"],"配達先が載った控え 1部が残った"],[["receipt:mark","run"],"配達先が載った控え 0部が残った"]]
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

test('workshop-look-past-faster-replies-when-designing-night-alerts compares the observed results before it advances',()=>{
  const id='workshop-look-past-faster-replies-when-designing-night-alerts';
  const scenes=[
    [[["bell:all","run"],"鐘で起きる回数 4回"],[["orders:morning","run"],"鐘で起きる回数 1回"],[["orders:bell","bell:quiet","run"],"増水の知らせ 朝まで届かない"],[["bell:urgent","run"],"注文への合計の待ち時間 19時間"]],
    [[["listener:awake","reserve:none","run"],"本人は聞いたが、返事は残らない"],[["listener:away","run"],"増水を知った時刻 朝になってから"],[["reserve:watch","run"],"夜番が返事を確かめた"],[["listener:deaf","reserve:none","run"],"夜の間は確かめられない"],[["reserve:watch","run"],"夜番が返事を確かめた"]]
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
