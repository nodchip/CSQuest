import assert from 'node:assert/strict';
import test from 'node:test';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

test('workshop-learn-what-travelers-need-before-replacing-their-route-notices compares the observed results before it advances',()=>{
  const id='workshop-learn-what-travelers-need-before-replacing-their-route-notices';
  const scenes=[
    [[["station:shop","notice:connected","run"],"旅人が読めた時刻 8時"],[["station:bridge","run"],"工房とつながらない"],[["notice:small","run"],"旅人が読めた時刻 7時"],[["notice:updated","run"],"旅人が読めた時刻 8時"],[["station:entrance","notice:small","run"],"手前からは文字が読めない"],[["notice:updated","run"],"旅人が読めた時刻 8時"]],
    [[["plan:separate","delivery:late","run"],"どちらが新しいか札では分からない"],[["plan:shared","run"],"掲示した時を見て古いと分かる"],[["delivery:all","run"],"同じ時刻を読める"]]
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

test('workshop-observe-an-early-prototype-and-repeat-the-design-after-a-change compares the observed results before it advances',()=>{
  const id='workshop-observe-an-early-prototype-and-repeat-the-design-after-a-change';
  const scenes=[
    [[["layout:hidden","help:off","run"],"目的を果たせたか できなかった"],[["help:on","run"],"目的を果たせたか できた、手助けなしでできたか 確かめられなかった"],[["layout:changed","help:off","run"],"手助けなしでできたか できた"]],
    [[["layout:changed","task:route","run"],"時刻に合う道を選んだ"],[["task:back","run"],"元の案内に戻る札が見当たらない"],[["layout:revised","run"],"元の案内に戻った"]]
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

test('workshop-choose-interviews-observation-or-surveys-for-three-different-questions compares the observed results before it advances',()=>{
  const id='workshop-choose-interviews-observation-or-surveys-for-three-different-questions';
  const scenes=[
    [[["question:leading","run"],"うん、便利だと思うよ"],[["question:broad","run"],"だいたい読めたよ"],[["question:event","run"],"場所と行動 どちらも聞けた"]],
    [[["method:talk","run"],"札を開く場所が分からなかったと話した"],[["method:watch","run"],"開く札を押し、返事が来るのを待っていた"],[["method:ask","run"],"答えた10人のうち4人が変更を見られなかった"]]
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
