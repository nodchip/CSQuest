import test from 'node:test';
import assert from 'node:assert/strict';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

test("workshop-read-who-did-what-and-what-a-messenger-only-intends computes records before advancing",()=>{
  const id="workshop-read-who-did-what-and-what-a-messenger-only-intends";
  const scenes=[[[["letter:active", "run"], "荷を渡した人 サキ"], [["letter:passive", "run"], "荷を受け取った人 リカ"], [["letter:reverse", "run"], "荷を渡した人 リカ"]], [[["record:split", "run"], "共通して記録にある門 見つからなかった"], [["record:shared", "run"], "共通して記録にある門 北門"], [["record:missing", "run"], "片方の記録がない"]], [[["event:before", "run"], "荷を渡したあと"], [["event:during", "run"], "荷を渡している途中"], [["event:unclear", "run"], "門が閉じたかは書かれていない"]], [[["message:think", "run"], "使者の言葉からは未確認"], [["message:wish", "run"], "使者の言葉に書けること 願い"], [["message:plan", "run"], "使者の言葉に書けること これからの予定"], [["message:done", "run"], "係によれば通行止め"]]];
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
test("workshop-count-tagged-words-across-language-archives computes records before advancing",()=>{
  const id="workshop-count-tagged-words-across-language-archives";
  const scenes=[[[["job:grammar", "book:opinion", "run"], "必要な印が載っていない"], [["book:grammar", "run"], "この仕事の答え合わせ できる"], [["job:mirror", "book:mirror", "run"], "別の土地の同じ意味の文"], [["job:opinion", "book:opinion", "run"], "良かったかどうかの印"]], [[["area:port", "kind:motion", "run"], "帳面の中の割合 25.0%"], [["area:hills", "run"], "帳面の中の割合 33.3%"], [["kind:helper", "run"], "帳面の中の割合 50.0%"]], [[["area:port", "mode:labels", "run"], "済んだと読めた札 2枚"], [["area:hills", "run"], "まだ読めない札 3枚"], [["mode:words", "run"], "まだ読めない札 0枚"]]];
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
