/**
 * CENTRAL ASSET REGISTRY
 * ----------------------
 * Every visual asset used across the site is supplied by the event team.
 * No generated, stock, or downloaded imagery is used anywhere.
 *
 * Folders: branding/, backgrounds/, mascots/, sponsors/ under /images
 */
import mckvieHackathonLogo from '../images/branding/mckvie-hackathon-logo.JPG';
import mascotMinionDuo from '../images/mascots/mascot-minion-duo.JPG';
import mascotMinionGuitarist from '../images/mascots/mascot-minion-guitarist.JPG';
import mascotMinionSelfie from '../images/mascots/mascot-minion-selfie.JPG';
import mascotMinionSleeping from '../images/mascots/mascot-minion-sleeping.JPG';
import mascotMinionChampion from '../images/mascots/mascot-minion-champion.JPG';
import cyberpunkMinionHero from '../images/backgrounds/cyberpunk-minion-hero.JPG';
import cyberpunkMinionCityscape from '../images/backgrounds/cyberpunk-minion-cityscape.JPG';

// Sponsor & community partner logos
import logoKompath from '../images/sponsors/COMPATH .png';
import logoKtech from '../images/sponsors/ktech1.png';
import logoPerplexity from '../images/sponsors/perplexity.png';
import logoTime from '../images/sponsors/timelogo.jpg';
import logoImperial from '../images/sponsors/imperial logo web-01.jpg';
import logoIete from '../images/sponsors/IETE_LOGO.jpg';
import logoGdgIem from '../images/sponsors/gdgiem.png';
import logoGdgAot from '../images/sponsors/gdgocaot.png';
import logoGdgMckvie from '../images/sponsors/gdgocmckvie.jpeg';
import logoGdgRcc from '../images/sponsors/gdgrcc.png';
import logoGdgStcet from '../images/sponsors/gdgst.png';
import logoGdgTms from '../images/sponsors/gdgtms.jpg';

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
  // Sponsor & partner logos
  logoKompath,
  logoKtech,
  logoPerplexity,
  logoTime,
  logoImperial,
  logoIete,
  logoGdgIem,
  logoGdgAot,
  logoGdgMckvie,
  logoGdgRcc,
  logoGdgStcet,
  logoGdgTms,
} as const;

export type AssetKey = keyof typeof ASSETS;