/**
 * The page's music: a short piece that is fully loaded before it plays and loops without a
 * gap. The browser's audio thread plays it from memory, so neither a slow connection nor a
 * busy page can break it up.
 */
const FILE = '/midnight.aac';
/** The piece repeats exactly every LOOP seconds; the file holds a little more on both sides */
const LOOP = 48;
const FROM = 0.3;
const LEVEL = 0.4;

export function createSound(phone: boolean) {
  let ctx: AudioContext | null = null;
  let gain: GainNode;
  let ready: Promise<void> | null = null;
  let on = false;
  let rest = 0;

  const fade = (to: number, seconds: number) => {
    const now = ctx!.currentTime;
    gain.gain.cancelScheduledValues(now);
    gain.gain.setValueAtTime(gain.gain.value, now);
    gain.gain.linearRampToValueAtTime(to, now + seconds);
  };
  const load = async () => {
    const file = await fetch(FILE);
    if (!file.ok) throw new Error('No music');
    const source = ctx!.createBufferSource();
    source.buffer = await ctx!.decodeAudioData(await file.arrayBuffer());
    source.loop = true;
    source.loopStart = FROM;
    source.loopEnd = FROM + LOOP;
    if (phone) {
      // Small speakers only rattle on the lowest notes.
      const low = ctx!.createBiquadFilter();
      low.type = 'highpass';
      low.frequency.value = 130;
      source.connect(low).connect(gain);
    } else source.connect(gain);
    source.start(0, FROM);
  };
  // Quiet while the page is out of sight, or while a call has the speaker
  const look = () => {
    if (!ctx) return;
    clearTimeout(rest);
    if (document.hidden || !on) void ctx.suspend();
    else void ctx.resume().then(() => on && fade(LEVEL, 0.8));
  };
  document.addEventListener('visibilitychange', look);

  return {
    /** Call it from a click or a touch */
    async play() {
      on = true;
      clearTimeout(rest);
      if (!ctx) {
        ctx = new AudioContext({ latencyHint: 'playback' });
        gain = ctx.createGain();
        gain.gain.value = 0;
        gain.connect(ctx.destination);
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
      if (on && !document.hidden) fade(LEVEL, 1.6);
    },
    stop() {
      on = false;
      if (!ctx) return;
      fade(0, 0.35);
      clearTimeout(rest);
      rest = window.setTimeout(() => !on && ctx?.suspend(), 400);
    },
    dispose() {
      on = false;
      clearTimeout(rest);
      document.removeEventListener('visibilitychange', look);
      void ctx?.close();
      ctx = null;
    },
  };
}
