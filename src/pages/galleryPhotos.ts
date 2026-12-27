export const photos = [
  { id: 'day-1-1', title: 'At the workstation', src: '/gallery/day-1-1.webp' },
  { id: 'day-1-2', title: 'Reviewing a screen together', src: '/gallery/day-1-2.webp' },
  { id: 'day-1-3', title: 'Testing at the lab bench', src: '/gallery/day-1-3.webp' },
  { id: 'day-1-4', title: 'A team at its desk', src: '/gallery/day-1-4.webp' },
  { id: 'day-1-6', title: 'Talking through the project', src: '/gallery/day-1-6.webp' },
  { id: 'day-2-1', title: 'Across the computer lab', src: '/gallery/day-2-1.webp' },
  { id: 'day-2-2', title: 'A closer look at a demo', src: '/gallery/day-2-2.webp' },
  { id: 'day-2-3', title: 'Presenting on the projector', src: '/gallery/day-2-3.webp' },
  { id: 'day-2-4', title: 'The lab during a presentation', src: '/gallery/day-2-4.webp' },
  { id: 'day-2-5', title: 'Preparing the presentation', src: '/gallery/day-2-5.webp' },
  { id: 'day-2-6', title: 'Presenting Perplexity', src: '/gallery/day-2-6.webp' },
  { id: 'day-3-1', title: 'Discussing the project', src: '/gallery/day-3-1.webp' },
  { id: 'day-3-2', title: 'At the presentation desk', src: '/gallery/day-3-2.webp' },
  { id: 'day-3-3', title: 'Receiving a certificate', src: '/gallery/day-3-3.webp' },
  { id: 'day-3-4', title: 'Certificates and a prize cheque', src: '/gallery/day-3-4.webp' },
  { id: 'day-3-5', title: 'The prize presentation', src: '/gallery/day-3-5.webp' },
  { id: 'day-3-6', title: 'Reviewing a demo together', src: '/gallery/day-3-6.webp' },
] as const;

export type GalleryPhoto = typeof photos[number];
