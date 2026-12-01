import test from 'node:test';
import assert from 'node:assert/strict';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

const shelf = 'workshop-record-before-moving-the-shelf';
const ledger = 'workshop-recover-the-last-committed-ledger';
const delivery = 'workshop-recover-a-delivery-without-duplicating-it';
const view = result => Object.fromEntries(result.readings);
const observe = (id,stage,...actions) => view(replayWorkshopExperiment(id,stage,[...actions,'run']));

test('A saved seal is what makes the shelf update recoverable', () => {
  const wrong = replayWorkshopExperiment(shelf,1,['reserve']);
  assert.equal(view(wrong)['終えた手順'],'0 / 5');
  const before = replayWorkshopExperiment(shelf,1,['record','probe']);
  assert.equal(view(before)['棚の状態'],'変更前');
  const sealed = replayWorkshopExperiment(shelf,1,[...before.history,'seal','probe']);
  assert.equal(view(sealed)['棚の状態'],'変更後');
  assert.equal(view(sealed)['空き表に使用中と書いた'],'いいえ');
  assert.equal(replayWorkshopExperiment(shelf,1,[...sealed.history,'reserve','attach','clear']).done,true);
  assert.equal(observe(ledger,0,'mode:plain','stop:1')['棚の状態'],'空き表と巻物の行き先が食い違う');
});

test('A checkpoint opens the new version only after the bookmark is saved', () => {
  assert.equal(observe(ledger,1,'stop:2')['最初に開く版'],'変更前の版');
  assert.equal(observe(ledger,1,'stop:3')['最初に開く版'],'新しい版');
  assert.equal(observe(ledger,3,'source:lost','backup:none')['戻せた台帳'],'戻せない');
  assert.equal(observe(ledger,3,'source:lost','backup:copy')['戻せた台帳'],'変更前の控え');
});

test('A retry needs the right device state and does not have to duplicate the order', () => {
  const wrong = replayWorkshopExperiment(delivery,0,['retry']);
  assert.match(wrong.observations.at(-1),/状態を確かめ/);
  const checked = replayWorkshopExperiment(delivery,0,['inspect','collect','case:stuck','inspect','quiesce','reset','retry','collect']);
  assert.equal(checked.done,true);
  assert.equal(observe(delivery,1,'mode:always','delivery:received')['品を出した回数'],2);
  assert.equal(observe(delivery,1,'mode:number','delivery:received')['品を出した回数'],1);
  assert.equal(observe(delivery,2,'order:ahead')['古い返事が届いた先'],'次の仕事');
  assert.equal(observe(delivery,2,'order:after')['古い返事が届いた先'],'前の仕事');
});
