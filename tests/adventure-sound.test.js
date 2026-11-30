import assert from 'node:assert/strict';
import test from 'node:test';
import {playSound, prepareSound, setSoundEnabled} from '../src/adventure-sound.js';

test('rapid selections are quiet without suppressing story, completion, or unlock cues', async t => {
  const played = [];
  const original = globalThis.AudioContext;
  t.after(() => { globalThis.AudioContext = original; });
  globalThis.AudioContext = class {
    currentTime = 0;
    state = 'running';
    destination = {};

    createGain() {
      return {
        gain: {setValueAtTime() {}, exponentialRampToValueAtTime() {}, setTargetAtTime() {}},
        connect(target) { return target; },
      };
    }

    createOscillator() {
      return {
        frequency: {},
        connect(target) { return target; },
        start() { played.push(this.frequency.value); },
        stop() {},
      };
    }
  };
  await prepareSound();
  playSound('select');
  playSound('select');
  playSound('story');
  playSound('complete');
  playSound('unlock');
  setSoundEnabled(false);
  playSound('story');
  assert.deepEqual(played, [523, 440, 523, 659, 587, 523, 659, 784, 392, 587, 784]);
});
