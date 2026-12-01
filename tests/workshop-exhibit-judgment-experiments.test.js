import assert from 'node:assert/strict';
import test from 'node:test';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

test('workshop-let-visitors-pause-an-immersive-exhibit-and-check-their-surroundings compares the observed results before it advances',()=>{
  const id='workshop-let-visitors-pause-an-immersive-exhibit-and-check-their-surroundings';
  const scenes=[
    [[["stop:end","view:cover","run"],"絵の動き 動き続けている"],[["stop:hand","run"],"絵の動き 止まった、実際の部屋 見えない"],[["view:open","run"],"実際の部屋 見える"]],
    [[["room:clear","stop:hand","view:open","run"],"通り道を確かめて再開"],[["room:blocked","stop:end","view:cover","run"],"通り道 見直せていない"],[["stop:staff","view:open","run"],"荷箱がある、次に選べること 静かな案内を読む"]]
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

test('workshop-decide-whether-face-recognition-is-justified-at-a-museum-door compares the observed results before it advances',()=>{
  const id='workshop-decide-whether-face-recognition-is-justified-at-a-museum-door';
  const scenes=[
    [[["method:token","run"],"顔を調べた人数 0人、入れなかった会員 0人"],[["method:one","run"],"顔を調べた人数 2人、入れなかった会員 1人"],[["method:all","run"],"会員と取り違えた人 1人"]],
    [[["recheck:off","alternative:slow","run"],"尋ね直しても入れなかった会員 1人"],[["recheck:on","run"],"入れなかった会員 0人、顔を使わない列の待ち時間 20分"],[["alternative:equal","run"],"顔を使わない列の待ち時間 3分"]]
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

test('workshop-show-which-values-were-estimated-and-why-a-fan-can-appear-to-spin-backward compares the observed results before it advances',()=>{
  const id='workshop-show-which-values-were-estimated-and-why-a-fan-can-appear-to-spin-backward';
  const scenes=[
    [[["style:blank","run"],"7時に図へ出す値 空白"],[["style:guess","run"],"7時に図へ出す値 11、7時の値の扱い 前後から見積もった値"]],
    [[["rate:4","mark:same","run"],"二つの絵を見分けられるか 見分けられない"],[["rate:8","run"],"二つの絵を見分けられるか 見分けられる"],[["rate:4","mark:marked","run"],"二つの絵を見分けられるか 見分けられる"]]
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
