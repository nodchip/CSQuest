import test from 'node:test';
import assert from 'node:assert/strict';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

test("workshop-rename-the-tied-mark-before-substituting computes records before advancing",()=>{
  const id="workshop-rename-the-tied-mark-before-substituting";
  const scenes=[[[["name:moon", "run"], "空き欄が指すのは 中の係が渡す札"], [["name:star", "run"], "空き欄が指すのは 外から届いた札"]], [[["layout:repeat", "rule:tied", "run"], "欄に残った札 花・花"], [["layout:nested", "run"], "欄に残った札 花・葉"], [["rule:label", "run"], "中の係の札 間違って消した"]], [[["order:sun", "turns:1", "run"], "二枚目を待っている"], [["turns:2", "run"], "手元にある札 日"], [["order:cloud", "run"], "手元にある札 雲"]]];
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
test("workshop-step-through-the-counting-stones-until-a-rule-returns computes records before advancing",()=>{
  const id="workshop-step-through-the-counting-stones-until-a-rule-returns";
  const scenes=[[[["source:second", "next:add", "run"], "最後に受け取った石 6個"], [["source:first", "run"], "最後に受け取った石 3個"], [["source:zero", "next:keep", "run"], "最後に受け取った石 0個"], [["next:add", "run"], "最後に受け取った石 1個"]], [[["times:0", "run"], "石を足した回数 0回"], [["times:1", "run"], "石の数の移り変わり 2 → 3"], [["times:3", "run"], "仕事の終わりに渡す石 5個"]], [[["row:zero", "limit:2", "run"], "ここまでにゼロは返らなかった"], [["limit:4", "run"], "2番を返した"], [["row:none", "run"], "札を預けた番号 0 → 1 → 2 → 3"], [["row:blocked", "run"], "途中の札が返らず、先へ進めない"]]];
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
