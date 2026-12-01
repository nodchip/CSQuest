import assert from 'node:assert/strict';
import test from 'node:test';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

test('workshop-check-two-simulated-toolpaths-against-a-tabletop-maze compares the observed results before it advances',()=>{
  const id='workshop-check-two-simulated-toolpaths-against-a-tabletop-maze';
  const scenes=[
    [[["path:groove","radius:1","run"],"目安 0 mm³"],[["path:straight","run"],"目安 168.375 mm³"],[["path:groove","radius:3","run"],"目安 326.5 mm³"]],
    [[["origin:origin","ready:high","run"],"最後に向かう所 50、34 mm"],[["origin:previous","run"],"途中で台の外を指す"],[["origin:origin","ready:low","run"],"最初の移動で刃が台に触れるか 触れる"]],
    [[["record:units","run"],"元の道順と一致"],[["record:turn","run"],"元の道順と違う"]]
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

test('workshop-connect-workshop-objects-by-the-link-that-fits-their-location compares the observed results before it advances',()=>{
  const id='workshop-connect-workshop-objects-by-the-link-that-fits-their-location';
  const scenes=[
    [[["station:lamp","link:cord","run"],"知らせが届いた"],[["station:meter","run"],"この場所では使えない"],[["link:hall","run"],"知らせが届いた"],[["link:touch","run"],"離れた道具へ知らせを送れない"],[["station:token","run"],"札の名前が読めた"]],
    [[["local:on","outside:on","run"],"館の外 届け済み"],[["outside:off","run"],"中継台に残る"],[["local:off","outside:on","run"],"箱に残る"]]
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

test('workshop-build-a-network-plan-for-a-token-dispenser-and-handle-a-lost-confirmation compares the observed results before it advances',()=>{
  const id='workshop-build-a-network-plan-for-a-token-dispenser-and-handle-a-lost-confirmation';
  const scenes=[
    [[["link:hall","gateway:near","run"],"力の目盛り 90"],[["link:relay","run"],"力の目盛り 30"],[["gateway:far","run"],"知らせ 届けられない"]],
    [[["policy:repeat","known:yes","run"],"札を出した枚数 2枚"],[["policy:ledger","run"],"番号31の控えを送り直した"],[["known:unknown","run"],"確認できるまで止める"]]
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
