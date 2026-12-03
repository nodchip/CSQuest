import assert from 'node:assert/strict';
import test from 'node:test';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

test('workshop-include-repair-and-disposal-when-choosing-a-guide-lantern compares the observed results before it advances',()=>{
  const id='workshop-include-repair-and-disposal-when-choosing-a-guide-lantern';
  const scenes=[
    [[["kind:whole","period:1","run"],"合わせた目盛り 11"],[["kind:parts","run"],"合わせた目盛り 14"],[["kind:whole","period:4","run"],"合わせた目盛り 26"],[["kind:parts","run"],"合わせた目盛り 23"]],
    [[["stock:missing","notice:none","return:none","run"],"旅人が案内を読めない日数 7日"],[["notice:paper","run"],"旅人が案内を読めない日数 0日"],[["stock:ready","return:named","run"],"灯りを使えない日数 1日"]]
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

test('workshop-check-who-can-use-the-guilds-new-trail-map compares the observed results before it advances',()=>{
  const id='workshop-check-who-can-use-the-guilds-new-trail-map';
  const scenes=[
    [[["weather:desk","design:first","run"],"読めた、利用できる迂回路を選べたか 選べた"],[["weather:sunlight","run"],"閉鎖と迂回が読めたか 読めなかった"],[["design:readable","run"],"利用できる迂回路を選べたか 選べた"],[["weather:cargo","run"],"読めた、利用できる迂回路を選べたか 選べなかった"],[["design:simple","run"],"利用できる迂回路を選べたか 選べた"]],
    [[["weather:cargo","copy:none","run"],"旅人がその場で読めた案内 案内所からの地図"],[["weather:rain","run"],"開ける案内がなかった"],[["copy:paper","run"],"分かれ道の紙、最初から迂回路を選べたか 選べた"]]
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

test('workshop-keep-a-library-token-useful-without-publishing-reader-records compares the observed results before it advances',()=>{
  const id='workshop-keep-a-library-token-useful-without-publishing-reader-records';
  const scenes=[
    [[["notice:token","run"],"受け取りに要らない内容 なし"],[["notice:initials","run"],"受け取りに要らない内容 名前の頭文字、書物の題"],[["notice:full","run"],"受け取りに要らない内容 名前、住所、書物の題"]],
    [[["arrival:lost","check:number","cue:written","run"],"書物はどこにあるか 窓口に残った"],[["check:staff","run"],"新しい受け取り札 本人を確かめて出した"],[["arrival:other","check:number","run"],"別の人に渡った"],[["check:staff","run"],"書物はどこにあるか 窓口に残った"],[["arrival:spoken","run"],"窓口の案内 受け取れなかった"],[["cue:both","run"],"書物はどこにあるか 本人が受け取った"]]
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
