import test from 'node:test';
import assert from 'node:assert/strict';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

test("workshop-check-the-messenger-when-words-and-pictures-disagree computes records before advancing",()=>{
  const id="workshop-check-the-messenger-when-words-and-pictures-disagree";
  const scenes=[[[["from:first", "request:dock", "run"], "近道です"], [["from:second", "run"], "橋を渡る"], [["from:first", "request:rain", "run"], "閉じた橋を勧めている"], [["from:second", "run"], "返事を書いた相手 港の案内係"]], [[["source:image", "run"], "積んだ棚 緑の棚"], [["source:voice", "run"], "元のひもは確かめていない"], [["source:check", "run"], "ひもは赤。絵は前の荷だった"]], [[["request:dock", "rule:keyword", "run"], "近くの橋を渡ってください"], [["request:rain", "run"], "近くの橋を渡ってください"], [["rule:status", "run"], "峠へ向かってください"]], [[["sign:moon", "key:reply", "run"], "印の見本どおりの返事 三角"], [["sign:star", "run"], "運び先は見本に書いていない"], [["key:meaning", "run"], "納屋へ運ぶ"]]];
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
test("workshop-read-five-separate-features-of-a-moving-market computes records before advancing",()=>{
  const id="workshop-read-five-separate-features-of-a-moving-market";
  const scenes=[[[["rear:open", "view:front", "run"], "手前からは分からない"], [["rear:shut", "run"], "手前からは分からない"], [["view:both", "run"], "奥の扉で止まる"], [["rear:open", "run"], "通り抜けられるか 通れる"]], [[["other:wait", "run"], "細い道を抜けた"], [["other:enter", "run"], "道の中で出会い止まった"]], [[["surface:dry", "run"], "横へ滑る札 0枚"], [["surface:wet", "run"], "横へ滑る札 1枚"]], [[["market:live", "beats:0", "run"], "交差点 空いている"], [["beats:2", "run"], "交差点 向こうの荷車がいる"], [["market:still", "run"], "交差点 空いている"]], [[["model:cells", "tick:half", "run"], "2番の区画"], [["model:scale", "run"], "2.5目盛り"], [["tick:next", "run"], "3目盛り"]], [[["sight:near", "beats:0", "run"], "角の先は分からない"], [["sight:wide", "run"], "相手の荷車 1番の目印"], [["beats:2", "run"], "交差点で待つ"]]];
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
