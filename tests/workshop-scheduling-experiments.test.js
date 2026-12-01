import test from 'node:test';
import assert from 'node:assert/strict';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

const counters = 'workshop-four-orders-at-the-counters';
const resources = 'workshop-give-each-job-enough';
const clock = 'workshop-make-a-clock-for-jobs';
const tradeoffs = 'workshop-choose-what-the-queue-should-protect';
const observe = (id, stage, ...actions) => Object.fromEntries(
  replayWorkshopExperiment(id, stage, [...actions,'run']).readings);

test('Parallel counters and pipelined stages keep separate timing constraints', () => {
  assert.match(observe(counters,1,'workers:2','layout:first')['各注文が終わる時刻'], /白 16拍$/);
  assert.match(observe(counters,1,'workers:2','layout:spread')['各注文が終わる時刻'], /白 4拍$/);
  const queued = observe(counters,2,'accept:soon');
  assert.equal(queued['二件を預かっている時間'],3);
  assert.equal(queued['同時に加工した件数の最大'],1);
  assert.match(observe(counters,3,'layout:stages','work:3')['返事を渡し終える時刻'], /白 15拍$/);
  assert.match(observe(counters,3,'layout:stages','work:5')['返事を渡し終える時刻'], /白 23拍$/);
});

test('Space freed for a finished ledger and its working notes is accounted for separately', () => {
  assert.equal(observe(resources,1,'plan:shelf')['足りないもの'],'控えを置く棚');
  assert.equal(observe(resources,1,'plan:short')['足りないもの'],'なし');
  assert.equal(observe(resources,2,'send:whole')['送り終えるまで'],'まだ送れない');
  assert.equal(observe(resources,2,'send:split')['送り終えるまで'],'2拍');
  const after = observe(resources,3,'stage:saved');
  assert.equal(after['控えを置く棚'],'3 / 8');
  assert.equal(after['台帳をしまう棚'],'9 / 12');
});

test('Handing over the turn respects the current queue', () => {
  const first = replayWorkshopExperiment(clock,1,['C']);
  assert.equal(Object.fromEntries(first.readings)['時刻'],0);
  const partial = replayWorkshopExperiment(clock,1,['C','A','B','C']);
  assert.equal(Object.fromEntries(partial.readings)['鈴'],'時刻3に完了');
  assert.equal(partial.done,false);
  const all = replayWorkshopExperiment(clock,1,[...partial.history,'A','B','A']);
  assert.equal(Object.fromEntries(all.readings)['ランプ'],'時刻6に完了');
  assert.equal(all.done,true);
});

test('Time to change tools can erase the gain from urgent work and shift the preferred order', () => {
  assert.equal(observe(tradeoffs,1,'choice:interrupt','cost:3')['急ぎが終わる時刻'],5);
  assert.equal(observe(tradeoffs,1,'choice:finish','cost:3')['急ぎが終わる時刻'],4);
  assert.equal(observe(tradeoffs,2,'order:aging')['待っている急ぎ'],'1件');
  assert.equal(observe(tradeoffs,3,'goal:urgent','choice:interrupt')['今日の締切'],'間に合った');
  assert.equal(observe(tradeoffs,3,'goal:all','choice:interrupt')['今日の締切'],'間に合わなかった');
});
