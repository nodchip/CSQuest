import test from 'node:test';
import assert from 'node:assert/strict';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';

const play = 'workshop-implement-and-test-an-original-three-turn-lantern-game-in-the-browser';
const behavior = 'workshop-connect-game-rules-emerging-play-and-the-experience-players-report';
const portable = 'workshop-port-a-small-game-and-check-input-save-rendering-and-localization-on-each-platform';
const read = (id,stage,...actions) => Object.fromEntries(replayWorkshopExperiment(id,stage,actions).readings);

test('The same lantern game must be won, allowed to expire, and resumed after resetting', () => {
  const win=['east','east','west'];
  assert.equal(read(play,0,...win)['使った手'],3);
  assert.equal(replayWorkshopExperiment(play,0,win).done,false);
  assert.equal(replayWorkshopExperiment(play,0,[...win,'restart','wait','east','east']).done,true);
  assert.equal(read(play,0,'wait','east','east','west')['西の灯り'],'消灯');
  assert.equal(replayWorkshopExperiment(play,1,['east','save','restore','west']).done,false);
  const resumed=['east','save','restart','restore','west'];
  assert.equal(replayWorkshopExperiment(play,1,resumed).done,true);
  assert.equal(read(play,1,...resumed)['使った手'],2);
});

test('Adding a fourth turn changes the exploring route but leaves the planned route intact', () => {
  const observe = (visitor,limit) => read(behavior,1,'visitor:'+visitor,'limit:'+limit,'run');
  assert.equal(observe('explore',3)['遊びの結果'],'時間切れ');
  assert.equal(observe('explore',4)['遊びの結果'],'両方の灯りが点いた');
  assert.equal(observe('planned',3)['旅人が選んだ順'],observe('planned',4)['旅人が選んだ順']);
  assert.notEqual(observe('planned',3)['旅人の感想'],observe('planned',4)['旅人の感想']);
});

test('Ported controls, old records, and translated layout can be checked independently', () => {
  const port = (...actions) => read(portable,0,'device:pocket',...actions,'run');
  assert.equal(port('mapping:old')['西の灯り'],'消灯');
  assert.equal(port('mapping:fixed')['西の灯り'],'点灯');
  assert.match(port('record:old','reader:current')['途中の記録'],/そのまま残った/);
  assert.match(port('record:old','reader:both')['途中の記録'],/2手で両方/);
  const layout=(type) => read(portable,1,'device:pocket','language:long','layout:'+type,'run');
  assert.equal(layout('single')['端からはみ出す文字'],6);
  assert.equal(layout('wrap')['端からはみ出す文字'],0);
  assert.equal(layout('wrap')['見える行'],2);
});
