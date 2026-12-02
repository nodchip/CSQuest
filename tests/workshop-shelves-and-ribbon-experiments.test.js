import test from 'node:test';
import assert from 'node:assert/strict';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

test("workshop-teach-the-apprentices-how-to-estimate-work computes records before advancing",()=>{
  const id="workshop-teach-the-apprentices-how-to-estimate-work";
  const scenes=[[[["n:4", "where:missing", "run"], "番号を確かめた回数 4回"], [["n:8", "run"], "番号を確かめた回数 8回"], [["where:first", "run"], "番号を確かめた回数 1回"]], [[["orders:uniform", "run"], "八件の平均 4.5回"], [["orders:front", "run"], "八件の平均 2.625回"], [["orders:back", "run"], "八件の平均 6.375回"]], [[["n:4", "run"], "冊数を二つ掛け合わせた見積もりの差 12回"], [["n:8", "run"], "冊数を二つ掛け合わせた見積もりの差 56回"], [["n:16", "run"], "冊数を二つ掛け合わせた見積もりの差 240回"]], [[["keep:all", "run"], "机に必要な場所 25マス"], [["keep:last", "run"], "机に必要な場所 10マス"]], [[["method:line", "speed:1", "run"], "模型の時計 16拍"], [["method:halve", "run"], "番号を確かめた回数 5回"], [["speed:3", "run"], "模型の時計 15拍"]], [[["paths:20", "run"], "調べ終えるまでの見積もり 11秒"], [["paths:22", "run"], "調べ終えるまでの見積もり 42秒"], [["paths:30", "run"], "一分の締切 間に合わない"]]];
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
test("workshop-tell-exactly-which-half-the-pattern-remembers computes records before advancing",()=>{
  const id="workshop-tell-exactly-which-half-the-pattern-remembers";
  const scenes=[[[["pair:reverse", "seal:colors", "run"], "左右とも使える色"], [["seal:copy", "run"], "1番目の色が合わない"], [["pair:same", "run"], "すべての色が順に合う"]], [[["pair:short", "run"], "左右で長さが違う"], [["pair:blank", "run"], "空の模様どうしで合う"], [["pair:long", "run"], "すべての色が順に合う"]], [[["pair:same", "seal:copy", "run"], "すべての色が順に合う"], [["seal:mirror", "run"], "1番目の色が合わない"], [["pair:reverse", "run"], "すべての色が順に合う"], [["seal:copy", "run"], "1番目の色が合わない"]]];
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
