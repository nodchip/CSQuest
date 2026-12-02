import assert from 'node:assert/strict';
import test from 'node:test';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

test('workshop-route-sensor-messages-and-network-results-to-the-right-lantern-actions compares the observed results before it advances',()=>{
  const id='workshop-route-sensor-messages-and-network-results-to-the-right-lantern-actions';
  const scenes=[
    [[["light30","run"],"今の灯り 点いている、受け取った光の値 30"],[["light50","run"],"今の灯り 点いている、受け取った光の値 50"],[["light70","run"],"今の灯り 消えている、受け取った光の値 70"],[["light50","run"],"今の灯り 消えている、受け取った光の値 50"],[["single","light49","run"],"今の灯り 点いている、受け取った光の値 49"],[["light51","run"],"今の灯り 消えている、受け取った光の値 51"]],
    [[["old","run"],"古い光の知らせを使わなかった、最後に使った光の番号 2"],[["current","run"],"新しい光の知らせを受け取った、最後に使った光の番号 3、灯り 消えている"],[["noReply","run"],"途中で途切れ、返事は届かなかった"],[["refusal","run"],"番所から「見つからない」と返事が来た"],[["wrongNote","run"],"返事は来たが橋の知らせが入っていない"],[["good","run"],"橋の掲示 橋が開きました"]]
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

test('workshop-ignore-a-stale-mobile-callback-and-test-current-failure-and-view-close compares the observed results before it advances',()=>{
  const id='workshop-ignore-a-stale-mobile-callback-and-test-current-failure-and-view-close';
  const scenes=[
    [[["all","east","west","reply-2-ok","reply-1-ok","run"],"札に出ている文 東 09:10"],[["current","east","west","reply-2-ok","reply-1-ok","run"],"札に出ている文 西 09:35、知らせの記録 前の依頼の返事を保留した"]],
    [[["reply-1-fail","run"],"西の時刻を確認中、知らせの記録 前の依頼の返事を保留した"],[["reply-2-fail","run"],"西の時刻を読めない。もう一度頼めます。"],[["west","close","reply-3-ok","run"],"案内を閉じた、知らせの記録 閉じた案内には返事を出さなかった"]],
    [[["reverse","run"],"通った順 2番 → 1番、札に出ている文 西 09:35"],[["fail","run"],"通った順 2番、札に出ている文 西の時刻を読めない"],[["closed","run"],"通った順 閉じる → 2番、札に出ている文 案内を閉じた"]]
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
