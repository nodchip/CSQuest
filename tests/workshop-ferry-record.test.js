import assert from 'node:assert/strict';
import test from 'node:test';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

test('workshop-follow-three-weather-states-through-two-ferry-days compares the observed results before it advances',()=>{
  const id='workshop-follow-three-weather-states-through-two-ferry-days';
  const scenes=[
    [[["days:1","run"],"晴れの見込み 50%、霧の見込み 50%、雨の見込み 0%"],[["days:2","run"],"晴れの見込み 37.5%、霧の見込み 50%、雨の見込み 12.5%"]],
    [[["via:0","run"],"翌日が雨になる見込み 0%、この道筋が二日後の雨に加える分 0%"],[["via:1","run"],"翌日が雨になる見込み 25%、この道筋が二日後の雨に加える分 12.5%"],[["via:2","run"],"翌日が雨になる見込み 50%、この道筋が二日後の雨に加える分 0%"]],
    [[["start:sunny","run"],"全体の割合 変わる"],[["start:mix","run"],"全体の割合 同じ、晴れの見込み 25%、霧の見込み 50%、雨の見込み 25%、天気が変わった分 50%"]]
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

test('workshop-update-the-iris-estimate-after-measuring-a-petal compares the observed results before it advances',()=>{
  const id='workshop-update-the-iris-estimate-after-measuring-a-petal';
  const scenes=[
    [[["mark:45","run"],"印に届いた花 71本、印に届いたうち銀印の花 50 / 71"],[["mark:50","run"],"印に届いた花 46本、印に届いたうち銀印の花 44 / 46"],[["mark:55","run"],"印に届いた花 28本、印に届いたうち銀印の花 28 / 28"]],
    [[["first:silver","run"],"先に集めた花 50本、銀印でものさしの印に届いた花 44本、先に集めた花に占める割合 88%"],[["first:long","run"],"先に集めた花 46本、銀印でものさしの印に届いた花 44本、先に集めた花に占める割合 95.65%"]],
    [[["garden:0.5","run"],"銀印の本数 220本、印に届く銅印の本数 10本、印に届くうち銀印の割合 95.65%"],[["garden:0.2","run"],"銀印の本数 88本、印に届く銅印の本数 16本、印に届くうち銀印の割合 84.62%"]]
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

test('workshop-keep-symbolic-seals-and-learned-numbers-for-different-jobs compares the observed results before it advances',()=>{
  const id='workshop-keep-symbolic-seals-and-learned-numbers-for-different-jobs';
  const scenes=[
    [[["store:north","tower:none","run"],"塔の扉 記録なし、確認が済んだ扉 1か所"],[["tower:south","run"],"塔の扉 南の番人、確認が済んだ扉 2か所"]],
    [[["north:store","south:tower","run"],"誰かが見た はい、一人で両方を見た 該当なし"],[["north:both","south:none","run"],"誰かが見た はい、一人で両方を見た 北の番人"]],
    [[["gate:1","river:0","run"],"門前の目盛り 0.5、川辺の目盛り 0"],[["river:1","run"],"門前の目盛り 0.5、川辺の目盛り 0.4"],[["gate:3","river:3","run"],"門前の目盛り 0.875、川辺の目盛り 0.7"]]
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
