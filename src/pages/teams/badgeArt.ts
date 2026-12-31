import { CrewMember } from './crew';
import { initials } from './CrewCard';
import { BadgeLine } from './badgeLines';
import { profileUrl } from './profileUrl';

export const ART_W = 640;
export const ART_H = 914;
export const TONES = ['#2563EB', '#0F1E4D', '#0A8FD6', '#F0692E'];
export const toneOf = (i: number) => TONES[i % TONES.length];

const DISPLAY = "'Bricolage Grotesque', 'Space Grotesk', sans-serif";
const BODY = "'DM Sans', 'Space Grotesk', sans-serif";
const CODE = "'JetBrains Mono', monospace";

const sheet = () => {
  const canvas = document.createElement('canvas');
  canvas.width = ART_W;
  canvas.height = ART_H;
  return canvas;
};

/** The largest size, down from `size`, at which the text fits the width. */
const fit = (pen: CanvasRenderingContext2D, text: string, weight: number, family: string, size: number, width: number) => {
  pen.font = `${weight} ${size}px ${family}`;
  const wide = pen.measureText(text).width;
  if (wide > width) pen.font = `${weight} ${Math.floor(size * width / wide)}px ${family}`;
};

const wrap = (pen: CanvasRenderingContext2D, text: string, width: number) => text.split(' ').reduce<string[]>((lines, word) => {
  const next = lines.length ? `${lines[lines.length - 1]} ${word}` : word;
  if (lines.length && pen.measureText(next).width <= width) lines[lines.length - 1] = next;
  else lines.push(word);
  return lines;
}, []);

const bars = (pen: CanvasRenderingContext2D, seed: number, x: number, y: number, w: number, h: number) => {
  let at = 0;
  for (let i = 0; at < w; i++) {
    const thick = 3 + ((seed * 7 + i * i * 13 + i * 5) % 4) * 2.4;
    pen.fillRect(x + at, y, Math.min(thick, w - at), h);
    at += thick + 4 + ((seed + i * 11) % 3) * 2.5;
  }
};

export function drawFront(member: CrewMember, i: number, photo: HTMLImageElement | null) {
  const canvas = sheet();
  const pen = canvas.getContext('2d')!;
  const tone = toneOf(i);
  pen.fillStyle = '#FFFFFF';
  pen.fillRect(0, 0, ART_W, ART_H);
  pen.fillStyle = tone;
  pen.fillRect(0, 0, ART_W, 330);
  pen.fillStyle = '#FFFFFF';
  pen.textBaseline = 'alphabetic';
  pen.font = `800 40px ${DISPLAY}`;
  pen.fillText('MCKVIE 2K27', 44, 138);
  pen.textAlign = 'right';
  pen.font = `600 26px ${CODE}`;
  pen.fillText(`#${String(i + 1).padStart(2, '0')}`, ART_W - 44, 135);

  const x = 44, y = 166, w = ART_W - 88, h = 470;
  pen.save();
  pen.beginPath();
  pen.roundRect(x, y, w, h, 34);
  pen.clip();
  pen.fillStyle = '#E3EAF8';
  pen.fillRect(x, y, w, h);
  if (photo) {
    const scale = Math.max(w / photo.naturalWidth, h / photo.naturalHeight);
    const pw = photo.naturalWidth * scale, ph = photo.naturalHeight * scale;
    pen.drawImage(photo, x + (w - pw) / 2, y + (h - ph) * .3, pw, ph);
  } else {
    pen.fillStyle = tone;
    pen.textAlign = 'center';
    pen.font = `800 220px ${DISPLAY}`;
    pen.fillText(initials(member.name), ART_W / 2, y + h / 2 + 78);
  }
  pen.restore();

  pen.textAlign = 'left';
  pen.fillStyle = '#0B1330';
  fit(pen, member.name, 800, DISPLAY, 66, w);
  pen.fillText(member.name, x, 716);
  pen.fillStyle = tone;
  fit(pen, member.role ?? 'Team member', 600, BODY, 34, w);
  pen.fillText(member.role ?? 'Team member', x, 764);
  pen.fillStyle = '#0B1330';
  bars(pen, i + 3, x, 806, 270, 62);
  pen.textAlign = 'right';
  pen.font = `600 24px ${CODE}`;
  pen.fillStyle = '#5B6785';
  pen.fillText('ALL ACCESS', ART_W - 44, 834);
  pen.fillText('(ish)', ART_W - 44, 866);
  return canvas;
}

