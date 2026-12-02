import assert from 'node:assert/strict';
import test from 'node:test';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

test('workshop-agree-on-a-shared-model-when-two-visitors-act-at-once compares the observed results before it advances',()=>{
  const id='workshop-agree-on-a-shared-model-when-two-visitors-act-at-once';
  const scenes=[
    [[["order:turn","rule:all","run"],"模型の場所 右 1、奥 0"],[["order:move","run"],"模型の場所 右 0、奥 1"],[["order:turn","rule:check","run"],"模型の場所 右 0、奥 0、模型の向き 右、受付の記録 動かす前に"]],
    [[["events:late","rule:all","run"],"最後に見た記録 第5"],[["rule:check","run"],"古い知らせを保留、最後に見た記録 第6"],[["events:duplicate","run"],"同じ印は二度使わない、最後に見た記録 第7"],[["events:missing","run"],"途中の記録がなく適用を保留、最後に見た記録 第5"],[["events:recover","run"],"最後に見た記録 第8、模型の場所 右 2、奥 0"]]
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

test('workshop-select-and-move-a-bridge-support-in-a-virtual-exhibit compares the observed results before it advances',()=>{
  const id='workshop-select-and-move-a-bridge-support-in-a-virtual-exhibit';
  const scenes=[
    [[["hold","back","run"],"右 0、上 0、奥 0.5、向き 0度"],[["reset","hold","up","run"],"右 0、上 0.5、奥 0"],[["reset","hold","right","run"],"右 0.5、上 0、奥 0"],[["reset","hold","back","turn","run"],"奥 0.5、向き 45度"]],
    [[["tool:hand","run"],"つかんだ部品 届かなかった"],[["tool:ray","run"],"手前の支え、部品まで 2歩"],[["tool:list","run"],"奥の梁、部品まで 4歩"]],
    [[["back","run"],"奥 0、向き 0度、手の状態 手を放している、直前の動き 支えをつかんでいないため動かなかった"],[["hold","back","release","turn","run"],"奥 0.5、向き 0度、手の状態 手を放している、直前の動き 支えをつかんでいないため動かなかった"],[["hold","turn","reset","run"],"奥 0、向き 0度、手の状態 手を放している、直前の動き 支えが元に戻った"]]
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

test('workshop-check-whether-each-visitor-can-complete-the-same-exhibit-task compares the observed results before it advances',()=>{
  const id='workshop-check-whether-each-visitor-can-complete-the-same-exhibit-task';
  const scenes=[
    [[["guest:seat","board:old","run"],"奥の展示品を選ぶ 今の方法ではできない"],[["board:list","run"],"奥の展示品を選ぶ できた"],[["guest:read","board:old","run"],"案内を読む 今の方法ではできない"],[["board:words","run"],"案内を読む できた"],[["guest:small","board:old","run"],"説明を開く 今の方法ではできない"],[["board:buttons","run"],"説明を開く できた"]],
    [[["guest:seat","run"],"展示から出る できた、試した作業 ４件"],[["guest:read","run"],"展示から出る できた、試した作業 ４件"],[["guest:small","run"],"展示から出る できた、試した作業 ４件"]]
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
