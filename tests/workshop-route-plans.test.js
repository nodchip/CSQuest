import assert from 'node:assert/strict';
import test from 'node:test';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

test('workshop-turn-a-delivery-job-into-smaller-conditional-tasks compares the observed results before it advances',()=>{
  const id='workshop-turn-a-delivery-job-into-smaller-conditional-tasks';
  const scenes=[
    [[["stock:yes","run"],"できる作業の順 棚から品を出す、最後に残った仕事 なし"],[["stock:no","run"],"できる作業の順 板を一枚使って品を作る"]],
    [[["stock:yes","bridge:yes","run"],"棚から品を出す → 橋を通る札を付ける"],[["stock:no","run"],"板を一枚使って品を作る → 橋を通る札を付ける"],[["bridge:no","run"],"板を一枚使って品を作る → 山道を通る札を付ける"]],
    [[["ferry:no","wood:2","run"],"最後に残った仕事 使う道を選ぶで止まった"],[["ferry:yes","wood:1","run"],"最後に残った仕事 荷を積む支度で止まった"],[["wood:2","run"],"板を一枚使って荷を固定する → 荷を積む → 品を届ける、最後に残った仕事 なし"]]
  ];
  for(const [stage,scene] of scenes.entries()){
    const actions=[];
    assert.equal(replayWorkshopExperiment(id,stage,actions).done,false);
    for(const [trial,expected] of scene){
      actions.push(...trial);
      assert.ok(replayWorkshopExperiment(id,stage,actions).observations.at(-1).includes(expected),expected);
    }
    const finished=replayWorkshopExperiment(id,stage,actions);
    assert.equal(finished.done,true);
    assert.deepEqual(finished.pending,[]);
  }
});

test('workshop-let-one-cart-wait-off-the-bridge-while-the-other-crosses compares the observed results before it advances',()=>{
  const id='workshop-let-one-cart-wait-off-the-bridge-while-the-other-crosses';
  const scenes=[
    [[["after:C","run"],"合図の結果 二台が橋の中央に重なる、荷車1 西岸、荷車2 東岸"],[["after:E","run"],"合図の結果 二台とも安全、荷車1 橋の中央、荷車2 東岸"]],
    [[["after:W","run"],"同じ道を逆向きに使ってすれ違えない、荷車1 西岸、荷車2 橋の中央"],[["after:E","run"],"合図の結果 二台とも安全、荷車1 橋の中央、荷車2 東岸"]],
    [[["a:C","b:C","run"],"旗を下ろした。二台が橋の中央に重なる"],[["b:E","run"],"合図1。荷車1は橋の中央、荷車2は東岸"],[["a:S","b:C","run"],"合図2。荷車1は待避場所、荷車2は橋の中央"],[["a:C","b:W","run"],"合図3。荷車1は橋の中央、荷車2は西岸"],[["a:E","run"],"合図4。荷車1は東岸、荷車2は西岸。二台が反対の岸に着いた"]]
  ];
  for(const [stage,scene] of scenes.entries()){
    const actions=[];
    assert.equal(replayWorkshopExperiment(id,stage,actions).done,false);
    for(const [trial,expected] of scene){
      actions.push(...trial);
      assert.ok(replayWorkshopExperiment(id,stage,actions).observations.at(-1).includes(expected),expected);
    }
    const finished=replayWorkshopExperiment(id,stage,actions);
    assert.equal(finished.done,true);
    assert.deepEqual(finished.pending,[]);
  }
});

test('workshop-replan-from-the-ridge-when-the-next-road-closes compares the observed results before it advances',()=>{
  const id='workshop-replan-from-the-ridge-when-the-next-road-closes';
  const scenes=[
    [[["report:open","run"],"門からの道 門 → 橋 → 塔"],[["report:closed","run"],"門からの道 門 → 峠 → 塔"]],
    [[["plan:old","run"],"選んだ道 峠 → 塔、道をたどった結果 峠で止まる"],[["plan:new","run"],"選んだ道 峠 → 書庫 → 塔、道をたどった結果 塔に着く"]],
    [[["check:old","run"],"書庫で止まる。どの知らせが今のものか分からない"],[["check:open","run"],"書庫からの道 書庫 → 塔、道をたどった結果 塔に着く"],[["check:closed","run"],"書庫からの道 書庫 → 中庭 → 塔、道をたどった結果 塔に着く"]]
  ];
  for(const [stage,scene] of scenes.entries()){
    const actions=[];
    assert.equal(replayWorkshopExperiment(id,stage,actions).done,false);
    for(const [trial,expected] of scene){
      actions.push(...trial);
      assert.ok(replayWorkshopExperiment(id,stage,actions).observations.at(-1).includes(expected),expected);
    }
    const finished=replayWorkshopExperiment(id,stage,actions);
    assert.equal(finished.done,true);
    assert.deepEqual(finished.pending,[]);
  }
});
