import type { JobKind } from '../game';

type TuneName = 'turkish' | 'italian' | 'french' | 'indian' | 'arabic' | 'ambient';

interface Tune {
  /** Semitones of the scale above the root. */
  scale: number[];
  root: number;
  /** Seconds per step. */
  step: number;
  /** Steps per bar; the melody repeats on a whole bar. */
  bar: number;
  /** Scale degrees with an optional length in steps; r is a rest. */
  melody: string;
}

const TUNES: Record<TuneName, Tune> = {
  turkish: { scale: [0, 1, 4, 5, 7, 8, 10], root: 62, bar: 8, step: 0.3, melody: '4:2 5 4 3 2:2 1 2:3 1 0:4 4 5 6 7:2 6 5 4 3:2 2 1 2:4 7:2 8 7 6 5:2 4 5 4 3 2:2 1 0:2 1 2 3 4:2 3 2 1 1:2 0:6' },
  arabic: { scale: [0, 1.5, 3, 5, 7, 8, 10], root: 62, bar: 8, step: 0.3, melody: '0 1 2:2 3 2 1:2 2:2 4 r:4 2 3 4:2 5 4 3:2 4:3 3 2:4 4 5 6:2 5 4 3 2 3:2 2 1 0:4 1 2 3:2 2 1 0 1 0:8' },
  italian: { scale: [0, 2, 3, 5, 7, 8, 11], root: 69, bar: 6, step: 0.24, melody: '4 4 4 4:2 3 2:2 3 4:3 3 3 3 3:2 2 1:2 2 3:3 4 5 6 7:2 6 5:2 4 3:2 2 1 2 3 1:2 -1 0:6' },
  french: { scale: [0, 2, 4, 5, 7, 9, 11], root: 67, bar: 6, step: 0.25, melody: '4:4 5:2 6:2 5:2 4:2 2:6 2:4 3:2 4:2 3:2 2:2 1:6 1:4 2:2 3:2 2:2 1:2 4:6 4:4 5:2 7:2 6:2 5:2 4:4 2:2 3:2 1:2 6:2 5:4 r:2 4:2 1:2 2:2 0:6' },
  indian: { scale: [0, 2, 4, 6, 7, 9, 11], root: 61, bar: 8, step: 0.375, melody: 'r:2 -1 1 2:2 3 2 4:4 3 2 1:2 2:2 3 4 5:3 4 3:2 2:2 1:4 4 5 7:2 6 5 4:2 3 4 2:2 1:4 -1 1 2 3:2 2 1 -1 0:8' },
  ambient: { scale: [0, 2, 4, 7, 9], root: 60, bar: 8, step: 0.5625, melody: '4:4 2:4 3:4 r:4 1:4 2:4 0:8 2:4 4:4 5:4 3:4 2:4 1:4 0:8' },
};

const COUNTRY_TUNES: Record<string, TuneName> = {
  Turkey: 'turkish',
  Italy: 'italian',
  France: 'french',
  India: 'indian',
  'United Arab Emirates': 'arabic',
};

const MUSIC_VOLUME = 0.07;
const EFFECTS_VOLUME = 0.55;
const SILENCE = 0.0001; // exponential ramps cannot reach zero

/** The frequency of a scale degree, moved into whistling range. */
function pitch(tune: Tune, degree: number): number {
  const size = tune.scale.length;
  const octave = Math.floor(degree / size);
  let frequency = 440 * 2 ** ((tune.root + tune.scale[degree - octave * size]! + 12 * octave - 69) / 12);
  while (frequency < 620) frequency *= 2;
  while (frequency > 1500) frequency /= 2;
  return frequency;
}

interface Note {
  start: number;
  length: number;
  frequency: number;
  /** The note just before, to slide from. */
  from: number | null;
}

function readMelody(tune: Tune): { notes: Note[]; length: number } {
  const notes: Note[] = [];
  let position = 0;
  let previous: number | null = null;
  for (const token of tune.melody.split(' ')) {
    const [degree, count = '1'] = token.split(':');
    const length = Number(count);
    const frequency = degree === 'r' ? null : pitch(tune, Number(degree));
    if (frequency !== null) notes.push({ start: position, length, frequency, from: previous });
    previous = frequency;
    position += length;
  }
  return { notes, length: Math.ceil(position / tune.bar) * tune.bar };
}

export interface Sound {
  /** Whistles the country's tune; null is the globe. */
  playTune(country: string | null): void;
  playJob(kind: JobKind, job: number, iron: boolean, milliseconds: number): void;
  /** Cuts off the sounds of the job being played. */
  stopJob(): void;
  setOn(on: boolean): void;
  dispose(): void;
}

