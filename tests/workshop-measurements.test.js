import assert from 'node:assert/strict';
import test from 'node:test';
import {newEntrances} from '../src/new-entrances.js';
import {replayWorkshopExperiment, workshopExperimentLimit} from '../src/workshop-experiments.js';

const trials = {
  'workshop-adjust-a-joint-for-inertia-and-speed': [
    [[["push:4"],"動き始めの加速 2"],[["load:4"],"動き始めの加速 1"]],
    [[["gap:1","speed:0"],"腕に加える力 2"],[["speed:1"],"腕に加える力 1"],[["gap:0"],"腕に加える力 -1"]],
    [[["load:4","target:1"],"最後の角度"],[["target:3"],"力の上限 達した"]],
  ],
  'workshop-choose-a-rotation-for-a-lantern-between-two-key-poses': [
    [[["order:xy","mark:beam"],"（0, -1, 0）"],[["order:yx"],"（1, 0, 0）"]],
    [[["route:raw","part:0.5"],"観察した向き 180°"],[["route:short"],"観察した向き 0°"]],
  ],
  'workshop-accelerate-a-repeated-small-rotation-and-check-its-numerical-drift': [
    [[["method:direct","steps:64"],"角度から向きを計算した回数 64"],[["method:repeat"],"角度から向きを計算した回数 1"]],
    [[["method:repeat","steps:1024"],"長さのずれ"],[["method:correct"],"途中で長さを戻す"]],
  ],
  'workshop-place-a-two-joint-arm-and-hold-a-fragile-jar': [
    [[["shoulder:0","elbow:0"],"（2, 0）"],[["elbow:90"],"（1, 1）"],[["shoulder:90","elbow:-90"],"（1, 1）"]],
    [[["shoulder:0","elbow:90","target:near"],"腕が触れた"],[["shoulder:90","elbow:-90"],"腕が触れなかった"],[["shoulder:0","elbow:0","target:far"],"腕の長さでは届かない"]],
    [[["force:5"],"滑った"],[["force:7"],"支えられた"],[["force:9"],"割れた"]],
  ],
  'workshop-judge-when-round-cargo-touches-and-predict-its-rebound': [
    [[["mark:outside"],"表面からの距離 +1"],[["mark:inside"],"表面からの距離 -1"]],
    [[["radius:1"],"離れている"],[["radius:2"],"触れ合った"],[["radius:3"],"重なった"]],
    [[["bounce:0","speed:2"],"甲の速度 1"],[["bounce:0.5"],"甲の速度 0.5"],[["bounce:1"],"乙の速度 2"]],
  ],
  'workshop-track-a-cart-in-two-frames-and-remove-background-motion': [
    [[["position:left"],"差の合計 4"],[["position:middle"],"差の合計 10"],[["position:right"],"差の合計 0"]],
    [[["frame:border"],"右へ3"],[["frame:fence"],"右へ2"]],
    [[["time:before"],"印を見つけた"],[["time:hidden"],"位置は未確認"],[["time:after"],"印を見つけた"]],
  ],
};

for (const [id, stages] of Object.entries(trials)) {
  test(id + ' measures the chosen conditions', () => {
    const {scenarios} = newEntrances[id];
    assert.equal(scenarios.length, stages.length);
    assert.ok(scenarios.every(scene => !scene.operationTrial));
    for (const [stage, measurements] of stages.entries()) {
      const actions = [];
      assert.equal(replayWorkshopExperiment(id, stage, actions).done, false);
      for (const [index, [controls, expected]] of measurements.entries()) {
        actions.push(...controls);
        const setting = replayWorkshopExperiment(id, stage, actions);
        assert.equal(setting.done, false, 'a condition change should not submit the experiment');
        assert.equal(setting.history.length, actions.length);
        actions.push('run');
        const result = replayWorkshopExperiment(id, stage, actions);
        assert.ok(result.observations.at(-1).includes(expected), result.observations.at(-1));
        assert.equal(result.done, index === measurements.length - 1);
      }
      assert.ok(actions.length <= workshopExperimentLimit);
      assert.deepEqual(replayWorkshopExperiment(id, stage, ['invalid']).history, []);
    }
    assert.equal(replayWorkshopExperiment(id, stages.length, []), null);
  });
}

