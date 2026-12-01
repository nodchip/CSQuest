import test from 'node:test';
import assert from 'node:assert/strict';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

const lantern = 'workshop-connect-light-sensor-readings-to-a-model-led-with-a-stable-threshold-band';
const resources = 'workshop-reserve-real-time-resources-and-limit-blocking-from-a-shared-record';
const bells = 'workshop-record-an-interrupt-quickly-and-defer-slower-work-until-the-main-loop';
const jobs = 'workshop-schedule-two-periodic-jobs-and-interpret-deadline-misses-and-jitter';
const observe = (id,stage,...actions) => Object.fromEntries(
  replayWorkshopExperiment(id,stage,[...actions,'run']).readings);

test('Separated thresholds reduce switching and a command does not confirm physical output', () => {
  assert.equal(observe(lantern,0,'rule:single')['点灯と消灯を切り替えた回数'],4);
  assert.equal(observe(lantern,0,'rule:band')['点灯と消灯を切り替えた回数'],2);
  const broken = observe(lantern,1,'sensor:dark','lamp:broken');
  assert.equal(broken['灯りに出した指示'],'点灯');
  assert.equal(broken['目で見た灯り'],'点いていない');
  assert.equal(observe(lantern,1,'sensor:bad')['灯りに出した指示'],'測り直すまで指示なし');
});

test('Reservation capacity and the wait for a shared ledger are independent', () => {
  assert.equal(observe(resources,0,'day:busy','plan:small')['足りないもの'],'時間と棚');
  assert.equal(observe(resources,0,'day:busy','plan:room')['足りないもの'],'なし');
  assert.equal(observe(resources,1,'rule:usual','hold:2')['急ぎの係が待った時間'],'5拍');
  assert.equal(observe(resources,1,'rule:boost','hold:2')['急ぎの係が待った時間'],'2拍');
});

test('A short handler records the next bell and restoration depends on the saved point', () => {
  assert.equal(observe(bells,0,'work:report')['聞き逃した回数'],1);
  assert.equal(observe(bells,0,'work:note')['聞き逃した回数'],0);
  assert.equal(observe(bells,1,'cause:bell')['再開する行'],2);
  assert.equal(observe(bells,1,'cause:ask')['再開する行'],3);
  assert.equal(observe(bells,1,'cause:bell','save:lose')['再開する行'],'続きの行が分からない');
});

test('Variation in starting times and missed deadlines are different observations', () => {
  assert.equal(observe(jobs,0,'order:short')['水車係の待ちの幅'],'1拍');
  assert.equal(observe(jobs,0,'order:short')['締切に遅れた仕事'],'0件');
  assert.equal(observe(jobs,0,'order:long')['水車係の待ちの幅'],'0拍');
  assert.equal(observe(jobs,1,'load:busy')['締切に遅れた仕事'],'5件');
});
