import test from 'node:test';
import assert from 'node:assert/strict';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

const reflected = 'workshop-add-emission-and-two-reflected-light-directions';
const joined = 'workshop-connect-light-and-camera-subpaths-and-weight-shared-routes';
const wax = 'workshop-trace-light-inside-wax-and-check-the-edge-of-a-soft-shadow';
const read = (id,stage,...actions) => Object.fromEntries(replayWorkshopExperiment(id,stage,[...actions,'run']).readings);

test('A divider removes incoming light and the decoration still emits its own light', () => {
  const open = read(reflected,1,'shield:open','lamp:on');
  const blocked = read(reflected,1,'shield:shut','lamp:on');
  assert.equal(open['飾り自身の光'],blocked['飾り自身の光']);
  assert.equal(open['こちらへ届いた光の合計'] - blocked['こちらへ届いた光の合計'],3);
  assert.equal(read(reflected,2,'wall:bright')['壁を経由した光'],1);
  assert.equal(read(reflected,2,'wall:covered')['壁を経由した光'],0);
});

test('Balanced estimates have one shared contribution and equal means at the same draw count', () => {
  const balanced = read(joined,1,'rule:balance');
  assert.equal(balanced['窓の側の取り分'],.4);
  assert.equal(balanced['灯の側の取り分'],.6);
  assert.equal(balanced['取り分の合計'],1);
  const oneSide = read(joined,2,'plan:look');
  const twoSides = read(joined,2,'plan:both');
  assert.equal(oneSide['出やすさを加味した平均'],5);
  assert.equal(twoSides['出やすさを加味した平均'],5);
  assert.ok(twoSides['平均からのばらつきの大きさ'] < oneSide['平均からのばらつきの大きさ']);
});

test('Wax spreads light away from the entry point and a wider source creates a penumbra', () => {
  assert.equal(read(wax,0,'flower:wax')['離れた花びらから出る光'],'50%');
  assert.equal(read(wax,0,'flower:solid')['離れた花びらから出る光'],'0%');
  const wide = read(wax,1,'source:wide');
  assert.equal(wide['影の外に届く光'],'100%');
  assert.equal(wide['影の縁に届く光'],'75%');
  assert.equal(wide['影の中心に届く光'],'0%');
  assert.equal(read(wax,1,'source:point')['影の縁に届く光'],'0%');
});
