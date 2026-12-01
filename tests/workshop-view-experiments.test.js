import test from 'node:test';
import assert from 'node:assert/strict';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

const paths = 'workshop-follow-a-metropolis-chain-of-light-paths-and-count-rejections';
const picture = 'workshop-see-what-exposure-focus-and-wavelength-change-in-a-picture';
const bridge = 'workshop-synthesize-a-view-and-mark-places-absent-from-both-images';
const read = (id,stage,...actions) => Object.fromEntries(replayWorkshopExperiment(id,stage,[...actions,'run']).readings);

test('Rejections keep the current path and longer sampling cannot visit a disconnected path', () => {
  assert.equal(read(paths,0,'route:dim','draw:0.25')['札を引いたあとの道'],'青の道');
  assert.equal(read(paths,0,'route:dim','draw:0.75')['札を引いたあとの道'],'金の道');
  const all = read(paths,1,'record:all');
  const moves = read(paths,1,'record:moves');
  assert.equal(all['書いた回数']-moves['書いた回数'],all['元の道に残った回数']);
  assert.notEqual(all['道ごとの記録'],moves['道ごとの記録']);
  assert.match(read(paths,2,'length:120','links:blocked')['道ごとの記録'],/赤の道 0回/);
  assert.doesNotMatch(read(paths,2,'length:120','links:all')['道ごとの記録'],/赤の道 0回/);
});

test('A longer exposure integrates motion, and both focus and the source spectrum affect the picture', () => {
  assert.equal(read(picture,0,'shutter:1')['中央に残る光'],0);
  assert.equal(read(picture,0,'shutter:4')['中央に残る光'],.5);
  const wide = read(picture,1,'subject:300','board:75','opening:12');
  const narrow = read(picture,1,'subject:300','board:75','opening:4');
  assert.equal(wide['くっきり映る板の位置'],60);
  assert.equal(wide['像のぼけの幅'],3*narrow['像のぼけの幅']);
  assert.equal(read(picture,1,'subject:300','board:60','opening:12')['像のぼけの幅'],0);
  assert.equal(read(picture,2,'source:white')['赤い光'],.75);
  assert.equal(read(picture,2,'source:blue')['赤い光'],0);
});

test('Foreground shifts more, and adding a view only fills the wall it observed', () => {
  const shift = read(bridge,0,'step:1');
  assert.equal(shift['欄干の印の位置'],4);
  assert.equal(shift['石壁の印の位置'],4.5);
  const first = read(bridge,1,'views:first');
  const both = read(bridge,1,'views:both');
  assert.equal(first['左側の壁'],'記録なし');
  assert.equal(both['左側の壁'],'二枚目');
  assert.equal(first['右側の壁'],both['右側の壁']);
  assert.equal(both['左端で見えるもの'],'手前の欄干');
});
