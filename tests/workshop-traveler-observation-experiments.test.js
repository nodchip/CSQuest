import assert from 'node:assert/strict';
import test from 'node:test';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

test('workshop-write-a-neutral-survey-and-interpret-who-did-not-answer compares the observed results before it advances',()=>{
  const id='workshop-write-a-neutral-survey-and-interpret-who-did-not-answer';
  const scenes=[
    [[["visitor:partial","question:praised","run"],"書けた答え そう思う"],[["question:paired","run"],"書けた答え いいえ"],[["question:focused","run"],"書けた答え 見つけた"],[["visitor:skipped","question:paired","run"],"当てはまる答えがない"],[["question:focused","run"],"時刻は調べていない"]],
    [[["time:day","run"],"8 / 10人（80%）"],[["time:evening","run"],"2 / 10人（20%）"],[["time:all","run"],"招いた人全体の割合の取りうる範囲 35%〜85%"]]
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

test('workshop-observe-a-usable-route-finding-task-and-check-your-explanation-of-the-problem compares the observed results before it advances',()=>{
  const id='workshop-observe-a-usable-route-finding-task-and-check-your-explanation-of-the-problem';
  const scenes=[
    [[["request:goal","run"],"正しい時刻を読んだ人 3 / 5人"],[["request:guide","run"],"5 / 5人、自分で欄を見つけられるか この問いでは確かめられない"],[["request:opinion","run"],"正しい時刻を読んだ人 数えていない"]],
    [[["notice:first","run"],"自分で正しい時刻を読んだ人 3 / 5人"],[["notice:split","run"],"自分で正しい時刻を読んだ人 4 / 5人"],[["notice:plain","run"],"自分で正しい時刻を読んだ人 5 / 5人"]]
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

test('workshop-separate-who-uses-a-notice-from-who-is-affected compares the observed results before it advances',()=>{
  const id='workshop-separate-who-uses-a-notice-from-who-is-affected';
  const scenes=[
    [[["person:courier","run"],"札との関わり 門を通る時刻を調べる"],[["person:resident","run"],"夜に道を尋ねる人が来て目が覚める"],[["person:guard","run"],"札との関わり 門が閉まる時刻の札を替える"]],
    [[["note:observation","run"],"帳面の種類 見た行動"],[["note:quote","run"],"帳面の種類 本人の言葉"],[["note:explanation","run"],"確かめる前の推測"],[["note:followup","run"],"荷物を置き直していました"]]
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
