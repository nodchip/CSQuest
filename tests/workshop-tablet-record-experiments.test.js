import test from 'node:test';
import assert from 'node:assert/strict';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

test("workshop-encode-an-accepting-machine-record-as-conditions computes records before advancing",()=>{
  const id="workshop-encode-an-accepting-machine-record-as-conditions";
  const scenes=[[[["input:flower", "rules:all", "run"], "約束に合う記録 1件"], [["input:leaf", "run"], "約束に合う記録 0件"], [["rules:noStart", "run"], "花 → 花を覚えた → 点灯"], [["rules:noEnd", "run"], "葉 → 葉を覚えた → 消灯"]], [[["input:flower", "mark:flower", "run"], "三枚目 点灯"], [["mark:leaf", "run"], "前の板の印と合わない"], [["mark:both", "run"], "一枚に一つの印 二つの印がある"]], [[["rows:3", "width:2", "run"], "初めと終わりを含む確認札 6枚"], [["rows:5", "run"], "初めと終わりを含む確認札 10枚"], [["rows:9", "width:4", "run"], "初めと終わりを含む確認札 34枚"]]];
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
test("workshop-count-work-cells-without-counting-the-read-only-input computes records before advancing",()=>{
  const id="workshop-count-work-cells-without-counting-the-read-only-input";
  const scenes=[[[["route:straight", "run"], "書き足す帯で使った場所 2か所"], [["route:first", "run"], "書き足す帯で使った場所 3か所"], [["route:second", "run"], "機械が進んだ回数 8回"]], [[["route:first", "run"], "調べた道ではつかなかった"], [["route:second", "run"], "一つの道で使った場所の最大 2か所"], [["route:both", "run"], "一つの道で使った場所の最大 3か所"]], [[["notes:shape", "run"], "控えに合う場面 4通り"], [["notes:positions", "run"], "控えに合う場面 2通り"], [["notes:full", "run"], "控えに合う場面 1通り"]]];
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
