import test from 'node:test';
import assert from 'node:assert/strict';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

test("workshop-extract-who-carried-what-and-whether-it-arrived computes records before advancing",()=>{
  const id="workshop-extract-who-carried-what-and-whether-it-arrived";
  const scenes=[[[["note:lamp", "run"], "渡った品 灯"], [["note:oil", "run"], "渡した人 ミナ"], [["note:wick", "run"], "渡した人 ユリ"]], [[["note:box", "run"], "配達の欄 配達済み"], [["note:oil", "run"], "配達の欄 未着"], [["note:wick", "run"], "配達の欄 予定"]], [[["check:first", "run"], "帳面の配達者 ミナ"], [["check:wait", "run"], "帳面の配達者 分からない"], [["check:confirm", "run"], "帳面の配達者 ユリ"]]];
  for(const [stage,trials] of scenes.entries()){
    const actions=[];
    assert.equal(replayWorkshopExperiment(id,stage,actions).done,false);
    for(const [trial,result] of trials){
      actions.push(...trial);
      const view=replayWorkshopExperiment(id,stage,actions);
      assert.match(view.observations.at(-1),new RegExp(result));
    }
    assert.equal(replayWorkshopExperiment(id,stage,actions).done,true);
  }
});
test("workshop-keep-a-negation-in-translation-even-when-word-overlap-is-high computes records before advancing",()=>{
  const id="workshop-keep-a-negation-in-translation-even-when-word-overlap-is-high";
  const scenes=[[[["action:shut", "until:dawn", "run"], "元の知らせと違う箇所 なし"], [["action:open", "run"], "灯が見えたときの門 開けた"], [["action:shut", "until:lamp", "run"], "元の知らせと違う箇所 待つ期限"]], [[["version:faithful", "run"], "見本と同じ一語 5／10"], [["version:reversed", "run"], "見本と同じ並びの二語 7／8"]], [[["job:search", "tool:search", "run"], "受け取ったもの 先に読む札の順"], [["job:translate", "run"], "別の控えが必要"], [["tool:translate", "run"], "別の土地の言い方で書いた知らせ"], [["job:assign", "tool:assign", "run"], "受け取ったもの 担当の係の名"]]];
  for(const [stage,trials] of scenes.entries()){
    const actions=[];
    assert.equal(replayWorkshopExperiment(id,stage,actions).done,false);
    for(const [trial,result] of trials){
      actions.push(...trial);
      const view=replayWorkshopExperiment(id,stage,actions);
      assert.match(view.observations.at(-1),new RegExp(result));
    }
    assert.equal(replayWorkshopExperiment(id,stage,actions).done,true);
  }
});
