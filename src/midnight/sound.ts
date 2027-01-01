/**
 * The page's music, on big screens only: an original 32 second piece in three layers
 * (mascot-kit/music-tools/compose.mjs). One beat is one second and falls on the real
 * second, so it meets the countdown and the mascot's nod without either knowing of it.
 * Every section has its own mix. The layers play from memory and loop without a gap.
 */
const LAYERS = ['bed', 'keys', 'glass'];
/** The piece repeats exactly every LOOP seconds; the files hold a little more on both sides */
const LOOP = 32;
const FROM = 0.3;
const LEVEL = 0.5;
/** Loudness of pad, piano, glass and the clock's tick in each section, in page order */
const SCENES = [
  [1, 0.9, 0, 0],
  [0.8, 0.35, 1, 0],
  [1, 1, 0.35, 0],
  [0.9, 0.6, 0.5, 0],
  [0.8, 0.25, 0.6, 1],
  [1, 1, 0.8, 0],
];

export function createSound() {
  let ctx: AudioContext | null = null;
  let gain: GainNode;
  let mix: GainNode[] = [];
  let layers: AudioBuffer[] = [];
  let playing: { source: AudioBufferSourceNode; level: GainNode }[] = [];
  let ready: Promise<void> | null = null;
  let on = false;
  let rest = 0;
  let scene = 0;
  // Where the piece stands: this beat sounds at this moment of the audio clock
  let beat = 0;
  let beatAt = 0;
  let pace = 1;
  let watch = 0;

  /** One second with a soft wooden tick at its start */
  const clock = () => {
    const rate = ctx!.sampleRate;
    const buffer = ctx!.createBuffer(1, rate, rate);
    const d = buffer.getChannelData(0);
    for (let i = 0; i < rate * 0.2; i++) {
      const t = i / rate;
      d[i] = 0.06 * Math.min(1, t / 0.002) * (Math.sin(t * 7540) * Math.exp(-t * 60) + 0.5 * Math.sin(t * 4900) * Math.exp(-t * 40));
    }
    return buffer;
  };
  const load = async () => {
    layers = await Promise.all(
      LAYERS.map(async (name) => {
        const file = await fetch(`/music/${name}.aac`);
        if (!file.ok) throw new Error('No music');
        return ctx!.decodeAudioData(await file.arrayBuffer());
      })
    );
    layers.push(clock());
  };
  /**
   * Set every layer off together on a real second. `shift` is the real time at which
   * moment 0 of the audio clock is heard. A running piece goes on from where it is.
   */
  const launch = (shift: number, blend: number) => {
    const now = ctx!.currentTime;
    const at = Math.ceil(now + 0.05 + shift) - shift;
    beat = playing.length ? ((Math.round(beat + (at - beatAt) * pace) % LOOP) + LOOP) % LOOP : 0;
    beatAt = at;
    pace = 1;
    playing.forEach(({ source, level }) => {
      level.gain.setValueAtTime(1, at);
      level.gain.linearRampToValueAtTime(0, at + blend);
      source.stop(at + blend);
    });
    playing = layers.map((buffer, i) => {
      const source = ctx!.createBufferSource();
      const level = ctx!.createGain();
      const tick = i === LAYERS.length;
      source.buffer = buffer;
      source.loop = true;
      source.loopStart = tick ? 0 : FROM;
      source.loopEnd = tick ? 1 : FROM + LOOP;
      level.gain.setValueAtTime(0, at);
      level.gain.linearRampToValueAtTime(1, at + blend);
      source.connect(level).connect(mix[i]);
      source.start(at, tick ? 0 : FROM + beat);
      return { source, level };
    });
    return at;
  };
  /**
   * A busy computer can hold the audio clock up for a moment, and the beat would stay off.
   * A large slip melts into a copy in the right place. A small one is made up by running
   * a hair faster or slower, too little to hear.
   */
  const align = () => {
    if (!ctx || ctx.state !== 'running' || ctx.currentTime < beatAt + 0.6) return;
    const heard = ctx.getOutputTimestamp();
    const now = ctx.currentTime;
    if (!heard.performanceTime || now - heard.contextTime! > 1) return;
    const shift = (performance.timeOrigin + heard.performanceTime) / 1000 - heard.contextTime!;
    beat += (now - beatAt) * pace;
    beatAt = now;
    const off = now + shift - beat;
    const late = off - Math.round(off);
    if (Math.abs(late) > 0.06) {
      launch(shift, 0.5);
      return;
    }
    pace = Math.abs(late) < 0.012 ? 1 : 1 + late / 8;
    playing.forEach(({ source }) => source.playbackRate.setTargetAtTime(pace, now, 0.1));
  };
  const begin = () => {
    if (!ctx || !on || document.hidden) return;
    const now = ctx.currentTime;
    const at = launch(Date.now() / 1000 - now + (ctx.outputLatency || ctx.baseLatency || 0), 0.01);
    clearInterval(watch);
    watch = window.setInterval(align, 1500);
    gain.gain.cancelScheduledValues(now);
    gain.gain.setValueAtTime(gain.gain.value, now);
    gain.gain.linearRampToValueAtTime(0, now + 0.04);
    gain.gain.setValueAtTime(0, at);
    gain.gain.linearRampToValueAtTime(LEVEL, at + 1.2);
  };
  // Quiet while the page is out of sight, or while a call has the speaker
  const look = () => {
    if (!ctx) return;
    clearTimeout(rest);
    if (document.hidden || !on) void ctx.suspend();
    else if (layers.length) void ctx.resume().then(begin);
  };
  document.addEventListener('visibilitychange', look);

  return {
    /** Call it from a click or a key */
    async play() {
      on = true;
      clearTimeout(rest);
      if (!ctx) {
        ctx = new AudioContext({ latencyHint: 'playback' });
        gain = ctx.createGain();
        gain.gain.value = 0;
        gain.connect(ctx.destination);
        mix = SCENES[scene].map((level) => {
          const g = ctx!.createGain();
          g.gain.value = level;
          g.connect(gain);
          return g;
        });
      }
      const awake = ctx.resume();
      try {
        await (ready ??= load());
        await awake;
      } catch (e) {
        ready = null;
        on = false;
        throw e;
      }
      begin();
    },
    stop() {
      on = false;
      clearInterval(watch);
      if (!ctx) return;
      const now = ctx.currentTime;
      gain.gain.cancelScheduledValues(now);
      gain.gain.setValueAtTime(gain.gain.value, now);
      gain.gain.linearRampToValueAtTime(0, now + 0.35);
      clearTimeout(rest);
      rest = window.setTimeout(() => !on && ctx?.suspend(), 400);
    },
    /** Melt into the mix of a section */
    enter(section: number) {
      scene = Math.max(0, Math.min(SCENES.length - 1, section));
      mix.forEach((g, i) => g.gain.setTargetAtTime(SCENES[scene][i], ctx!.currentTime, 0.8));
    },
    dispose() {
      on = false;
      clearInterval(watch);
      clearTimeout(rest);
      document.removeEventListener('visibilitychange', look);
      void ctx?.close();
      ctx = null;
    },
  };
}
