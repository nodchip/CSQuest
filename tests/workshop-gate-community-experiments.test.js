import assert from 'node:assert/strict';
import test from 'node:test';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

test('workshop-question-assumptions-about-who-needs-an-accessible-gate compares the observed results before it advances',()=>{
  const id='workshop-question-assumptions-about-who-needs-an-accessible-gate';
  const scenes=[
    [[["visitor:steady","run"],"戸を引く途中で止まった"],[["visitor:splint","run"],"指で握れなかった"],[["visitor:cargo","run"],"取っ手に届かなかった"]],
    [[["visitor:steady","handle:push","height:high","run"],"押して通れた"],[["visitor:splint","run"],"押して通れた"],[["visitor:cargo","run"],"取っ手に届かなかった"],[["height:low","run"],"押して通れた"]]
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

test('workshop-plan-user-research-and-co-design-a-gate-grip compares the observed results before it advances',()=>{
  const id='workshop-plan-user-research-and-co-design-a-gate-grip';
  const scenes=[
    [[["visit:builder","invite:none","run"],"試し方と記録を一緒には決めていない"],[["visit:final","invite:agreed","run"],"出来上がった戸を使うところ"],[["visit:together","run"],"実際に通る場所、試作、手直し後の三つ"]],
    [[["visitor:palm","fixture:solid","run"],"自分のやり方で 門を開けられなかった"],[["fixture:plate","run"],"自分のやり方で 門を開けられた"],[["visitor:cord","run"],"自分のやり方で 門を開けられなかった"],[["fixture:both","run"],"自分のやり方で 門を開けられた"],[["visitor:palm","run"],"自分のやり方で 門を開けられた"]]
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

test('workshop-calculate-the-cost-and-benefits-of-more-accessible-directions compares the observed results before it advances',()=>{
  const id='workshop-calculate-the-cost-and-benefits-of-more-accessible-directions';
  const scenes=[
    [[["years:1","run"],"節約から作業を引いた差 -24時間"],[["years:3","run"],"札にかけた時間に対する差 13.8％"]],
    [[["annual:22","run"],"節約から作業を引いた差 8時間"],[["annual:14","run"],"節約から作業を引いた差 -16時間"]]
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

test('workshop-compare-rights-settings-and-participation-across-villages compares the observed results before it advances',()=>{
  const id='workshop-compare-rights-settings-and-participation-across-villages';
  const scenes=[
    [[["village:valley","source:crystal","run"],"谷底では水晶が合図を受け取れなかった"],[["source:paper","run"],"谷底の分かれ道で迂回先を読めた"],[["village:coast","run"],"港で使う言葉の紙がなく"],[["source:harbor","run"],"港で道を確かめられた"]],
    [[["village:valley","voices:owners","run"],"水晶が届く家の話だけを聞いた"],[["voices:residents","run"],"水晶の合図が届かない家の人も話せた"],[["village:coast","voices:owners","run"],"水晶を持っている人の話だけを聞いた"],[["voices:residents","run"],"港で荷を運ぶ人も、読む言葉や受け取れる場所を話せた"]]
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
