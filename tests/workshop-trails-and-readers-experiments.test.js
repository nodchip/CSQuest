import test from 'node:test';
import assert from 'node:assert/strict';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

test("workshop-reach-the-far-gate-by-reusing-the-middle-check computes records before advancing",()=>{
  const id="workshop-reach-the-far-gate-by-reusing-the-middle-check";
  const scenes=[[[["stop:wood", "run"], "中継から東門まで 3歩"], [["stop:pass", "run"], "両側とも二歩以内 届く"], [["stop:valley", "run"], "西門から中継まで 3歩"]], [[["length:4", "desk:reuse", "run"], "机に同時に置く札の最大 3枚"], [["length:16", "run"], "机に同時に置く札の最大 5枚"], [["desk:keep", "run"], "机に同時に置く札の最大 31枚"]], [[["bits:2", "mode:halt", "run"], "戻るか止まるまでに通った並び 4通り"], [["bits:4", "run"], "戻るか止まるまでに通った並び 16通り"], [["mode:cycle", "run"], "同じ並びに戻った"]]];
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
test("workshop-choose-which-reading-device-has-enough-memory computes records before advancing",()=>{
  const id="workshop-choose-which-reading-device-has-enough-memory";
  const scenes=[[[["band:yes", "run"], "門 開いた"], [["band:no", "run"], "門 閉じたまま"], [["band:early", "run"], "青 → 青赤 → なし"]], [[["order:fits", "run"], "すべて閉じた"], [["order:cross", "run"], "角箱が内側にあり"], [["order:open", "run"], "丸箱が開いたまま"]], [[["strip:pairs", "run"], "できた組 2組"], [["strip:missing", "run"], "組を作れない札が残った"], [["strip:mixed", "run"], "色が順にまとまっていない"]], [[["strip:blue", "run"], "写し終えた帯 青・赤・赤"], [["strip:red", "run"], "開かず、機械は止まっていない"]]];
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
