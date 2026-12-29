// The outlines used for the projection and the final type share the same
// font, baselines and 640 x 320 view box. Sample them once when fonts load.
export const captions = [
  ['TOKENIZATION'], ['VECTOR', 'EMBEDDINGS'], ['NEURAL', 'NETWORK'],
  ['INFERENCE'], ['EMERGING', 'TECHNOLOGIES'], ['REAL-WORLD', 'SOFTWARE', 'SYSTEMS'],
];
export const LETTER_STEP = 5;

export function sampleType(groups: SVGGElement[], family: string, count: number) {
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 320;
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  const buffer = new Uint16Array((groups.length + 1) * count * 2);
  for (let i = 0; i <= groups.length; i++) {
    const title = i === groups.length;
    const lines = title ? ['CORE TEAM'] : captions[i];
    ctx.clearRect(0, 0, 640, 320);
    ctx.font = `700 100px ${family}`;
    const longest = Math.max(...lines.map(line => ctx.measureText(line).width));
    const size = title ? 64 : Math.min(91, Math.floor(63400 / longest));
    ctx.font = `${title ? 600 : 700} ${size}px ${family}`;
    ctx.textAlign = title ? 'center' : 'left';
    for (const [j, line] of lines.entries()) {
      const y = 160 + (j - (lines.length - 1) / 2) * size * 1.13 + size * .36;
      ctx.fillText(line, title ? 320 : 2, y);
      if (!title) {
        const text = groups[i].children[j];
        text.setAttribute('font-size', String(size));
        text.setAttribute('y', String(y));
      }
    }
    const pixels = ctx.getImageData(0, 0, 640, 320).data;
    const ink: number[] = [];
    for (let j = 3; j < pixels.length; j += 4) if (pixels[j] > 128) ink.push(j >> 2);
    // A coprime stride distributes the paths across letters without randomness.
    for (let j = 0; j < count / LETTER_STEP; j++) {
      const sample = ink[Math.floor(((j * 317) % (count / LETTER_STEP)) * ink.length * LETTER_STEP / count)];
      const offset = 2 * (i * count + j * LETTER_STEP + 2);
      buffer[offset] = (sample % 640) / 640 * 65535;
      buffer[offset + 1] = Math.floor(sample / 640) / 320 * 65535;
    }
  }
  return buffer;
}
