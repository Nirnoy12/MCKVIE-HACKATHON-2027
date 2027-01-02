import mckvieHackathonLogo from '../images/branding/mckvie-hackathon-logo-Photoroom.png';
import downloadPdfBanner from '../images/branding/download-pdf.jpeg';
import mckvieLogo from '../images/about/MCKVIE.png';
import mascotMinionDuo from '../images/mascots/mascot-minion-duo.JPG';
import mascotMinionGuitarist from '../images/mascots/mascot-minion-guitarist.JPG';
import mascotMinionSelfie from '../images/mascots/mascot-minion-selfie.JPG';
import mascotMinionSleeping from '../images/mascots/mascot-minion-sleeping.JPG';
import mascotMinionChampion from '../images/mascots/mascot-minion-champion.JPG';
import cyberpunkMinionHero from '../images/backgrounds/cyberpunk-minion-hero.JPG';
import cyberpunkMinionCityscape from '../images/backgrounds/cyberpunk-minion-cityscape.JPG';

import logoTime from '../images/sponsors/timelogo.jpg';
import logoImperial from '../images/sponsors/imperial logo web-01.jpg';
import logoIete from '../images/sponsors/IETE_LOGO.jpg';
import logoKompath from '../images/sponsors/COMPATH .png';
import logoKtech from '../images/sponsors/ktech1.png';
import logoPerplexity from '../images/sponsors/perplexity.png';
import logoGdgIem from '../images/sponsors/gdgiem.png';
import logoGdgAot from '../images/sponsors/gdgocaot.png';
import logoGdgMckvie from '../images/sponsors/gdgocmckvie.jpeg';
import logoGdgRcc from '../images/sponsors/gdgrcc.png';
import logoGdgStcet from '../images/sponsors/gdgst.png';
import logoGdgTms from '../images/sponsors/gdgtms.jpg';

export const ASSETS = {
  mckvieHackathonLogo,
  downloadPdfBanner,
  mckvieLogo,
  mascotMinionDuo,
  mascotMinionGuitarist,
  mascotMinionSelfie,
  mascotMinionSleeping,
  mascotMinionChampion,
  cyberpunkMinionHero,
  cyberpunkMinionCityscape,
  logo: mckvieHackathonLogo,
  mascotDuo: mascotMinionDuo,
  mascotGuitar: mascotMinionGuitarist,
  mascotSelfie: mascotMinionSelfie,
  mascotSleeping: mascotMinionSleeping,
  mascotTrophy: mascotMinionChampion,
  cityHero: cyberpunkMinionHero,
  cityWide: cyberpunkMinionCityscape,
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