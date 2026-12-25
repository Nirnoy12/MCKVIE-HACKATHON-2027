/**
 * CENTRAL ASSET REGISTRY
 * ----------------------
 * Every visual asset used across the site is supplied by the event team.
 * No generated, stock, or downloaded imagery is used anywhere.
 *
 * Folders: branding/, backgrounds/, mascots/ under /images
 */
import mckvieHackathonLogo from '../images/branding/mckvie-hackathon-logo.JPG';
import mascotMinionDuo from '../images/mascots/mascot-minion-duo.JPG';
import mascotMinionGuitarist from '../images/mascots/mascot-minion-guitarist.JPG';
import mascotMinionSelfie from '../images/mascots/mascot-minion-selfie.JPG';
import mascotMinionSleeping from '../images/mascots/mascot-minion-sleeping.JPG';
import mascotMinionChampion from '../images/mascots/mascot-minion-champion.JPG';
import cyberpunkMinionHero from '../images/backgrounds/cyberpunk-minion-hero.JPG';
import cyberpunkMinionCityscape from '../images/backgrounds/cyberpunk-minion-cityscape.JPG';

export const ASSETS = {
  mckvieHackathonLogo,
  mascotMinionDuo,
  mascotMinionGuitarist,
  mascotMinionSelfie,
  mascotMinionSleeping,
  mascotMinionChampion,
  cyberpunkMinionHero,
  cyberpunkMinionCityscape,
  // Short aliases
  logo: mckvieHackathonLogo,
  mascotDuo: mascotMinionDuo,
  mascotGuitar: mascotMinionGuitarist,
  mascotSelfie: mascotMinionSelfie,
  mascotSleeping: mascotMinionSleeping,
  mascotTrophy: mascotMinionChampion,
  cityHero: cyberpunkMinionHero,
  cityWide: cyberpunkMinionCityscape,
} as const;

export type AssetKey = keyof typeof ASSETS;
