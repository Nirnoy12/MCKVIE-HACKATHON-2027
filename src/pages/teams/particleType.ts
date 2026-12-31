/** Where each particle lands in the heading. Same order as the year's own points: slices from left to right, each top to bottom. */
const SLICE = 275;

export function sampleTitle(family: string, count: number) {
  const width = 1280, height = 320, size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  const buffer = new Uint16Array(count * 2);
  ctx.font = `800 ${size}px ${family}`;
  if ('letterSpacing' in ctx) ctx.letterSpacing = `${-size * .04}px`;
  ctx.textAlign = 'center';
  ctx.fillText('CORE TEAM', width / 2, height / 2 + size * .35);
  const pixels = ctx.getImageData(0, 0, width, height).data;
  const ink: number[] = [];
  for (let j = 3; j < pixels.length; j += 4) if (pixels[j] > 128) ink.push(j >> 2);
  if (!ink.length) return buffer;
  const picks = Array.from({ length: count }, (_, j) => ink[Math.floor((j + Math.random()) * ink.length / count)]);
  picks.sort((a, b) => a % width - b % width);
  for (let i = 0; i < count; i += SLICE) {
    picks.slice(i, i + SLICE).sort((a, b) => a - b).forEach((pick, j) => {
      buffer[2 * (i + j)] = (pick % width) / width * 65535;
      buffer[2 * (i + j) + 1] = Math.floor(pick / width) / height * 65535;
    });
  }
  return buffer;
}
