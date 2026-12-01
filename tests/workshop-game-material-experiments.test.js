import test from 'node:test';
import assert from 'node:assert/strict';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

const media = 'workshop-select-media-representations-and-check-a-games-uncompressed-memory-needs';
const shade = 'workshop-replace-a-smooth-game-fragment-shader-with-a-two-band-shader';
const profile = 'workshop-inspect-a-game-loop-with-a-cpu-sampling-profiler-and-distinct-memory-measures';
const trial = (id,stage,...actions) => replayWorkshopExperiment(id,stage,[...actions,'run']);
const read = result => Object.fromEntries(result.readings);

test('Packing affects delivery independently of the decoded budget and the sign must match the cue time', () => {
  const loose=read(trial(media,0,'packageSize:36000','size:256','sound:2'));
  const tight=read(trial(media,0,'packageSize:18000','size:256','sound:2'));
  assert.equal(loose['手元で使う合計'],tight['手元で使う合計']);
  assert.equal(tight['開いた絵札'],262144);
  assert.equal(loose['送る荷の大きさの目安']-tight['送る荷の大きさの目安'],18000);
  assert.equal(tight['置き場'],'足りない');
  assert.equal(read(trial(media,0,'size:256','sound:1'))['置き場'],'足りる');
  assert.equal(read(trial(media,1,'notice:early','mute:off'))['橋が開いたこと'],'伝わらない');
  assert.equal(read(trial(media,1,'notice:onTime','mute:off'))['橋が開いたこと'],'伝わる');
});

test('Moving the boundary changes how many columns use each green without changing the board', () => {
  const left=trial(shade,1,'edge:0.25');
  const right=trial(shade,1,'edge:0.75');
  const darkColumns = ({width,pixels}) => Array.from({length:width},(_,x) => pixels[4*x+1]).filter(green=>green===51).length;
  assert.equal(darkColumns(left.picture),24);
  assert.equal(darkColumns(right.picture),72);
  assert.equal(left.picture.width,right.picture.width);
  assert.equal(left.picture.height,right.picture.height);
  assert.equal(left.picture.readPixels({createElement:()=>({getContext:()=>null})}),null);
});

test('A short job can disappear between sample marks and auxiliary space does not change the array size', () => {
  const miss=read(trial(profile,0,'interval:4','start:0'));
  const shifted=read(trial(profile,0,'interval:4','start:3'));
  assert.equal(miss['のぞいた回数'],shifted['のぞいた回数']);
  assert.equal(miss['灯をともす仕事を見た回数'],0);
  assert.equal(shifted['灯をともす仕事を見た回数'],1);
  const before=read(trial(profile,1,'points:4096','extras:none'));
  const after=read(trial(profile,1,'points:4096','extras:preloaded'));
  assert.equal(before['舟の点を置く広さ'],32768);
  assert.equal(after['舟の点を置く広さ'],before['舟の点を置く広さ']);
  assert.equal(after['工房で使う広さの合計']-before['工房で使う広さの合計'],32768);
});
