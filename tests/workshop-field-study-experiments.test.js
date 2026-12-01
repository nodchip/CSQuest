import assert from 'node:assert/strict';
import test from 'node:test';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

test('workshop-check-the-rules-before-recruiting-travelers-for-a-study compares the observed results before it advances',()=>{
  const id='workshop-check-the-rules-before-recruiting-travelers-for-a-study';
  const scenes=[
    [[["desk:waiting","traveler:yes","run"],"まず窓口に計画を見せる"],[["desk:required","run"],"許可が出るまで招かない"],[["desk:ready","traveler:no","run"],"本人が断ったので取らなかった"],[["traveler:yes","run"],"迷った場所だけを控えた"]],
    [[["share"],"窓口の返事がまだない"],[["amend","share"],"声は渡さなかった"],[["explain","decline","share"],"声は渡さなかった"],[["allow","share"],"了解した工房にだけ、声を写した水晶を渡した"]]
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

test('workshop-inspect-a-notice-prototype-with-three-usability-heuristics compares the observed results before it advances',()=>{
  const id='workshop-inspect-a-notice-prototype-with-three-usability-heuristics';
  const scenes=[
    [[["task:send","board:old","run"],"送ったかどうか画面では分からなかった"],[["board:receipt","run"],"送った印が出た"],[["task:erase","board:old","run"],"確かめる間がなく下書きが消えた"],[["board:undo","run"],"下書きが残った"],[["task:route","board:old","run"],"「棚の四番」が東門とは分からなかった"],[["board:names","run"],"東門と書かれた札を選べた"]],
    [[["review:one","board:receipt","run"],"案内の行方 送った印が出た"],[["review:journey","run"],"「棚の四番」が東門とは分からなかった"],[["board:all","run"],"下書きが残った、行き先 東門と書かれた札を選べた"]]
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

test('workshop-measure-energy-and-materials-across-two-repair-lifetimes compares the observed results before it advances',()=>{
  const id='workshop-measure-energy-and-materials-across-two-repair-lifetimes';
  const scenes=[
    [[["lamp:whole","run"],"煙を合わせると 40目盛り、使った材料の重さ 4重さ札"],[["lamp:repair","run"],"煙を合わせると 31目盛り、使った材料の重さ 3.4重さ札"]],
    [[["lamp:whole","replace:none","supply:smoky","run"],"煙を合わせると 28目盛り、使った材料の重さ 2重さ札"],[["lamp:repair","run"],"煙を合わせると 28目盛り、使った材料の重さ 3重さ札"],[["lamp:whole","supply:clean","run"],"煙を合わせると 16目盛り"],[["lamp:repair","replace:once","run"],"煙を合わせると 22目盛り"]]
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

test('workshop-check-whom-a-signup-design-excludes-and-what-people-consented-to compares the observed results before it advances',()=>{
  const id='workshop-check-whom-a-signup-design-excludes-and-what-people-consented-to';
  const scenes=[
    [[["day:open","crystal:shut","paper:shut","run"],"合わせて 16人が申し込める"],[["crystal:open","run"],"合わせて 28人が申し込める"],[["paper:open","run"],"合わせて 35人が申し込める"]],
    [[["purpose:festival","answer:none","run"],"旅人への知らせ 連絡先に送った"],[["purpose:future","run"],"旅人への知らせ 連絡先には送らなかった"],[["answer:yes","run"],"旅人への知らせ 連絡先に送った"],[["answer:withdraw","run"],"連絡先には送らなかった、今回の祭りの申込欄 そのまま残った"]]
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
