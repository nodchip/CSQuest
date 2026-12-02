import assert from 'node:assert/strict';
import test from 'node:test';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

test('workshop-synchronize-two-views-and-reconstruct-a-spirit-marker compares the observed results before it advances',()=>{
  const id='workshop-synchronize-two-views-and-reconstruct-a-spirit-marker';
  const scenes=[
    [[["front:2","side:1","run"],"刻が違う。高さの差 0.2"],[["side:2","run"],"合わせた記録 横 0.3、奥行き 0.1、高さ 1.2"],[["front:3","side:3","run"],"合わせた記録 奥行きは未測定"]],
    [[["side:2","ruler:raw","run"],"奥行き 0.4目盛り"],[["ruler:matched","run"],"奥行き 0.1目盛り"],[["side:3","run"],"奥行き 未測定、帳面の扱い かくれていたと記す"]]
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

test('workshop-compare-real-overlaid-and-fully-virtual-views-of-a-museum compares the observed results before it advances',()=>{
  const id='workshop-compare-real-overlaid-and-fully-virtual-views-of-a-museum';
  const scenes=[
    [[["view:label","seat:front","run"],"見える部屋 いまいる部屋、案内の印 名前は窓の隅に残る"],[["seat:behind","run"],"見える部屋 いまいる部屋、案内の印 名前は窓の隅に残る"],[["view:table","seat:front","run"],"机の上に印が見える"],[["seat:behind","run"],"机にかくれる"],[["view:dream","seat:front","run"],"見える部屋 幻の部屋、案内の印 幻の机に印を置く"]],
    [[["opening:wide","run"],"甲は中にいるように感じ、乙は外から見ているように感じた"],[["opening:narrow","run"],"この窓での感想はまだ聞いていない"]]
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

test('workshop-measure-a-view-update-from-motion-to-light-and-reduce-its-cost compares the observed results before it advances',()=>{
  const id='workshop-measure-a-view-update-from-motion-to-light-and-reduce-its-cost';
  const scenes=[
    [[["rate:60","run"],"光るまで 19目盛り、絵一枚分の間隔 16.67目盛り"],[["rate:90","run"],"光るまで 19目盛り、絵一枚分の間隔 11.11目盛り"],[["rate:120","run"],"光るまで 19目盛り、絵一枚分の間隔 8.33目盛り"]],
    [[["detail:full","moment:0","run"],"光るまで 22.22目盛り、遠くの塔 石まで描いた"],[["detail:reduced","run"],"光るまで 11.11目盛り、遠くの塔 石を省いた"],[["detail:full","moment:3","run"],"光るまで 19.22目盛り、遠くの塔 石まで描いた"],[["detail:reduced","run"],"光るまで 19.22目盛り、遠くの塔 石を省いた"]]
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
