import test from 'node:test';
import assert from 'node:assert/strict';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

const frame = 'workshop-estimate-the-frame-time-and-memory-traffic-of-a-lantern-shader';
const bounds = 'workshop-skip-enclosed-objects-that-cannot-be-the-first-ray-hit';
const game = 'workshop-compare-game-platforms-by-memory-heat-display-and-network-budgets';
const read = (id,stage,...actions) => Object.fromEntries(replayWorkshopExperiment(id,stage,[...actions,'run']).readings);

test('Lower resolution cuts traffic in both axes, while changing pace changes the deadline', () => {
  assert.equal(read(frame,0,'screen:full','pace:60')['一秒に運ぶ量'],'368.64 MB');
  assert.equal(read(frame,0,'screen:half','pace:60')['一秒に運ぶ量'],'92.16 MB');
  assert.equal(read(frame,1,'screen:full','pace:30')['一秒に数える回数'],73728000);
  assert.equal(read(frame,1,'screen:full','pace:30')['一枚を仕上げる猶予'],'33.33 ms');
  assert.deepEqual(read(frame,2,'layout:spread','marks:mix'),{
    色の控えの並び:'離した棚へ並べる',模様の並べ方:'二つの模様を交互に並べる',
    色の控えを棚から運んだ回数:4,持ち場へ指図を出した回数:2,
  });
});

test('Pruning keeps the nearest hit, but stale bounds can hide a moved object', () => {
  const keep = read(bounds,1,'policy:keep');
  const prune = read(bounds,1,'policy:prune');
  assert.equal(keep['最初に当たった距離'],prune['最初に当たった距離']);
  assert.equal(keep['中まで調べた置物'],'4個');
  assert.equal(prune['中まで調べた置物'],'2個');
  assert.equal(read(bounds,2,'method:old')['最初に当たった距離'],3);
  const fresh=read(bounds,2,'method:fresh');
  assert.equal(fresh['最初に当たった距離'],read(bounds,2,'method:direct')['最初に当たった距離']);
  assert.equal(fresh['調べ直した箱'],'1個');
});

test('A smaller art set fits the portable board and local drawing bypasses the congested route', () => {
  assert.match(read(game,0,'device:small','art:rich')['記録棚'],/不足/);
  assert.match(read(game,0,'device:small','art:simple')['記録棚'],/足りる/);
  assert.equal(read(game,1,'place:hall','signal:near')['遊びに間に合うか'],'間に合う');
  assert.equal(read(game,1,'place:hall','signal:crowded')['遊びに間に合うか'],'間に合わない');
  assert.equal(read(game,1,'place:local','signal:crowded')['遊びに間に合うか'],'間に合う');
});
