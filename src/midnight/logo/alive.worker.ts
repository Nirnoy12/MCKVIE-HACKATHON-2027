import { createAlive, type News, type Order } from './alive';

// Off the main thread, so the logo stays smooth while the page loads its models.
let logo: ReturnType<typeof createAlive> = null;
const say = (what: News) => (postMessage as (m: News) => void)(what);
onmessage = ({ data }: MessageEvent<Order>) => {
  if (data.type === 'start') {
    logo = createAlive(data.canvas, data.picture, data.place, say);
    if (!logo) say('failed');
  } else if (data.type === 'place') logo?.place(data.place);
  else if (data.type === 'point') logo?.point(data.x, data.y);
  else logo?.[data.type]();
};
