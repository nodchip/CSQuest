import assert from 'node:assert/strict';
import test from 'node:test';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

test('workshop-make-clauses-that-keep-the-gate-rules-equivalent compares the observed results before it advances',()=>{
  const id='workshop-make-clauses-that-keep-the-gate-rules-equivalent';
  const scenes=[
    [[["gate:north","run"],"北門のいま 開いている、灯りあり"],[["gate:west","run"],"西門のいま 閉まっている、灯りなし"],[["gate:south","run"],"南門のいま 開いている、灯りなし"]],
    [[["south:dark","run"],"開いていて灯りがない門 南門"],[["south:light","run"],"開いていて灯りがない門 なし"]],
    [[["shape:weak","run"],"別の判断になった組 2通り"],[["shape:inverse","run"],"別の判断になった組 4通り"],[["shape:split","run"],"別の判断になった組 0通り"]],
    [[["scope:first","lock:off","run"],"調べた戸には鍵があった"],[["scope:all","run"],"西の戸に鍵がない"],[["lock:on","run"],"調べた戸には鍵があった"]]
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

test('workshop-arrive-at-the-same-gate-from-facts-or-from-a-question compares the observed results before it advances',()=>{
  const id='workshop-arrive-at-the-same-gate-from-facts-or-from-a-question';
  const scenes=[
    [[["kit:both","run"],"道が分かった → 門を通れる → 行き先を知らせる"],[["kit:lamp","run"],"札を読んで分かった順 道が分かった。"]],
    [[["kit:both","query:pass","run"],"門を通れる → 道が分かった → 灯りが見えた → 鍵を持っている"],[["kit:lamp","run"],"手がかりが足りなかった"],[["kit:both","query:message","run"],"行き先を知らせる → 門を通れる"]],
    [[["kit:both","run"],"手元の札と一緒には成り立たない"],[["kit:lamp","run"],"手元の札からは矛盾を見つけられない"]]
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

test('workshop-diagnose-the-mill-with-a-rule-a-case-and-a-component-model compares the observed results before it advances',()=>{
  const id='workshop-diagnose-the-mill-with-a-rule-a-case-and-a-component-model';
  const scenes=[
    [[["fault:supply","run"],"最初に調べるところ 共通の動力"],[["fault:joint","run"],"最初に調べるところ 留め具"],[["fault:stone","run"],"最初に調べるところ 灯り石"]],
    [[["fix:joint","run"],"灯り ともらなかった"],[["fix:stone","run"],"灯り ともった"]],
    [[["fault:supply","run"],"今回の様子と合うか 合わなかった"],[["fault:joint","run"],"今回の様子と合うか 合わなかった"],[["fault:stone","run"],"今回の様子と合うか 合った"]]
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