export function createSound(initiallyOn: boolean): Sound {
  let on = initiallyOn;
  let tuneName: TuneName = 'ambient';
  let audio: { ctx: AudioContext; master: GainNode; music: GainNode; effects: GainNode; noise: AudioBuffer } | null = null;
  let timer: number | undefined;
  let melody = readMelody(TUNES.ambient);
  let step = 0;
  let nextStepAt = 0;

  const gain = (value: number, output: AudioNode) => {
    const node = output.context.createGain();
    node.gain.value = value;
    node.connect(output);
    return node;
  };

  /** Browsers only allow audio after the first touch, and a few have none: the game is then silent. */
  function start() {
    if (audio || !('AudioContext' in window)) return;
    const ctx = new AudioContext();
    const master = gain(1, ctx.destination);
    const music = gain(SILENCE, master);
    const effects = gain(EFFECTS_VOLUME, master);

    const noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const samples = noise.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;

    const echo = ctx.createConvolver();
    echo.buffer = ctx.createBuffer(2, ctx.sampleRate * 2.2, ctx.sampleRate);
    for (const channel of [0, 1]) {
      const tail = echo.buffer.getChannelData(channel);
      for (let i = 0; i < tail.length; i++) tail[i] = (Math.random() * 2 - 1) * (1 - i / tail.length) ** 2.6;
    }
    music.connect(echo);
    echo.connect(gain(0.28, master));

    audio = { ctx, master, music, effects, noise };
    startTune();
    timer = window.setInterval(schedule, 80);
  }

  function startTune() {
    if (!audio) return;
    const { ctx, music } = audio;
    melody = readMelody(TUNES[tuneName]);
    step = 0;
    nextStepAt = ctx.currentTime + 0.2;
    music.gain.cancelScheduledValues(ctx.currentTime);
    music.gain.setValueAtTime(SILENCE, ctx.currentTime);
    music.gain.exponentialRampToValueAtTime(MUSIC_VOLUME, ctx.currentTime + 1.5);
  }

  function schedule() {
    if (!audio || audio.ctx.state !== 'running' || !on) return;
    const { step: seconds } = TUNES[tuneName];
    // After a pause, carry on from now instead of playing everything that was missed.
    nextStepAt = Math.max(nextStepAt, audio.ctx.currentTime);
    while (nextStepAt < audio.ctx.currentTime + 0.3) {
      const note = melody.notes.find(({ start }) => start === step);
      if (note) whistle(nextStepAt, note, note.length * seconds * 0.92);
      nextStepAt += seconds;
      step = (step + 1) % melody.length;
    }
  }

  function oscillator(type: OscillatorType, frequency: number, at: number, duration: number) {
    const node = audio!.ctx.createOscillator();
    node.type = type;
    node.frequency.setValueAtTime(frequency, at);
    node.start(at);
    node.stop(at + duration);
    return node;
  }

  function volume(output: AudioNode) {
    const node = audio!.ctx.createGain();
    node.connect(output);
    return node;
  }

  function envelope(output: AudioNode, at: number, attack: number, peak: number, decay: number) {
    const node = volume(output);
    node.gain.setValueAtTime(SILENCE, at);
    node.gain.exponentialRampToValueAtTime(peak, at + attack);
    node.gain.exponentialRampToValueAtTime(SILENCE, at + attack + decay);
    return node;
  }

  function filter(type: BiquadFilterType, frequency: number, q: number, output: AudioNode) {
    const node = audio!.ctx.createBiquadFilter();
    node.type = type;
    node.frequency.value = frequency;
    node.Q.value = q;
    node.connect(output);
    return node;
  }

  function hiss(at: number, duration: number, type: BiquadFilterType, frequency: number, q: number, peak: number, output: AudioNode = audio!.effects) {
    const source = audio!.ctx.createBufferSource();
    source.buffer = audio!.noise;
    source.connect(filter(type, frequency, q, envelope(output, at, 0.003, peak, duration)));
    source.start(at);
    source.stop(at + duration + 0.05);
  }

  function vibrato(target: AudioParam, frequency: number, depth: number, at: number, duration: number) {
    const amount = audio!.ctx.createGain();
    amount.gain.value = depth;
    amount.connect(target);
    oscillator('sine', frequency, at, duration).connect(amount);
    return amount;
  }

  function whistle(at: number, { frequency, from }: Note, length: number) {
    const duration = Math.max(length, 0.12);
    const tone = oscillator('sine', from ?? frequency, at, duration + 0.12);
    tone.frequency.exponentialRampToValueAtTime(frequency, at + (from ? 0.07 : 0.02));
    const depth = vibrato(tone.frequency, 6.2, 0, at, duration + 0.12);
    depth.gain.setValueAtTime(0, at);
    depth.gain.linearRampToValueAtTime(frequency * 0.011, at + Math.min(0.5, duration * 0.7));
    const level = volume(audio!.music);
    level.gain.setValueAtTime(SILENCE, at);
    level.gain.exponentialRampToValueAtTime(0.09, at + 0.04);
    level.gain.linearRampToValueAtTime(0.072, at + duration);
    level.gain.exponentialRampToValueAtTime(SILENCE, at + duration + 0.09);
    tone.connect(level);
    hiss(at, duration, 'bandpass', frequency, 6, 0.004, audio!.music);
  }

  const hammer = (at: number, frequency: number, peak: number) => {
    const tone = oscillator('sine', frequency, at, 0.15);
    tone.frequency.exponentialRampToValueAtTime(frequency * 0.6, at + 0.08);
    tone.connect(envelope(audio!.effects, at, 0.002, peak, 0.09));
    hiss(at, 0.05, 'bandpass', frequency * 6, 2, peak * 0.8);
  };
  const clank = (at: number) =>
    [523, 1311, 2253, 3120].forEach((frequency, i) =>
      oscillator('sine', frequency * (1 + Math.random() * 0.02), at, 0.4).connect(
        envelope(audio!.effects, at, 0.001, 0.08 / (i + 1), 0.35 - i * 0.06),
      ),
    );
  const engine = (at: number, duration: number) => {
    const level = volume(audio!.effects);
    level.gain.setValueAtTime(SILENCE, at);
    level.gain.exponentialRampToValueAtTime(0.22, at + 0.4);
    level.gain.setValueAtTime(0.22, at + duration - 0.5);
    level.gain.exponentialRampToValueAtTime(SILENCE, at + duration);
    const muffled = filter('lowpass', 320, 1, level);
    oscillator('sawtooth', 52, at, duration).connect(muffled);
    oscillator('square', 78, at, duration).connect(muffled);
    vibrato(level.gain, 9, 0.06, at, duration);
    for (let t = 0.8; t < duration - 0.4; t += 0.9 + Math.random() * 0.6) hiss(at + t, 0.35, 'bandpass', 600, 1, 0.12);
  };
  const mixer = (at: number, duration: number) => {
    engine(at, duration);
    for (let t = 0.3; t < duration; t += 0.5) hiss(at + t, 0.45, 'lowpass', 500, 1, 0.1);
  };
  const drill = (at: number) => {
    const tone = oscillator('square', 120, at, 0.45);
    vibrato(tone.frequency, 14, 40, at, 0.45);
    tone.connect(filter('bandpass', 900, 3, envelope(audio!.effects, at, 0.05, 0.07, 0.35)));
  };
  const winch = (at: number, duration: number) => {
    const tone = oscillator('triangle', 260, at, duration + 0.05);
    tone.frequency.linearRampToValueAtTime(420, at + duration * 0.5);
    tone.frequency.linearRampToValueAtTime(300, at + duration);
    tone.connect(envelope(audio!.effects, at, 0.3, 0.06, duration - 0.3));
    for (let t = 0.2; t < duration; t += 0.12) hiss(at + t, 0.03, 'highpass', 5000, 1, 0.025);
  };
  const weld = (at: number, duration: number) => {
    for (let t = 0; t < duration; t += 0.03 + Math.random() * 0.05) {
      hiss(at + t, 0.02 + Math.random() * 0.03, 'highpass', 3000 + Math.random() * 3000, 1, 0.05 + Math.random() * 0.06);
    }
  };

  const unlock = () => {
    if (!on) return;
    start();
    if (audio && audio.ctx.state !== 'running') void audio.ctx.resume();
  };
  // Quiet when the app goes to the background.
  const onVisibility = () => void (document.hidden ? audio?.ctx.suspend() : audio?.ctx.resume());
  window.addEventListener('pointerup', unlock, true);
  document.addEventListener('visibilitychange', onVisibility);

  return {
    playTune(country) {
      const next = (country && COUNTRY_TUNES[country]) || 'ambient';
      if (next === tuneName) return;
      tuneName = next;
      startTune();
    },
    playJob(kind, job, iron, milliseconds) {
      if (!audio || !on) return;
      const at = audio.ctx.currentTime + 0.05;
      const duration = milliseconds / 1000;
      const repeat = (first: number, gap: number, spread: number, hit: (at: number) => void) => {
        for (let t = first; t < duration; t += gap + Math.random() * spread) hit(at + t);
      };
      if (kind === 'dig') {
        if (job === 2) engine(at, duration);
        else if (job === 4) mixer(at, duration);
        else repeat(0, 0.45, 0.3, (t) => hammer(t, job === 1 ? 240 : 420, 0.25));
      } else if (kind === 'multi') {
        repeat(0.2, 0.5, 0.4, (t) => {
          drill(t);
          hammer(t + 0.4, 300, 0.2);
        });
      } else if (kind === 'work' && !iron) {
        repeat(0.3, 0.22, 0.25, (t) => {
          hiss(t, 0.18, 'bandpass', 1800 + Math.random() * 900, 3, 0.09);
          if (Math.random() < 0.6) hammer(t + 0.12, 180 + Math.random() * 80, 0.22);
        });
      } else {
        if (kind === 'crane') winch(at, Math.min(duration, 3.5));
        weld(at + 0.5, duration * 0.7);
        repeat(0.4, 0.35, 0.4, clank);
      }
    },
    stopJob() {
      if (!audio) return;
      // Everything a job plays is scheduled ahead on this node.
      audio.effects.disconnect();
      audio.effects = gain(EFFECTS_VOLUME, audio.master);
    },
    setOn(next) {
      on = next;
      unlock();
      audio?.master.gain.setTargetAtTime(on ? 1 : 0, audio.ctx.currentTime, 0.2);
    },
    dispose() {
      window.removeEventListener('pointerup', unlock, true);
      document.removeEventListener('visibilitychange', onVisibility);
      window.clearInterval(timer);
      void audio?.ctx.close();
      audio = null;
    },
  };
}
