import test from 'node:test';
import assert from 'node:assert/strict';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

test("workshop-check-when-and-where-the-bridge-report-was-made computes records before advancing",()=>{
  const id="workshop-check-when-and-where-the-bridge-report-was-made";
  const scenes=[[[["order:arrived", "run"], "通行止めのため手前で止まる"], [["order:observed", "run"], "川橋を避けるよう伝えた"]], [[["bridge:open", "place:guess", "run"], "通れるか確かめていない"], [["bridge:check", "run"], "案内板で迂回路を案内"], [["place:ask", "run"], "井戸から峠へ迂回"]], [[["notes:enough", "run"], "井戸から峠を通る"], [["notes:history", "run"], "先週までの旅"], [["notes:noReport", "run"], "川橋の確認を待つ"]]];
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
test("workshop-count-the-votes-without-revealing-an-individual-answer computes records before advancing",()=>{
  const id="workshop-count-the-votes-without-revealing-an-individual-answer";
  const scenes=[[[["answer:yes", "run"], "朝の票が届く石 3つ／4つ"], [["answer:no", "run"], "朝の票が届く石 1つ／4つ"]], [[["votes:50", "run"], "石の分を調整した見積もり 50%"], [["votes:60", "run"], "石の分を調整した見積もり 70%"], [["votes:65", "run"], "石の分を調整した見積もり 80%"]], [[["times:1", "run"], "同じ「朝」の票がそろう起こりやすさ 3倍"], [["times:2", "run"], "同じ「朝」の票がそろう起こりやすさ 9倍"], [["times:3", "run"], "同じ「朝」の票がそろう起こりやすさ 27倍"]]];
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
