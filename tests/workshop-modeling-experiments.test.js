import test from 'node:test';
import assert from 'node:assert/strict';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

const segments='workshop-find-segment-crossings-and-nearest-points-on-the-workshop-floor';
const tessellate='workshop-tessellate-six-faces-and-orient-the-triangles-outwards';
const detail='workshop-choose-mesh-detail-from-screen-error-and-compare-modeling-costs';
const trial=(id,stage,...actions)=>replayWorkshopExperiment(id,stage,[...actions,'run']);
const read=result=>Object.fromEntries(result.readings);

test('Segment endpoints constrain intersections, projected distances and overlapping intervals',()=>{
  assert.equal(read(trial(segments,0,'rod:5','extend:no'))['線と棒が交わる場所'],'交わらない');
  assert.equal(read(trial(segments,0,'rod:5','extend:yes'))['線と棒が交わる場所'],'（5、0）');
  assert.equal(read(trial(segments,1,'card:5'))['札に一番近い場所'],'（4、0）');
  assert.equal(read(trial(segments,2,'start:2'))['重なる長さ'],2);
  assert.equal(read(trial(segments,2,'start:4'))['接する範囲'],'目盛り4だけ');
});

test('Complementary triangles cover the face, and sharing cube vertices removes boundary edges',()=>{
  const good=read(trial(tessellate,0,'cut:meet'));
  const bad=read(trial(tessellate,0,'cut:cross'));
  assert.equal(good['すき間の目印'],0);
  assert.deepEqual([bad['すき間の目印'],bad['重なった目印']],[72,56]);
  const apart=read(trial(tessellate,1,'join:apart'));
  const shared=read(trial(tessellate,1,'join:share'));
  assert.equal(apart['隣とつながらない辺'],24);
  assert.equal(shared['隣とつながらない辺'],0);
  assert.equal(shared['角の印']-shared['結んだ辺']+shared['三角形'],2);
  assert.notEqual(read(trial(tessellate,2,'order:outer'))['上の板の表が向く方'],
    read(trial(tessellate,2,'order:inner'))['上の板の表が向く方']);
});

test('The tower needs more edges close up and denser grids grow faster than surface tiles',()=>{
  assert.equal(read(trial(detail,0,'distance:near','detail:coarse'))['一目盛りに収まるか'],'収まらない');
  assert.equal(read(trial(detail,0,'distance:near','detail:fine'))['一目盛りに収まるか'],'収まる');
  assert.equal(read(trial(detail,0,'distance:far','detail:coarse'))['一目盛りに収まるか'],'収まる');
  const low=read(trial(detail,1,'size:16')),high=read(trial(detail,1,'size:32'));
  assert.equal(high['表面を張る三角形'],4*low['表面を張る三角形']);
  assert.equal(high['中まで数えた区画'],8*low['中まで数えた区画']);
  const rule=(value)=>read(trial(detail,2,'method:rule','detail:'+value));
  assert.equal(rule('coarse')['届ける記録'],rule('fine')['届ける記録']);
  assert.equal(rule('coarse')['描く面']*3,rule('fine')['描く面']);
});
