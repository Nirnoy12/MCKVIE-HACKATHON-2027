// Letters fade in as random signs, then settle left to right, line by line.
const SIGNS = 'ABDEFGHKLMNPRSTXYZabdeghkmnpqrtuxyz0123456789<>/{}[]#%&=+*';
const STEP = 0.028; // seconds between letters
const LINE = 0.16; // seconds between lines
const FOCUS = 0.3; // seconds to fade in
const SETTLE = 0.42; // seconds until a letter shows its real sign

/** Play the effect on every `.mn-c` letter inside an element, once. */
export function morph(el: Element, still: boolean) {
  const block = el.matches('.mn-morph') ? el : el.querySelector('.mn-morph');
  if (!block || block.classList.contains('is-set')) return;
  block.classList.add('is-set');
  if (still) return;

  const letters: { node: HTMLElement; real: string; start: number; swap: number; done: boolean }[] = [];
  block.querySelectorAll('.mn-row').forEach((row, line) => {
    row.querySelectorAll<HTMLElement>('.mn-c').forEach((node, i) => {
      letters.push({ node, real: node.textContent ?? '', start: line * LINE + i * STEP, swap: 0, done: false });
    });
  });
  // Lock each letter's real width first, so the line never shifts while signs change.
  const widths = letters.map((l) => l.node.getBoundingClientRect().width);
  letters.forEach((l, i) => {
    l.node.style.width = widths[i] + 'px';
    l.node.style.opacity = '0';
    l.node.classList.add('is-loose');
  });

  const from = performance.now();
  const frame = (now: number) => {
    let busy = false;
    for (const l of letters) {
      if (l.done) continue;
      const t = (now - from) / 1000 - l.start;
      busy = true;
      if (t < 0 && el.isConnected) continue;
      if (t >= SETTLE || !el.isConnected) {
        l.node.textContent = l.real;
        l.node.style.opacity = '';
        l.done = true;
        continue;
      }
      if (now > l.swap) {
        l.swap = now + 65;
        l.node.textContent = SIGNS[(Math.random() * SIGNS.length) | 0];
      }
      const clear = Math.min(1, t / FOCUS);
      l.node.style.opacity = clear.toFixed(2);
    }
    if (busy) requestAnimationFrame(frame);
    else
      letters.forEach((l) => {
        l.node.style.width = '';
        l.node.classList.remove('is-loose');
      });
  };
  requestAnimationFrame(frame);
}
