import assert from 'node:assert/strict';
import test from 'node:test';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

test('workshop-choose-the-learning-style-and-tell-ai-from-deep-learning compares the observed results before it advances',()=>{
  const id='workshop-choose-the-learning-style-and-tell-ai-from-deep-learning';
  const scenes=[
    [[["mode:labels","run"],"三つ印のある札を届ける先 門番"],[["mode:drawings","run"],"印の数が近い図札の組 1、2 ／ 6、7"],[["mode:reward","run"],"森の道で得た点 4、橋の道で得た点 2"]],
    [[["tool:map","run"],"書庫までの道 門 → 広場 → 書庫"],[["tool:sorter","run"],"見本から決めた分け目 2.5、三つ印のある札 書庫の係"],[["tool:picture","run"],"二段目のそろった線 1、0、三段目で付けた札 横線あり"]],
    [[["word:common","run"],"塔は青い灯りで輝く、見張り帳と照らした結果 帳面には白とある"],[["word:other","run"],"塔は白い灯りで輝く、見張り帳と照らした結果 色が合う"]]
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

test('workshop-test-competing-hypotheses-and-know-when-a-prediction-cannot-be-guaranteed compares the observed results before it advances',()=>{
  const id='workshop-test-competing-hypotheses-and-know-when-a-prediction-cannot-be-guaranteed';
  const scenes=[
    [[["input:0","run"],"第一の仕掛け 0、第二の仕掛け 0、二つの予想 同じ"],[["input:2","run"],"第一の仕掛け 2、第二の仕掛け 4、二つの予想 違う"]],
    [[["record:old","search:both","run"],"記録に合った仕掛け 第一、第二"],[["record:added","search:short","run"],"記録に合った仕掛け 見つからない"],[["search:both","run"],"記録に合った仕掛け 第二"],[["record:ridge","run"],"記録に合った仕掛け 第一"]],
    [[["script:late","budget:3","run"],"見張った間は続いた。先は未確認"],[["script:repeat","run"],"見張った間は続いた。先は未確認"],[["script:late","budget:5","run"],"鐘4で終わった"]]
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

test('workshop-trace-a-readable-model-and-find-what-it-cannot-see compares the observed results before it advances',()=>{
  const id='workshop-trace-a-readable-model-and-find-what-it-cannot-see';
  const scenes=[
    [[["mend:no","gate:unknown","run"],"通り道が未確認、送る先 確認の机"],[["mend:yes","run"],"つなぎ直しの印あり、送る先 設備係"],[["mend:no","gate:open","run"],"通り道は開いている、送る先 案内係"],[["gate:shut","run"],"通り道は閉じている、送る先 門番"]],
    [[["method:bag","run"],"札2を読んで開ける場所 どちらか分からない"],[["method:links","run"],"札2に残ったもの 倉を開ける、門は開けない、札2を読んで開ける場所 倉"]],
    [[["rule:forward","run"],"違う係に渡った札 1枚、違う係に渡った私事の札 1枚、送り先の確認を待つ札 0枚"],[["rule:hold","run"],"違う係に渡った札 0枚、違う係に渡った私事の札 0枚、送り先の確認を待つ札 1枚"]]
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
