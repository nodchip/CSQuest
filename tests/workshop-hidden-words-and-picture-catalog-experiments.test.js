import test from 'node:test';
import assert from 'node:assert/strict';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

test("workshop-use-the-right-earlier-words-with-masked-attention computes records before advancing",()=>{
  const id="workshop-use-the-right-earlier-words-with-masked-attention";
  const scenes=[[[["mask:hide", "run"], "合わせた数 8"], [["mask:show", "run"], "合わせた数 16.308"]], [[["mode:letters", "run"], "二つの控え 同じになった"], [["mode:places", "run"], "二つの控え 区別できた"]], [[["method:same", "keep:discard", "run"], "次に使う数 4"], [["method:separate", "run"], "次に使う数 5"], [["keep:keep", "run"], "次に使う数 6"]]];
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
test("workshop-match-a-description-to-a-picture-without-using-a-fixed-image-label computes records before advancing",()=>{
  const id="workshop-match-a-description-to-a-picture-without-using-a-fixed-image-label";
  const scenes=[[[["mode:raw", "run"], "上に並ぶ絵 二枚は同点"], [["mode:angle", "run"], "上に並ぶ絵 橋の灯"]], [[["pairs:right", "run"], "橋の説明と橋の絵の近さ 0.949"], [["pairs:swapped", "run"], "橋の説明と油差しの絵の近さ 0.949"]], [[["shelf:old", "run"], "舟は描かれていない"], [["shelf:added", "run"], "説明に最も近い絵 青い橋と舟"]]];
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
