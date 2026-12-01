import test from 'node:test';
import assert from 'node:assert/strict';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

const reservation = 'workshop-compare-a-relational-join-and-a-keyed-notice-document-for-a-web-service';
const group = 'workshop-combine-large-query-partitions-by-count-and-sum-in-a-repeatable-interactive-analysis';
const support = 'workshop-clean-support-records-and-keep-track-of-whose-data-is-missing';
const observe = (id,stage,...actions) => Object.fromEntries(
  replayWorkshopExperiment(id,stage,[...actions,'run']).readings);

test('A shared sailing time updates both bookings, while a copied time needs separate edits', () => {
  assert.equal(observe(reservation,0,'store:lookup')['青の予約札から読める時刻'],'09:20');
  assert.equal(observe(reservation,0,'store:copy')['青の予約札から読める時刻'],'09:10');
  assert.equal(observe(reservation,0,'store:copy')['古い時刻を案内する予約札'],'1枚');
  assert.equal(observe(reservation,1,'request:late','way:number')['読んだ案内の枚数'],0);
  assert.match(observe(reservation,1,'request:late','way:scan')['渡した案内'],/^西便 /);
});

test('Totals and counts retain the weights of unequal partitions', () => {
  assert.equal(observe(group,0,'place:all','item:all')['札の枚数'],200000);
  assert.equal(observe(group,0,'place:east','item:herbs')['ひと荷あたりの平均'],4);
  assert.equal(observe(group,1,'method:means')['出した平均'],6.5);
  assert.equal(observe(group,1,'method:totals')['出した平均'],8);
});

test('Unknown notes, duplicates and records from the future affect the evidence differently', () => {
  assert.equal(observe(support,0,'unit:keep','blank:unknown','duplicate:fold')['平均として出た数字'],27);
  const cleaned = observe(support,0,'unit:convert','blank:unknown','duplicate:fold');
  assert.equal(cleaned['平均として出た数字'],4);
  assert.equal(cleaned['分からない記録'],'1枚');
  assert.equal(observe(support,1,'source:late')['相談の日にまだなかった札'],'1枚');
  assert.equal(observe(support,2,'source:extra')['南の記録で手伝いが必要だった割合'],'35％');
  assert.equal(observe(support,2,'source:extra')['南でまだ記録がない人'],'60人');
});
