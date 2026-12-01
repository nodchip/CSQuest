import assert from 'node:assert/strict';
import test from 'node:test';
import {newEntrances} from '../src/new-entrances.js';
import {replayWorkshopExperiment, workshopExperimentLimit} from '../src/workshop-experiments.js';

const cases = {
  'workshop-build-a-circuit-that-follows-the-inputs': [
    [[["input:001"],"この桁の出力 1"],[["input:011"],"次の桁への繰り上がり 1"],[["input:111"],"この桁の出力 1"]],
    [[["device:select","input:00"],"届いた信号 0"],[["input:01"],"届いた信号 1"],[["device:decode","input:10"],"0010"]],
    [[["input:01","enable:0"],"次の板の出力 0"],[["enable:1"],"次の板の出力 1"],[["input:11"],"最初の板の出力 0"]],
    [[["gate:AND"],"一致しなかった入力"],[["gate:OR"],"足し算と一致 8 / 8"]],
  ],
  'workshop-build-a-clocked-calculation-bench': [
    [[["bells:0"],"0 → 0 → 0"],[["bells:1"],"1 → 0 → 0"],[["bells:2"],"0 → 1 → 0"]],
    [[["work:add","right:5"],"0010"],[["work:both"],"0101"]],
    [[["initial:13","steps:2"],"繰り上がり 1"],[["steps:3"],"棚2にある数 2"],[["steps:4"],"次に読む札 4"],[["initial:11"],"次に読む札 6"]],
    [[["steps:0"],"次に読む札 0"],[["steps:1"],"作業の数 13"],[["steps:2"],"繰り上がり 1"],[["steps:3"],"棚2にある数 2"],[["steps:4"],"次に読む札 4"]],
  ],
  'workshop-check-the-circuit-after-wiring': [
    [[["stage:logic","have:design"],"入出力を照合"],[["stage:shape"],"部品とつなぐ場所を決定"],[["stage:wiring"],"資料が足りず待機"],[["have:parts"],"配線と遅れを見積もる"],[["stage:machine","have:report"],"基板で確認する項目"]],
    [[["phase:placed","speed:380"],"目標 間に合う"],[["phase:wired"],"目標 間に合わない"],[["speed:25"],"目標 間に合う"]],
    [[["mapping:right","bell:first"],"0 → 1 → 0"],[["bell:hold"],"0 → 0 → 1"],[["mapping:other"],"0 → 0 → 0"]],
    [[["space:12","pins:assigned"],"置き場が足りない"],[["space:20","pins:automatic"],"基板の端子を確認する必要"],[["pins:assigned"],"実機で測定する"]],
  ],
  'workshop-prepare-two-transfers-for-one-clock': [
    [[["mode:same","clocks:1"],"Aの値 5、Bの値 3"],[["mode:serial"],"Aの値 5、Bの値 5"],[["mode:same","clocks:2"],"Aの値 3、Bの値 5"]],
    [[["mode:direct","bell:0"],"出口の灯り 1"],[["mode:memory"],"出口の灯り 0"],[["bell:1"],"出口の灯り 1"]],
    [[["count:one","arrange:together"],"台が足りない"],[["arrange:serial"],"終えた刻 3"],[["count:two","arrange:together"],"終えた刻 2"]],
    [[["count:one","arrange:serial","limit:2"],"締切 間に合わない"],[["count:two","arrange:together"],"締切 間に合う"]],
  ],
  'workshop-wait-until-the-signal-can-arrive': [
    [[["path:whole","clock:3.2"],"4.3 ns"],[["path:split"],"次の鐘に 間に合う"],[["path:whole","clock:4.5"],"次の鐘に 間に合う"]],
    [[["medium:fast"],"約束 間に合う"],[["medium:slow"],"約束 間に合わない"]],
    [[["mode:unsafe"],"青に残った数 1"],[["mode:stall"],"青に残った数 3"],[["mode:forward"],"青に残った数 3"]],
    [[["path:whole","jobs:1"],"最初の仕事が終わるまで 4.5 ns"],[["path:split"],"最初の仕事が終わるまで 6.4 ns"],[["path:whole","jobs:3"],"最後の仕事が終わるまで 13.5 ns"],[["path:split"],"最後の仕事が終わるまで 12.8 ns"]],
  ],
};

for (const [id, stages] of Object.entries(cases)) {
  test(id + ' runs the circuit for the selected conditions', () => {
    const {scenarios} = newEntrances[id];
    assert.equal(scenarios.length, stages.length);
    assert.ok(scenarios.every(scene => !scene.operationTrial));
    for (const [stage, trials] of stages.entries()) {
      const actions = [];
      assert.equal(replayWorkshopExperiment(id, stage, actions).done, false);
      for (const [index, [controls, expected]] of trials.entries()) {
        actions.push(...controls);
        const before = replayWorkshopExperiment(id, stage, actions);
        assert.equal(before.done, false);
        actions.push('run');
        const result = replayWorkshopExperiment(id, stage, actions);
        assert.ok(result.observations.at(-1).includes(expected), result.observations.at(-1));
        assert.equal(result.done, index === trials.length - 1);
      }
      assert.ok(actions.length <= workshopExperimentLimit);
    }
  });
}
