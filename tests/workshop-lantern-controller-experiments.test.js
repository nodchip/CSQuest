import assert from 'node:assert/strict';
import test from 'node:test';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

test('workshop-assemble-a-small-microcontroller-lantern-program-from-state-clock-and-output compares the observed results before it advances',()=>{
  const id='workshop-assemble-a-small-microcontroller-lantern-program-from-state-clock-and-output';
  const scenes=[
    [[["clock:connected","output:connected","instructions:ledger","run"],"2拍後 点いた"],[["clock:removed","run"],"2拍後 消えたまま"],[["clock:connected","output:removed","run"],"灯りへのつなぎ目が外れている"],[["output:connected","instructions:desk","run"],"台から手順が消え"]],
    [[["layout:small","place:desk","lead:correct","delay:early","run"],"約束の3拍までに点いた"],[["layout:large","run"],"仕掛けが収まらない"],[["layout:small","place:fixture","lead:wrong","run"],"灯りに届かなかった"],[["lead:correct","delay:late","run"],"約束の3拍を過ぎた"],[["delay:early","run"],"灯りが点くまで 2拍"]]
  ];
  for(const [stage,scene] of scenes.entries()){
    const actions=[];
    assert.equal(replayWorkshopExperiment(id,stage,actions).done,false);
    for(const [trial,expected] of scene){
      actions.push(...trial);
      assert.ok(replayWorkshopExperiment(id,stage,actions).observations.at(-1).includes(expected),expected);
    }
    assert.equal(replayWorkshopExperiment(id,stage,actions).done,true);
  }
});

test('workshop-debug-a-light-controller-by-fixing-the-adapter-units-and-missing-value compares the observed results before it advances',()=>{
  const id='workshop-debug-a-light-controller-by-fixing-the-adapter-units-and-missing-value';
  const scenes=[
    [[["input:normal","convert:raw","run"],"灯りに渡った値 2500"],[["convert:convert","run"],"灯りに渡った値 2.5"],[["input:below","convert:raw","run"],"灯り 点いた"],[["convert:convert","run"],"灯り 消えたまま"],[["input:limit","run"],"灯り 点いた"]],
    [[["input:zero","missing:keep","run"],"灯り 消えたまま"],[["input:missing","missing:zero","run"],"灯りに渡った値 0"],[["missing:keep","run"],"灯り 読めない"],[["input:old","run"],"3拍前"]]
  ];
  for(const [stage,scene] of scenes.entries()){
    const actions=[];
    assert.equal(replayWorkshopExperiment(id,stage,actions).done,false);
    for(const [trial,expected] of scene){
      actions.push(...trial);
      assert.ok(replayWorkshopExperiment(id,stage,actions).observations.at(-1).includes(expected),expected);
    }
    assert.equal(replayWorkshopExperiment(id,stage,actions).done,true);
  }
});
