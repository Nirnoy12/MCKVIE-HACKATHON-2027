import { createCount, type Ask, type Told } from './count';

// Off the main thread, so the number keeps rolling while the page prepares its scenes.
let count: ReturnType<typeof createCount> = null;
/** What had loaded before the digits were ready */
let early = 0;
onmessage = ({ data }: MessageEvent<Ask>) => {
  if (data.type === 'start') {
    count = createCount(data.canvas, data.look, data.still, (what) => (postMessage as (m: Told) => void)(what));
    count?.share(early);
  } else if (data.type === 'look') count?.look(data.look);
  else if (data.type === 'push') count?.push(data.at, data.by);
  else if (count) count.share(data.share);
  else early = Math.max(early, data.share);
};
