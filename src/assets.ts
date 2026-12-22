/**
 * CENTRAL ASSET REGISTRY
 * ----------------------
 * Every visual asset used across the site is supplied by the event team
 * and lives in /images at the project root.
 * No generated, stock, or downloaded imagery is used anywhere.
 *
 * Add a new supplied image here once, then reference it via ASSETS.<key>.
 */
import logo from '../images/IMG-20261121-WA0010.jpg';
import mascotDuo from '../images/IMG-20261122-WA0002.jpg';
import mascotGuitar from '../images/IMG-20261122-WA0003.jpg';
import mascotSelfie from '../images/IMG-20261122-WA0004.jpg';
import mascotSleeping from '../images/IMG-20261122-WA0005.jpg';
import mascotTrophy from '../images/IMG-20261122-WA0006.jpg';
import cityHero from '../images/IMG-20261123-WA0007.jpg';
import cityWide from '../images/IMG-20261221-WA0015.jpg';

export const ASSETS = {
  /** Main MCKVIE Hackathon 2K27 emblem (dark background). */
  logo,
  /** Two hacker mascots collaborating — About / collaboration. */
  mascotDuo,
  /** Guitar-playing mascot — entertainment / community. */
  mascotGuitar,
  /** Selfie mascot — social engagement / contact. */
  mascotSelfie,
  /** Sleeping mascot — fun / night schedule / loading states. */
  mascotSleeping,
  /** Trophy mascot — prizes / winners. */
  mascotTrophy,
  /** Cyberpunk city + hooded hacker — hero artwork. */
  cityHero,
  /** Cyberpunk city skyline — atmospheric backgrounds. */
  cityWide,
} as const;

export type AssetKey = keyof typeof ASSETS;
