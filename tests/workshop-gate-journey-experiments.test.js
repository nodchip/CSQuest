import assert from 'node:assert/strict';
import test from 'node:test';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

test('workshop-turn-two-needs-into-user-stories-and-check-them compares the observed results before it advances',()=>{
  const id='workshop-turn-two-needs-into-user-stories-and-check-them';
  const scenes=[
    [[["notice:paper","weather:dry","run"],"東門に着くまで 6分、日暮れまでに着いたか 着いた"],[["weather:rain","run"],"東門に着くまで 14分、日暮れまでに着いたか 間に合わなかった"],[["notice:covered","run"],"日暮れまでに着いたか 着いた"]],
    [[["method:separate","arrival:yes","run"],"二か所の札を照合 食い違った"],[["method:shared","arrival:no","run"],"東門で読めたこと 西門は通れるという古い札"],[["arrival:yes","run"],"二か所の札を照合 同じ知らせ"]]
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

test('workshop-trace-a-travelers-journey-through-a-route-closure compares the observed results before it advances',()=>{
  const id='workshop-trace-a-travelers-journey-through-a-route-closure';
  const scenes=[
    [[["weather:rain","notice:none","run"],"閉鎖を見て引き返す → 山小屋の紙を読む"],[["notice:plain","run"],"分かれ道で閉鎖を知る → 迂回路を通る"],[["weather:clear","notice:none","run"],"引き返しで増えた時間 0分"]],
    [[["weather:rain","notice:plain","run"],"分かれ道で閉鎖を知れたか 知れた"],[["weather:dark","run"],"引き返しで増えた時間 8分"],[["notice:lit","run"],"引き返しで増えた時間 0分"]]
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

test('workshop-include-distant-and-present-members-in-a-gate-decision compares the observed results before it advances',()=>{
  const id='workshop-include-distant-and-present-members-in-a-gate-decision';
  const scenes=[
    [[["agenda:room","close:now","run"],"意見が届いた人 地図係、受け取った意見"],[["agenda:call","run"],"意見が届いた人 地図係、道を使う人"],[["agenda:shared","close:later","run"],"意見が届いた人 地図係、山の担当、道を使う人"]],
    [[["signal:gesture","close:later","run"],"受け取れた意見 1 / 3人"],[["signal:written","close:now","run"],"受け取れた意見 1 / 3人、あとから確認できる記録 発言順と、係が返した決定"],[["close:later","run"],"受け取れた意見 3 / 3人"]]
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
