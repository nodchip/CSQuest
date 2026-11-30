const melodies = {
  select: [523],
  travel: [392, 523],
  complete: [523, 659, 784],
  unlock: [392, 587, 784],
  story: [440, 523, 659, 587],
};

let context, output, lastPlayed = -Infinity;
let enabled = true;

export function setSoundEnabled(value) {
  enabled = value;
  if (output) output.gain.setTargetAtTime(enabled ? 0.12 : 0, context.currentTime, 0.008);
}

export function prepareSound() {
  if (!enabled || !globalThis.AudioContext) return;
  try {
    if (!context) {
      context = new AudioContext();
      output = context.createGain();
      output.gain.value = 0.12;
      output.connect(context.destination);
    }
    return context.state === 'running' ? Promise.resolve() : context.resume().catch(() => {});
  } catch {
    // The game remains playable if this browser cannot create audio.
  }
}

export function playSound(cue) {
  if (!enabled || context?.state !== 'running') return;
  const now = context.currentTime;
  if (cue === 'select' && now - lastPlayed < 0.045) return;
  lastPlayed = now;
  for (const [index, frequency] of melodies[cue].entries()) {
    const start = now + index * 0.072;
    const oscillator = context.createOscillator();
    const envelope = context.createGain();
    oscillator.type = cue === 'select' ? 'sine' : 'triangle';
    oscillator.frequency.value = frequency;
    envelope.gain.setValueAtTime(0.0001, start);
    envelope.gain.exponentialRampToValueAtTime(0.28, start + 0.014);
    envelope.gain.exponentialRampToValueAtTime(0.0001, start + 0.14);
    oscillator.connect(envelope).connect(output);
    oscillator.onended = () => {
      oscillator.disconnect();
      envelope.disconnect();
    };
    oscillator.start(start);
    oscillator.stop(start + 0.15);
  }
}
