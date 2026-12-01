import assert from 'node:assert/strict';
import test from 'node:test';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

test('workshop-plan-for-two-ferry-days-with-action-dependent-chances compares the observed results before it advances',()=>{
  const id='workshop-plan-for-two-ferry-days-with-action-dependent-chances';
  const scenes=[
    [[["state:ready","action:haul","run"],"今日の点 6点、翌日すぐ出せる見込み 25%"],[["action:repair","run"],"今日の点 4点、翌日すぐ出せる見込み 75%"],[["state:worn","run"],"今日の点 1点、翌日すぐ出せる見込み 75%"],[["action:haul","run"],"今日の点 0点、翌日すぐ出せる見込み 25%"]],
    [[["state:ready","run"],"荷を運ぶと 6点、舟を整備すると 4点、最後の日に多く点を取れる仕事 荷を運ぶ"],[["state:worn","run"],"荷を運ぶと 0点、舟を整備すると 1点、最後の日に多く点を取れる仕事 舟を整備する"]],
    [[["action:haul","run"],"翌日の平均点 2.25点、二日を合わせた平均点 8.25点"],[["action:repair","run"],"翌日の平均点 4.75点、二日を合わせた平均点 8.75点"]]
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

test('workshop-choose-a-helper-that-can-react-and-remember compares the observed results before it advances',()=>{
  const id='workshop-choose-a-helper-that-can-react-and-remember';
  const scenes=[
    [[["style:reflex","gate:closed","run"],"門を前にした動き 門の前で止まる、道順の札 持っていない"],[["style:paired","run"],"止まって道選びの係に知らせる"],[["style:notes","run"],"帳面に閉鎖を書き、裏道を選ぶ、道順の札 裏道"],[["gate:open","run"],"帳面を確かめて門を通る、道順の札 門"]],
    [[["report:none","run"],"帳面に残る橋の様子 通れる、通れない、人形の判断 どちらかまだ分からない"],[["report:open","run"],"帳面に残る橋の様子 通れる、人形の判断 通れると考える"],[["report:shut","run"],"帳面に残る橋の様子 通れない、人形の判断 通れないと考える"]],
    [[["priority:plan","placed:yes","run"],"人形の足取り 荷箱にぶつかる"],[["priority:stop","run"],"鐘1で待つ → 鐘2で待つ → 配達へ進む"],[["placed:no","run"],"人形の足取り 配達へ進む"]]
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

test('workshop-pay-for-a-forecast-only-when-it-can-change-the-right-decision compares the observed results before it advances',()=>{
  const id='workshop-pay-for-a-forecast-only-when-it-can-change-the-right-decision';
  const scenes=[
    [[["route:short","run"],"一回あたりの平均の手間 6点"],[["route:long","run"],"一回あたりの平均の手間 5点"]],
    [[["fee:1","response:adapt","run"],"聞いた後の道の手間 3点、手間代を足した平均 4点、聞かずに道を選ぶ場合と比べて 聞く方が少ない"],[["response:fixed","run"],"手間代を足した平均 6点、聞かずに道を選ぶ場合と比べて 聞かない方が少ない"],[["fee:3","response:adapt","run"],"聞いた後の道の手間 3点、手間代を足した平均 6点"]],
    [[["action:haul","tomorrow:fixed","run"],"明日の平均点 1.5点、二日分の平均点 7.5点"],[["tomorrow:adapt","run"],"明日の平均点 2.25点、二日分の平均点 8.25点"],[["action:repair","run"],"明日の平均点 4.75点、二日分の平均点 8.75点"],[["tomorrow:fixed","run"],"明日の平均点 4.5点、二日分の平均点 8.5点"]]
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
