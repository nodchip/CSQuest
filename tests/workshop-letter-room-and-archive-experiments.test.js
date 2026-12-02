import test from 'node:test';
import assert from 'node:assert/strict';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

test("workshop-ask-what-it-means-for-the-letter-room-to-understand computes records before advancing",()=>{
  const id="workshop-ask-what-it-means-for-the-letter-room-to-understand";
  const scenes=[[[["letter:moon", "view:clerk", "run"], "運び先は知らない"], [["view:whole", "run"], "荷を井戸へ運んだ"], [["letter:star", "run"], "荷を納屋へ運んだ"]], [[["map:old", "check:walk", "run"], "手当て所まで3分で着いた"], [["map:new", "check:reply", "run"], "まだ歩いていない"], [["check:walk", "run"], "閉じた橋で引き返した"]], [[["record:words", "run"], "この挨拶には自然に返事をした"], [["record:trip", "run"], "雨の日には手当て所まで着かなかった"], [["record:both", "run"], "今回の記録からは分からない"]]];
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
test("workshop-arrange-the-archive-of-ideas-about-intelligent-machines computes records before advancing",()=>{
  const id="workshop-arrange-the-archive-of-ideas-about-intelligent-machines";
  const scenes=[[[["order:written", "run"], "見本を持ち寄る計画 2年目"], [["order:event", "run"], "見本を持ち寄る計画 3年目"]], [[["order:lamp", "pack:lamp", "run"], "箱に足りない品 なし"], [["order:bell", "run"], "箱に足りない品 鈴とひも"], [["pack:bell", "run"], "箱に足りない品 なし"]], [[["tool:shape", "sample:shape", "run"], "箱からの返事 屋根の絵"], [["tool:word", "run"], "この箱の見本ではない"], [["sample:word", "run"], "同じ意味を伝える港の言い方"]], [[["clue:round", "run"], "両側で等しい長さが確認できた"], [["clue:long", "run"], "両側に結び付く記録がない"]]];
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
