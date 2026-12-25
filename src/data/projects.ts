import type { Text } from './text';

export const leaderboard = {
  title: 'Tournament Leaderboard, 2026',
  summary: {
    en: 'A platform any esports organization can use to run Valorant tournaments',
    fr: 'Une plateforme pour toute organisation esport qui lance ses tournois Valorant',
  } satisfies Text,
  url: 'https://tournament-leaderboard.irmahs.dev/',
  open: { en: 'Open Tournament Leaderboard', fr: 'Ouvrir Tournament Leaderboard' } satisfies Text,
  photo: {
    en: 'Screenshot of Tournament Leaderboard',
    fr: 'Capture d’écran de Tournament Leaderboard',
  } satisfies Text,
  /** The pictures are in src/images. */
  photos: [
    { image: 'leaderboard-home', tilt: -4, caption: { en: 'The home page', fr: 'L’accueil' } },
    {
      image: 'leaderboard-season',
      tilt: 2,
      caption: { en: 'The season leaderboard', fr: 'Le classement de la saison' },
    },
    { image: 'leaderboard-matches', tilt: -2, caption: { en: 'The matches', fr: 'Les matchs' } },
  ] satisfies { image: string; tilt: number; caption: Text }[],
  points: [
    {
      en: 'It’s live: players and staff use it at every monthly tournament of Alsace Arena.',
      fr: 'Elle est en ligne : les joueurs et le staff l’utilisent à chaque tournoi mensuel d’Alsace Arena.',
    },
    {
      en: 'Google sign-in, access by role, and each organization’s data kept apart in the database.',
      fr: 'Connexion Google, accès par rôles, et des données séparées pour chaque organisation dans la base.',
    },
    {
      en: 'More than 450 tests run before each merge, then it deploys itself to a server I manage.',
      fr: 'Plus de 450 tests passent avant chaque merge, puis elle se déploie toute seule sur un serveur que j’administre.',
    },
  ] satisfies Text[],
  technology: ['Java 21', 'Spring Boot', 'Angular', 'Docker', 'Mockito', 'OpenAPI'],
};

export const hub = {
  title: { en: 'My app hub, 2026', fr: 'Mes applications, 2026' } satisfies Text,
  technology: ['Node.js', 'Next.js', 'PostgreSQL', 'Docker', 'Hetzner'],
};

export interface App {
  /** Names both the stamp in src/art/stamps and the picture in src/images. */
  id: string;
  name: Text;
  what: Text;
  open: Text;
  photo: Text;
  url: string;
  /** The colour of its page in the passport, and how far its stamp is tilted. */
  color: string;
  tilt: number;
}

export const apps: App[] = [
  {
    id: 'landing-page',
    name: { en: 'My landing page', fr: 'Ma page d’accueil' },
    what: {
      en: 'My home on the web, and the way into all my apps.',
      fr: 'Mon chez-moi sur le web, et la porte d’entrée de toutes mes applications.',
    },
    open: { en: 'Open my landing page', fr: 'Ouvrir ma page d’accueil' },
    photo: { en: 'Screenshot of my landing page', fr: 'Capture d’écran de ma page d’accueil' },
    url: 'https://irmahs.dev/',
    color: '#c9d6fa',
    tilt: -6,
  },
  {
    id: 'irma-in-paris',
    name: 'Irma in Paris',
    what: {
      en: 'A dashboard for everyday life in Paris.',
      fr: 'Un tableau de bord pour la vie quotidienne à Paris.',
    },
    open: { en: 'Open Irma in Paris', fr: 'Ouvrir Irma in Paris' },
    photo: { en: 'Screenshot of Irma in Paris', fr: 'Capture d’écran d’Irma in Paris' },
    url: 'https://paris.irmahs.dev',
    color: '#f9c3b5',
    tilt: 5,
  },
  {
    id: 'mini-games',
    name: 'Mini Games',
    what: { en: 'Games to play alone or with friends.', fr: 'Des jeux, en solo ou entre amis.' },
    open: { en: 'Open Mini Games', fr: 'Ouvrir Mini Games' },
    photo: { en: 'Screenshot of Mini Games', fr: 'Capture d’écran de Mini Games' },
    url: 'https://minigames.irmahs.dev',
    color: '#bfe3d1',
    tilt: 4,
  },
  {
    id: 'realms',
    name: 'Realms',
    what: { en: 'A collection of magical worlds.', fr: 'Une collection de mondes magiques.' },
    open: { en: 'Open Realms', fr: 'Ouvrir Realms' },
    photo: { en: 'Screenshot of Realms', fr: 'Capture d’écran de Realms' },
    url: 'https://realms.irmahs.dev',
    color: '#dcd2f5',
    tilt: -5,
  },
  {
    id: 'tools',
    name: 'Tools',
    what: {
      en: 'Small tools for everyday and creative things.',
      fr: 'De petits outils créatifs et du quotidien.',
    },
    open: { en: 'Open Tools', fr: 'Ouvrir Tools' },
    photo: { en: 'Screenshot of Tools', fr: 'Capture d’écran de Tools' },
    url: 'https://tools.irmahs.dev',
    color: '#fbdd8e',
    tilt: -4,
  },
  {
    id: 'pantry-spinner',
    name: 'Pantry Spinner',
    what: {
      en: 'Meal ideas from what’s in the pantry.',
      fr: 'Des idées de repas avec ce qu’il y a dans le placard.',
    },
    open: { en: 'Open Pantry Spinner', fr: 'Ouvrir Pantry Spinner' },
    photo: { en: 'Screenshot of Pantry Spinner', fr: 'Capture d’écran de Pantry Spinner' },
    url: 'https://pantry-spinner.irmahs.dev',
    color: '#ffcdb6',
    tilt: 7,
  },
];

export const toolbox: Text = {
  en: 'React, SQL, Spring Security, Maven, GitHub Actions, JUnit, Testcontainers and SonarQube.',
  fr: 'React, SQL, Spring Security, Maven, GitHub Actions, JUnit, Testcontainers et SonarQube.',
};

export const spoken: Text = { en: 'French, English and Khmer.', fr: 'français, anglais et khmer.' };
