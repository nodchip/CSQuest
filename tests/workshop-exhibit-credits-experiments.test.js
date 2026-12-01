import assert from 'node:assert/strict';
import test from 'node:test';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

test('workshop-separate-permissions-for-training-images-from-publication-of-generated-images compares the observed results before it advances',()=>{
  const id='workshop-separate-permissions-for-training-images-from-publication-of-generated-images';
  const scenes=[
    [[["painting:a","purpose:practice","run"],"この使い方が文書で認められている"],[["painting:b","run"],"出所と許可が分かるまで待つ"],[["painting:c","run"],"この使い方の許可がない"],[["purpose:read","run"],"この使い方が文書で認められている"]],
    [[["result:close","venue:room","run"],"元と重なるため展示を保留して確かめる"],[["result:changed","venue:other","run"],"この会場について作者の許可を確かめる"],[["venue:hall","run"],"作者名と絵の出所を添える"]]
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

test('workshop-match-three-graphics-contributions-to-the-original-work-that-records-them compares the observed results before it advances',()=>{
  const id='workshop-match-three-graphics-contributions-to-the-original-work-that-records-them';
  const scenes=[
    [[["edit:start","rule:free","run"],"横の長さ 5、縦の長さ 5"],[["edit:stretch","run"],"横の長さ 8、縦の長さ 5"],[["rule:equal","run"],"横の長さ 8、縦の長さ 8"]],
    [[["topic:sketch","source:original","run"],"辺や点の関係を保つ工夫"],[["topic:light","surface:wall","run"],"この面で追うのをやめる"],[["surface:mirror","run"],"板に当たった後の光 はね返る"],[["surface:glass","run"],"板に当たった後の光 面の向こうへ進む"],[["topic:motion","source:later","run"],"最初の記録も開いて確かめる"],[["source:original","run"],"踊り手と一緒に記録の仕方を考える"]]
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
