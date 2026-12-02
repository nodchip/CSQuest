import test from 'node:test';
import assert from 'node:assert/strict';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

test("workshop-choose-how-to-generate-a-notice-and-check-what-it-claims computes records before advancing",()=>{
  const id="workshop-choose-how-to-generate-a-notice-and-check-what-it-claims";
  const scenes=[[[["prefix:start", "run"], "次の候補「開ける」 60%"], [["prefix:open", "run"], "次の候補「前に」 50%"], [["prefix:close", "run"], "次の候補「。」 50%"]], [[["mode:winner", "roll:70", "run"], "「開ける」の札の割合 100%"], [["mode:normal", "run"], "取り出した言葉 閉じる"], [["mode:favor", "run"], "「開ける」の札の割合 78.26%"], [["roll:99", "run"], "取り出した言葉 見張る"]], [[["gate:east", "check:draft", "run"], "掲示する案内 日暮れまで開く"], [["check:ledger", "run"], "掲示する案内 点検のため終日閉鎖"], [["gate:west", "run"], "いまは開く時刻が分からない"]]];
  for(const [stage,trials] of scenes.entries()){
    const actions=[];
    assert.equal(replayWorkshopExperiment(id,stage,actions).done,false);
    for(const [trial,result] of trials){
      actions.push(...trial);
      const view=replayWorkshopExperiment(id,stage,actions);
      assert.match(view.observations.at(-1),new RegExp(result));
    }
    assert.equal(replayWorkshopExperiment(id,stage,actions).done,true);
  }
});
test("workshop-choose-the-sensors-and-motion-for-two-real-robot-tasks computes records before advancing",()=>{
  const id="workshop-choose-the-sensors-and-motion-for-two-real-robot-tasks";
  const scenes=[[[["route:clear", "style:stop", "run"], "行き先に着くまで 6刻み"], [["route:stone", "run"], "行き先に着くまで 7刻み"], [["style:moving", "run"], "行き先に着くまで 4刻み"]], [[["parts:all", "run"], "手すり 腕でつかんだ"], [["parts:noImage", "run"], "移動の合図を出さなかった"], [["parts:noHand", "run"], "腕がなく、つかめなかった"]], [[["scene:far", "kind:echo", "run"], "三目盛り先"], [["scene:blink", "run"], "距離が分からない"], [["kind:flash", "run"], "右で光が変わった"], [["scene:grasp", "kind:touch", "run"], "指に当たった"]]];
  for(const [stage,trials] of scenes.entries()){
    const actions=[];
    assert.equal(replayWorkshopExperiment(id,stage,actions).done,false);
    for(const [trial,result] of trials){
      actions.push(...trial);
      const view=replayWorkshopExperiment(id,stage,actions);
      assert.match(view.observations.at(-1),new RegExp(result));
    }
    assert.equal(replayWorkshopExperiment(id,stage,actions).done,true);
  }
});
