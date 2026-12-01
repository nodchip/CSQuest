import assert from 'node:assert/strict';
import test from 'node:test';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

test('workshop-search-again-when-the-small-workbench-fills compares the observed results before it advances',()=>{
  const id='workshop-search-again-when-the-small-workbench-fills';
  const scenes=[
    [[["policy:single","run"],"最後に上限を越えた値 5、7、着いた道と費用 着かなかった"],[["policy:minimum","run"],"試した上限 3 → 5 → 6"],[["policy:maximum","run"],"着いた道と費用 赤い坂の先、費用7"]],
    [[["room:2","mark:lose","run"],"親の札に残したもの なし、見込みが変わったあと 崖の道を調べる"],[["mark:keep","run"],"親の札に残したもの 南の道札に7、見込みが変わったあと 川の道を札に戻して調べる"],[["room:3","run"],"机から外した札 なし、親の札に残したもの なし、見込みが変わったあと 川の道を調べる"]],
    [[["bound:open","run"],"着いた道と費用 赤い坂の先、費用7"],[["bound:use","run"],"青い谷の先、費用6"]]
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

test('workshop-prune-the-reply-that-cannot-change-the-game-choice compares the observed results before it advances',()=>{
  const id='workshop-prune-the-reply-that-cannot-change-the-game-choice';
  const scenes=[
    [[["response:friendly","run"],"選んだ陣 右の陣、選んだときの点の見込み 9、相手に返されたときに残る点 3"],[["response:counter","run"],"選んだ陣 左の陣、選んだときの点の見込み 4、相手に返されたときに残る点 4"]],
    [[["depth:1","run"],"左の陣 2、右の陣 6、選んだ陣 右の陣"],[["depth:2","run"],"左の陣 4、右の陣 3、選んだ陣 左の陣"]],
    [[["first:left","cut:all","replyOrder:forward","run"],"開いた枚数 4枚、選んだ陣 左の陣、残る点4"],[["cut:skip","run"],"飛ばした札 右の陣の返し札9、開いた枚数 3枚、選んだ陣 左の陣、残る点4"],[["first:right","run"],"飛ばした札 なし、開いた枚数 4枚"],[["first:left","replyOrder:reverse","run"],"飛ばした札 なし、開いた枚数 4枚"]]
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
