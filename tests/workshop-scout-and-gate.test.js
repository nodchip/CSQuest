import assert from 'node:assert/strict';
import test from 'node:test';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

test('workshop-learn-from-the-route-you-chose-before-choosing-again compares the observed results before it advances',()=>{
  const id='workshop-learn-from-the-route-you-chose-before-choosing-again';
  const scenes=[
    [[["route:east","trips:1","run"],"追加の便 届かなかった、東の道で届いた便 8 / 11、西の道で届いた便 2 / 3のまま"],[["route:west","run"],"追加の便 届いた、西の道で届いた便 3 / 4、東の道で届いた便 8 / 10のまま"],[["trips:3","run"],"西の道で届いた便 5 / 6"]],
    [[["place:hub","run"],"最高の点 6、近づける先の点 4、新しい目印 3"],[["place:end","run"],"最高の点 0、近づける先の点 1、新しい目印 1.5"]],
    [[["mode:example","run"],"石が3個の道に付ける札 近道"],[["mode:shape","run"],"いちばん広い間隔で分けた組 1、2 ／ 6、7"],[["mode:reward","run"],"近道を選んだ便で得た点の平均 3"]]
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

test('workshop-let-two-scouts-collect-different-facts-for-one-courier compares the observed results before it advances',()=>{
  const id='workshop-let-two-scouts-collect-different-facts-for-one-courier';
  const scenes=[
    [[["ask:bridge","run"],"橋の見張りが橋を9:10に確認、通れると確かめた道 確認待ち"],[["ask:ridge","run"],"峠の見張りが峠を9:10に確認、通れると確かめた道 峠"],[["ask:both","run"],"橋の見張りが橋を9:10に確認、峠の見張りが峠を9:10に確認"]],
    [[["clock:received","run"],"通れる（見た時刻9:00）、出発に使う道 橋"],[["clock:seen","run"],"閉まっている（見た時刻9:10）、出発に使う道 峠"]],
    [[["check:later","run"],"橋の扱い 開閉の知らせが食い違う、根拠にした橋の知らせ 橋の見張りが橋を9:10に確認、橋にいた旅人が橋を9:10に確認"],[["check:now","run"],"橋の扱い 閉まっている、根拠にした橋の知らせ 橋の見張りが橋を9:15に確認、確かめた道で進むなら 峠"]]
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

test('workshop-assemble-a-soar-style-gate-helper-from-observations-and-rules compares the observed results before it advances',()=>{
  const id='workshop-assemble-a-soar-style-gate-helper-from-observations-and-rules';
  const scenes=[
    [[["gate:unknown","key:yes","run"],"今使える作業札 開閉を聞く"],[["gate:shut","run"],"今使える作業札 鍵で門を開ける"],[["key:no","run"],"今使える作業札 なし"]],
    [[["key:no","run"],"足取り 使える決まりがない、最後の様子 鍵がなく止まった"],[["key:yes","run"],"足取り 鍵で門を開ける → 門を通って荷を届ける、最後の様子 荷が届いた"]],
    [[["note:none","run"],"東門、西門、人形の次の動き 決め手がなく止まる"],[["note:east","run"],"人形の次の動き 東門を通って荷を届ける"],[["note:west","run"],"人形の次の動き 西門を通って荷を届ける"]],
    [[["gate:open","run"],"足取り 門を通って荷を届ける、最後の様子 荷が届いた"],[["gate:shut","run"],"足取り 鍵で門を開ける → 門を通って荷を届ける"],[["gate:unknown","run"],"足取り 開閉を聞く、最後の様子 知らせを待つ"]]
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
