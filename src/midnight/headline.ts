import * as THREE from 'three';

/**
 * The page title as a picture, so the mascot can stand in front of it. HACK and ATHON
 * stand either side of his hood, with the last letters just behind it. Red holds the
 * letters, green the order in which they come in.
 */
const FACE = "Anton, Impact, 'Arial Narrow', sans-serif";
/** How tall the letters are and where they stand, as shares of the screen height */
export const TITLE = { wide: { top: 0.215, bottom: 0.6 }, phone: { top: 0.2, bottom: 0.4 } };

export function createHeadline() {
  const pad = document.createElement('canvas');
  pad.width = pad.height = 4;
  const c = pad.getContext('2d')!;
  const map = new THREE.CanvasTexture(pad);
  map.minFilter = THREE.LinearMipmapLinearFilter;

  return {
    map,
    resize(width: number, height: number, ratio: number) {
      const [w, h] = [Math.round(width * ratio), Math.round(height * ratio)];
      map.dispose();
      pad.width = w;
      pad.height = h;
      c.font = `100px ${FACE}`;
      const cap = c.measureText('H').actualBoundingBoxAscent / 100;
      const span = (text: string) => c.measureText(text).width / 100;
      let n = 0;
      /** Set a word into a box: its letters are stretched to fill it exactly */
      const write = (text: string, x: number, top: number, wide: number, tall: number, first: number, share: number) => {
        const sy = tall / cap / 100;
        const sx = wide / span(text) / 100;
        const inks: [string, number][] = [];
        let at = x;
        n = 0;
        for (const letter of text) {
          const step = span(letter) * 100 * sx;
          c.globalCompositeOperation = 'source-over';
          c.fillStyle = `rgb(0, ${Math.round((first + (n++ / text.length) * share) * 255)}, 0)`;
          // Whole pixels, so no faint line is left between two boxes
          const from = Math.floor(at);
          c.fillRect(from, Math.floor(top - tall * 0.05), Math.ceil(at + step) - from, Math.ceil(tall * 1.1));
          inks.push([letter, at]);
          at += step;
        }
        c.globalCompositeOperation = 'lighter';
        c.fillStyle = '#ff0000';
        for (const [letter, x0] of inks) {
          c.setTransform(sx, 0, 0, sy, x0, top + tall);
          c.fillText(letter, 0, 0);
          c.setTransform(1, 0, 0, 1, 0, 0);
        }
      };
      // Empty space comes last, so no letter shows outside its own box early.
      c.globalCompositeOperation = 'source-over';
      c.fillStyle = '#00ff00';
      c.fillRect(0, 0, w, h);
      const small = width < 860;
      const { top, bottom } = small ? TITLE.phone : TITLE.wide;
      const side = small ? 18 * ratio : Math.min(w * 0.05, 72 * ratio);
      const tall = (bottom - top) * h;
      // His hood is as wide as this share of the height; the inner letters reach under it.
      const hood = small ? 0 : h * 0.36;
      const half = (w - side * 2 - hood) / 2;
      if (small) write('HACKATHON', side, top * h, w - side * 2, tall, 0.1, 0.9);
      else {
        write('HACK', side, top * h, half, tall, 0.1, 0.42);
        write('ATHON', w - side - half, top * h, half, tall, 0.5, 0.5);
      }
      // The college in the same face, on the same edge
      const little = small ? 24 * ratio : Math.max(30 * ratio, h * 0.045);
      write('MCKVIE', side + 2 * ratio, top * h - little * 1.5, (little / cap) * span('MCKVIE') * 1.05, little, 0, 0.2);
      // The year closes the title: under its right end, or on the college's line on phones
      const year = small ? little : tall * 0.3;
      const wide = (year / cap) * span('2K27') * 1.05;
      const edge = w - side;
      write('2K27', edge - wide, small ? top * h - little * 1.5 : bottom * h + little * 0.5, wide, year, 0.7, 0.3);
      map.needsUpdate = true;
    },
  };
}
