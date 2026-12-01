import assert from 'node:assert/strict';
import test from 'node:test';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

test('workshop-rotate-and-place-an-instance-without-copying-its-cad-shape compares the observed results before it advances',()=>{
  const id='workshop-rotate-and-place-an-instance-without-copying-its-cad-shape';
  const scenes=[
    [[["order:move","run"],"（74、12、4） mm"],[["order:turnMove","run"],"（48、14、4） mm"],[["order:moveTurn","run"],"（-12、74、4） mm"]],
    [[["width:25","mode:linked","run"],"棚に置いた台の横の端 35〜60 mm"],[["width:30","run"],"棚に置いた台の横の端 30〜60 mm"],[["mode:copy","run"],"棚に置いた台の横の端 35〜60 mm"]]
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

test('workshop-plan-a-token-tray-prototype-and-reconcile-its-cost-and-time compares the observed results before it advances',()=>{
  const id='workshop-plan-a-token-tray-prototype-and-reconcile-its-cost-and-time';
  const scenes=[
    [[["kind:paper","size:25","run"],"机に置けるか はみ出す"],[["size:23","run"],"札を手で取れるか 紙の外形では確かめられない"],[["kind:solid","depth:6","run"],"札を手で取れるか 指が届きにくい"],[["depth:4","run"],"札を手で取れるか つまめる"]],
    [[["support:no","setup:before","work:before","run"],"最初の見込みとの差 0枚、0分"],[["support:yes","run"],"最初の見込みとの差 10枚、0分"],[["setup:after","run"],"最初の見込みとの差 10枚、2分"],[["work:after","run"],"最初の見込みとの差 10枚、4分"]]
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

test('workshop-choose-which-shapes-to-build-by-layering-cutting-or-forming compares the observed results before it advances',()=>{
  const id='workshop-choose-which-shapes-to-build-by-layering-cutting-or-forming';
  const scenes=[
    [[["orientation:flat","support:none","run"],"足場がない所 3か所、通り道の中に残る支え 0か所"],[["support:add","run"],"通り道の中に残る支え 6か所"],[["orientation:side","run"],"足場がない所 2か所"],[["orientation:flat","access:open","run"],"通り道の中に残る支え 0か所"]],
    [[["radius:2","width:6","run"],"四隅に残る木の面積 3.43 mm²"],[["width:3","run"],"溝へ刃が入るか 刃が壁に当たる"],[["radius:1","run"],"四隅に残る木の面積 0.86 mm²"]],
    [[["mold:plain","run"],"平均の厚さの目安 1.79 mm"],[["mold:deep","run"],"平均の厚さの目安 1.25 mm"],[["mold:lip","run"],"途中の張り出しに引っかかる"]]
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
