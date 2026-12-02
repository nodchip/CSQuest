import assert from 'node:assert/strict';
import test from 'node:test';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

test('workshop-predict-nearby-with-uncertainty-and-see-how-dimensions-spread-data compares the observed results before it advances',()=>{
  const id='workshop-predict-nearby-with-uncertainty-and-see-how-dimensions-spread-data';
  const scenes=[
    [[["spot:near","light:2","run"],"見込む目盛り 1.2"],[["spot:far","run"],"見込む目盛り 0"],[["spot:near","light:4","run"],"見込む目盛り 2.4"]],
    [[["spot:near","quality:none","run"],"絞れた） 1。"],[["quality:sheltered","run"],"絞れた） 0.742"],[["quality:wind","run"],"絞れた） 0.848"],[["spot:far","quality:sheltered","run"],"絞れた） 1。"]],
    [[["traits:2","run"],"25、札が入った引き出し 25"],[["traits:6","run"],"15,625、札が入った引き出し 99"]]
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

test('workshop-update-a-naive-bayes-decision-and-generate-two-clues-from-a-class compares the observed results before it advances',()=>{
  const id='workshop-update-a-naive-bayes-decision-and-generate-two-clues-from-a-class';
  const scenes=[
    [[["clues:none","run"],"港へ届ける荷の見込み 50%"],[["clues:moon","run"],"港へ届ける荷の見込み 80%"],[["clues:both","run"],"港へ届ける荷の見込み 85.71%"]],
    [[["clues:moon","run"],"合計の点 1.386、港の荷と丘の荷の比 4対１"],[["clues:star","run"],"合計の点 0.405、港の荷と丘の荷の比 1.5対１"],[["clues:both","run"],"合計の点 1.792、港の荷と丘の荷の比 6対１"]],
    [[["mix:half","run"],"見込み 85.71%、月と星の印がある荷の届け先の比（港と丘） 6対１、作った12枚のうち港へ行く札 9枚"],[["mix:low","run"],"見込み 66.67%、月と星の印がある荷の届け先の比（港と丘） 2対１、作った12枚のうち港へ行く札 2枚"]]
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

test('workshop-rank-linked-notices-and-spread-partial-labels-without-guessing-isolated-points compares the observed results before it advances',()=>{
  const id='workshop-rank-linked-notices-and-spread-partial-labels-without-guessing-isolated-points';
  const scenes=[
    [[["route:east","steps:1","run"],"泉に集まる割合 58.33%"],[["steps:2","run"],"橋に集まる割合 52.08%"],[["route:west","run"],"門に集まる割合 52.08%"]],
    [[["ties:0","run"],"赤の見込み 66.67%、青の見込み 33.33%"],[["ties:1","run"],"赤の見込み 33.33%、青の見込み 66.67%"],[["ties:2","run"],"手掛かりがないので保留"]],
    [[["rule:rank","run"],"当たった棚 1 / 3か所、保留した棚 0か所"],[["rule:cords","run"],"当たった棚 2 / 3か所、保留した棚 1か所"]]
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
