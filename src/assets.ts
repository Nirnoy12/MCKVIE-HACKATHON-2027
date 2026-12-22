/**
 * CENTRAL ASSET REGISTRY
 * ----------------------
 * Every visual asset used across the site is supplied by the event team
 * and lives in /images at the project root.
 * No generated, stock, or downloaded imagery is used anywhere.
 *
 * Add a new supplied image here once, then reference it via ASSETS.<key>.
 */
import mckvieHackathonLogo from '../images/mckvie-hackathon-logo.jpg';
import mascotMinionDuo from '../images/mascot-minion-duo.jpg';
import mascotMinionGuitarist from '../images/mascot-minion-guitarist.jpg';
import mascotMinionSelfie from '../images/mascot-minion-selfie.jpg';
import mascotMinionSleeping from '../images/mascot-minion-sleeping.jpg';
import mascotMinionChampion from '../images/mascot-minion-champion.jpg';
import cyberpunkMinionHero from '../images/cyberpunk-minion-hero.jpg';
import cyberpunkMinionCityscape from '../images/cyberpunk-minion-cityscape.jpg';

export const ASSETS = {
  /** Main MCKVIE Hackathon 2K27 emblem (dark background). */
  mckvieHackathonLogo,
  /** Two hacker mascots collaborating — About / collaboration. */
  mascotMinionDuo,
  /** Guitar-playing mascot — entertainment / community. */
  mascotMinionGuitarist,
  /** Selfie mascot — social engagement / contact. */
  mascotMinionSelfie,
  /** Sleeping mascot — fun / night schedule / loading states. */
  mascotMinionSleeping,
  /** Champion mascot — prizes / winners. */
  mascotMinionChampion,
  /** Cyberpunk city + hooded hacker — hero artwork. */
  cyberpunkMinionHero,
  /** Cyberpunk city skyline — atmospheric backgrounds. */
  cyberpunkMinionCityscape,
} as const;

export type AssetKey = keyof typeof ASSETS;
