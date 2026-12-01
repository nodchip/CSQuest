import assert from 'node:assert/strict';
import test from 'node:test';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

test('workshop-combine-live-and-recorded-notices-with-a-paper-copy compares the observed results before it advances',()=>{
  const id='workshop-combine-live-and-recorded-notices-with-a-paper-copy';
  const scenes=[
    [[["plan:live","run"],"夕方に来る旅人 使う手段では届かない"],[["plan:paper","run"],"水晶を使わない旅人 間に合う"],[["plan:all","run"],"夕方に来る旅人 間に合う"]],
    [[["update:none","run"],"あとで読む書き付け 朝の迂回路のまま"],[["update:record","run"],"分かれ道の紙 朝の迂回路のまま"],[["update:both","run"],"分かれ道の紙 夕方の迂回路"]]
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

test('workshop-find-a-relay-gap-and-coordinate-edits-from-two-villages compares the observed results before it advances',()=>{
  const id='workshop-find-a-relay-gap-and-coordinate-edits-from-two-villages';
  const scenes=[
    [[["stop:west","repair:none","run"],"東から届く先 中央、山"],[["stop:center","run"],"山に届くか 届かない"],[["repair:add","run"],"東から届く先 西、山"]],
    [[["order:east","rule:last","run"],"西門は夕方に開く（未確認）"],[["order:west","run"],"旅人へ出した知らせ 西門は閉鎖中"],[["order:east","rule:check","run"],"二つを残し、門番の確認を待つ"]]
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

test('workshop-coordinate-a-shared-gathering-with-text-and-avatar-gestures compares the observed results before it advances',()=>{
  const id='workshop-coordinate-a-shared-gathering-with-text-and-avatar-gestures';
  const scenes=[
    [[["channel:public","steward:none","run"],"相談の内容を読める人 8人"],[["channel:private","run"],"確認する係が決まっていない"],[["steward:named","run"],"本人に決定の理由と見直す方法が届く"]],
    [[["signal:gesture","run"],"文字だけを読んでいる人 向かう先が分からない"],[["signal:text","run"],"文字だけを読んでいる人 東門へ進める"],[["signal:kept","run"],"合図のあとで戻った人 東門へ進める"]]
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

test('workshop-test-a-conflicting-edit-in-a-shared-route-ledger compares the observed results before it advances',()=>{
  const id='workshop-test-a-conflicting-edit-in-a-shared-route-ledger';
  const scenes=[
    [[["pair:same","policy:latest","run"],"旅人が見た知らせ 西門は通れる、公開した帳面 第9版"],[["policy:checked","run"],"公開した帳面 第8版、確認に回した書き付け 1件"],[["pair:new","run"],"現地で確かめた後、西門が開いた、公開した帳面 第9版"]],
    [[["role:scribe","policy:checked","run"],"旅人に公開された版 第8版、旅人が見た知らせ 西門は閉まった"],[["role:keeper","policy:latest","run"],"旅人に公開された版 第9版、旅人が見た知らせ 西門は通れる"],[["policy:checked","run"],"係だけが読める確認待ちの案 1件"]]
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
