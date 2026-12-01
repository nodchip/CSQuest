import assert from 'node:assert/strict';
import test from 'node:test';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

test('workshop-give-the-guilds-records-meanings-that-can-be-combined compares the observed results before it advances',()=>{
  const id='workshop-give-the-guilds-records-meanings-that-can-be-combined';
  const scenes=[
    [[["entry:guard","run"],"見張り付きと確かめた"],[["entry:empty","run"],"見張り欄が空で、まだ分からない"],[["entry:bell","run"],"書き付けが食い違い、判定を止めた"]],
    [[["entry:empty","run"],"番人がいるかは不明"],[["entry:bell","run"],"同じものが番人と鐘になった"],[["entry:guard","run"],"帳面の食い違い 見つからなかった"]],
    [[["way:out","rule:none","run"],"地方を直接示す書き付けは作らなかった"],[["rule:add","run"],"館がある地方として書けること 湿地地方"],[["way:back","run"],"この向きではたどれなかった"]],
    [[["ledger:links","run"],"北の館がある町 河口の町"],[["ledger:types","run"],"北の館は見張り付きか 見張り付き"],[["ledger:custom","run"],"普段は朝。西の館に例外がないかは未確認"]]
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

test('workshop-join-two-archives-on-a-shared-place-identifier compares the observed results before it advances',()=>{
  const id='workshop-join-two-archives-on-a-shared-place-identifier';
  const scenes=[
    [[["key:label","run"],"見つかった館 3件"],[["key:mark","run"],"見つかった館 2件"]],
    [[["open:required","run"],"見つかった館 1件、西の館 湿地地方、開く時刻は朝"],[["open:optional","run"],"見つかった館 2件、北の館 湿地地方、開く時刻は記録なし"]],
    [[["alias:none","run"],"見つかった館 2件"],[["alias:same","run"],"南の館 湿地地方、開く時刻は記録なし"]]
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

test('workshop-revise-the-bridge-judgment-when-a-new-notice-arrives compares the observed results before it advances',()=>{
  const id='workshop-revise-the-bridge-judgment-when-a-new-notice-arrives';
  const scenes=[
    [[["notice:pass","run"],"通ってよいと案内した"],[["notice:close","run"],"通ってよいという判断を取り下げた"],[["notice:reopen","run"],"通ってよいと案内した"]],
    [[["notice:pass","weather:rain","run"],"通ってよいと案内した、橋の石 雨で濡れている"],[["notice:close","run"],"通ってよいという判断を取り下げた、橋の石 雨で濡れている"],[["weather:unknown","run"],"橋の石 濡れているかは分からない"]],
    [[["received:one","run"],"いま採用できる書き付け 渡れるという案内"],[["received:two","run"],"いま採用できる書き付け 橋は修理で閉鎖中という知らせ"],[["received:three","run"],"いま採用できる書き付け 渡れるという案内、その修理は前の工事だという知らせ"]]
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
