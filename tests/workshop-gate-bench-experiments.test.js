import assert from 'node:assert/strict';
import test from 'node:test';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

test('workshop-match-wayfinding-barriers-to-assistive-tools-and-clear-controls compares the observed results before it advances',()=>{
  const id='workshop-match-wayfinding-barriers-to-assistive-tools-and-clear-controls';
  const scenes=[
    [[["barrier:reader","aid:lens","run"],"この道具では、旅人が困った操作を終えられなかった"],[["aid:reader","run"],"東門への迂回を聞き取れた"],[["barrier:lens","aid:lens","run"],"折り返して最後まで読めた"],[["barrier:switch","aid:reader","run"],"この道具では、旅人が困った操作を終えられなかった"],[["aid:switch","run"],"案内にたどり着き、自分で開けた"]],
    [[["gate"],"東門へ回ってください"],[["gate"],"札を閉じました"]]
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

test('workshop-inspect-a-keyboard-operated-gate-control-against-web-standards compares the observed results before it advances',()=>{
  const id='workshop-inspect-a-keyboard-operated-gate-control-against-web-standards';
  const scenes=[
    [[["gate"],"東門へ回ってください"],[["gate"],"札を閉じました"]],
    [[["site:bench","check:keys","run"],"同じ手順で閉じられた"],[["site:square","check:names","run"],"この確認では掲示の後ろに回り込めるか分からない"],[["check:keys","run"],"花かごが手元の押し子をふさいでいる"],[["check:walker","run"],"花かごを移すと旅人が札を開き、東門へ向かえた"]]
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

test('workshop-trace-historical-exclusion-to-choices-in-data-and-media-design compares the observed results before it advances',()=>{
  const id='workshop-trace-historical-exclusion-to-choices-in-data-and-media-design';
  const scenes=[
    [[["record:play","run"],"開演を告げる声だけでは始まったと分からなかった"],[["record:aid","run"],"薪を届ける家 橋のそばの家、広場の奥の家"],[["record:seal","run"],"20枚のうち17枚を読めた"]],
    [[["record:play","plan:changed","run"],"水鏡の文字から開演と場面の音が分かった"],[["record:aid","run"],"薪を届ける家 橋のそばの家、坂の上の家"],[["record:seal","plan:original","run"],"20枚のうち17枚を読めた"],[["plan:changed","run"],"暗い場所・薄い印 5枚のうち3枚を見落とした"]]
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