export interface BackLink { url: string; x: number; y: number; w: number; h: number }

/** Paints the back and returns where its working links are. */
export function drawBack(canvas: HTMLCanvasElement, member: CrewMember, i: number, line: BadgeLine): BackLink[] {
  canvas.width = ART_W;
  canvas.height = ART_H;
  const pen = canvas.getContext('2d')!;
  const tone = toneOf(i), x = 48, w = ART_W - 96;
  pen.fillStyle = tone;
  pen.fillRect(0, 0, ART_W, ART_H);
  pen.fillStyle = '#FFFFFF';
  pen.textBaseline = 'alphabetic';
  fit(pen, member.name, 800, DISPLAY, 64, w);
  pen.fillText(member.name, x, 176);
  if (member.affiliation) {
    fit(pen, member.affiliation, 600, BODY, 30, w);
    pen.fillText(member.affiliation, x, 222);
  }
  const rule = (y: number) => { pen.globalAlpha = .35; pen.fillRect(x, y, w, 2); pen.globalAlpha = 1; };
  rule(258);
  pen.font = `800 34px ${DISPLAY}`;
  pen.fillText('About', x, 312);
  // Longer texts step down in size until they fit the space.
  const about = member.about || 'Contribution details coming soon.';
  let size = 36, lines: string[] = [];
  for (; size >= 22; size -= 2) {
    pen.font = `500 ${size}px ${BODY}`;
    lines = about.split('\n').flatMap(part => wrap(pen, part, w));
    if (lines.length * size * 1.32 <= 240) break;
  }
  lines.slice(0, Math.floor(240 / (Math.max(size, 22) * 1.32))).forEach((text, n) => pen.fillText(text, x, 362 + n * size * 1.32));
  rule(608);
  pen.font = `600 28px ${BODY}`;
  fit(pen, `Runs on: ${line.runsOn}`, 600, BODY, 28, w);
  pen.fillText(`Runs on: ${line.runsOn}`, x, 654);
  fit(pen, `Weakness: ${line.weakness}`, 600, BODY, 28, w);
  pen.fillText(`Weakness: ${line.weakness}`, x, 694);

  const links: BackLink[] = [];
  ([['LinkedIn', member.linkedin], ['GitHub', member.github]] as const).forEach(([label, address], n) => {
    const url = profileUrl(address);
    const y = 732 + n * 78, h = 66;
    pen.beginPath();
    pen.roundRect(x, y, w, h, 33);
    pen.textAlign = 'left';
    if (url) {
      links.push({ url, x, y, w, h });
      pen.fillStyle = '#FFFFFF';
      pen.fill();
      pen.fillStyle = '#0B1330';
      pen.font = `700 32px ${BODY}`;
      pen.fillText(label, x + 32, y + 44);
      // An arrow out, drawn because the badge has no icon font.
      pen.strokeStyle = '#0B1330';
      pen.lineWidth = 4;
      pen.lineCap = pen.lineJoin = 'round';
      const ax = x + w - 54, ay = y + 42;
      pen.beginPath();
      pen.moveTo(ax, ay); pen.lineTo(ax + 18, ay - 18);
      pen.moveTo(ax + 3, ay - 18); pen.lineTo(ax + 18, ay - 18); pen.lineTo(ax + 18, ay - 3);
      pen.stroke();
    } else {
      pen.globalAlpha = .5;
      pen.strokeStyle = '#FFFFFF';
      pen.lineWidth = 2;
      pen.stroke();
      pen.globalAlpha = .85;
      pen.fillStyle = '#FFFFFF';
      pen.font = `600 28px ${BODY}`;
      pen.fillText(`${label} not added yet`, x + 32, y + 43);
      pen.globalAlpha = 1;
    }
  });
  return links;
}

/** The strap's print, one repeat. Drawn sideways: its height runs along the strap. */
export function drawStrap(tone: string) {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 512;
  const pen = canvas.getContext('2d')!;
  pen.fillStyle = tone;
  pen.fillRect(0, 0, 64, 512);
  pen.fillStyle = 'rgba(255,255,255,.28)';
  pen.fillRect(4, 0, 2, 512);
  pen.fillRect(58, 0, 2, 512);
  pen.translate(32, 256);
  pen.rotate(Math.PI / 2);
  pen.fillStyle = '#FFFFFF';
  pen.textAlign = 'center';
  pen.textBaseline = 'middle';
  pen.font = `800 36px ${DISPLAY}`;
  pen.fillText('MCKVIE  2K27  { }', 0, 2);
  return canvas;
}
