import test from 'node:test';
import assert from 'node:assert/strict';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

const input = 'workshop-adapt-the-same-game-actions-to-keys-touch-controllers-and-tracking';
const engine = 'workshop-select-an-engine-and-development-tools-for-a-story-or-three-dimensional-game';
const iteration = 'workshop-iterate-a-game-interface-with-different-players-and-accessible-controls';
const trial = (id,stage,...actions) => replayWorkshopExperiment(id,stage,[...actions,'run']);
const read = result => Object.fromEntries(result.readings);

test('Device inputs converge on the same actions and an unread gesture does not confirm a route', () => {
  const outcomes = control => trial(input,0,'control:'+control).readings.slice(2).map(([,result])=>result);
  assert.deepEqual(outcomes('keys'),outcomes('touch'));
  assert.deepEqual(outcomes('keys'),outcomes('pad'));
  const blocked=read(trial(input,0,'control:gesture','tracking:pause'));
  const recovered=read(trial(input,0,'control:gesture','tracking:fallback'));
  assert.equal(blocked['手を上げる'],'読み取れず待つ');
  assert.equal(blocked['手を引く'],undefined);
  assert.equal(recovered['代わりの「決める」印'],'橋を選んだ');
  assert.equal(recovered['手を引く'],'道を選ぶところへ戻った');
  assert.equal(read(trial(input,1,'device:still','feedback:vibration'))['結果が分かるか'],'分からない');
  assert.equal(read(trial(input,1,'device:still','feedback:both'))['結果が分かるか'],'分かる');
});

test('A prototype can move a model without handling collisions, and permissions and target checks are independent', () => {
  const flat=read(trial(engine,0,'work:model','kit:flat'));
  assert.equal(flat['模型を動かす'],'通った');
  assert.equal(flat['ぶつかったところで止まる'],'止まった');
  assert.equal(read(trial(engine,0,'work:model','kit:model'))['ぶつかったところで止まる'],'通った');
  assert.equal(read(trial(engine,1,'art:borrowed','trial:target'))['渡せる見本'],'まだ');
  assert.equal(read(trial(engine,1,'art:cleared','trial:bench'))['渡せる見本'],'まだ');
  assert.equal(read(trial(engine,1,'art:cleared','trial:target'))['渡せる見本'],'確かめた');
});

test('Retesting with different visitors reveals barriers and later changes preserve previous routes', () => {
  const earlier=trial(iteration,1,'visitors:wide','design:full').readings.slice(2);
  const after=trial(iteration,1,'visitors:wide','design:follow').readings.slice(2);
  assert.deepEqual(after,earlier);
  assert.ok(after.every(([,result])=>result==='選び終えた'));
  const next=read(trial(iteration,1,'visitors:next','design:full'));
  assert.equal(next['日差しの下で読む旅人'],'文字が薄くて読めない');
  assert.equal(next['選んだあとで戻りたい旅人'],'取り消す方法がない');
  assert.ok(trial(iteration,1,'visitors:next','design:follow').readings.slice(2)
    .every(([,result])=>result==='選び終えた'));
});
