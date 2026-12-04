import test from 'node:test';
import assert from 'node:assert/strict';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

const blackboard = 'workshop-passing-lanterns';
const procedures = 'workshop-lantern-procedures';
const observe = (id, stage, ...conditions) => replayWorkshopExperiment(id, stage, [...conditions, 'run']);
const readings = result => Object.fromEntries(result.readings);
const written = result => readings(result)['机の黒板に書いてある数字'];

test('The first calculation and the final board are different observations', () => {
  const direct = observe(blackboard, 0, 'mode:direct');
  assert.equal(readings(direct)['1を足したときの答え'], 11);
  assert.equal(written(direct), 13);
  assert.equal(written(observe(blackboard, 0, 'mode:forward')), 12);
  assert.equal(written(observe(blackboard, 0, 'mode:reverse')), 11);
  assert.equal(written(observe(blackboard, 0, 'mode:copy')), 10);

  const shelf = observe(blackboard, 1, 'where:shelf');
  assert.match(shelf.prompt, /ノノが自分の札を「棚の黒板」に書き換える/);
  const retargeted = readings(shelf);
  assert.equal(retargeted['ノノの札が示す黒板の数字'], '99');
  assert.equal(retargeted['リラの札が示す黒板'], '机');
  assert.equal(retargeted['机の黒板に書いてある数字'], '11');
});

test('Interrupting copy-back leaves the original board unchanged', () => {
  const progress = ['mode:direct','stop:early','run','mode:forward'];
  const draft = replayWorkshopExperiment(blackboard, 3, progress);
  assert.match(draft.prompt, /机の黒板に書いてある数字はどう変わるでしょうか/);
  assert.equal(written(draft), undefined);
  assert.match(draft.observations.at(-2), /数字 11/);
  assert.equal(written(observe(blackboard, 3, ...progress)), 10);
  assert.equal(observe(blackboard, 3, ...progress).done, false);
  const finished = observe(blackboard, 3, ...progress, 'run', 'stop:finish');
  assert.equal(written(finished), 12);
  assert.equal(finished.done, true);
});

test('Reading a zero card differs from exhausting the cards', () => {
  const twice = readings(observe(procedures, 3, 'draw:2'));
  assert.equal(twice['2回目'], '「0」の札');
  assert.equal(twice['3回目'], undefined);
  const four = observe(procedures, 3, 'draw:2','run','draw:4');
  assert.equal(readings(four)['3回目'], '「3」の札');
  assert.equal(readings(four)['4回目'], '札がない');
  assert.equal(four.done, true);
});
