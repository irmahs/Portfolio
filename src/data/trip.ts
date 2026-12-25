import type { Text } from './text';

export interface City {
  /** The drawing in src/art/cities. */
  scene: string;
  name: string;
  detail?: Text;
  when: Text;
  what: Text;
  /** What leaves this city for the next one. */
  leavesBy: Vehicle;
}

export interface Vehicle {
  /** The drawing in src/art/vehicles. */
  art: string;
  /** Width on the map, in pixels. */
  width: number;
  /** Planes climb over the map, the horse hops, the rest roll along the ground. */
  moves?: 'flies' | 'hops';
}

const airbus: Vehicle = { art: 'airbus', width: 144, moves: 'flies' };
const bus: Vehicle = { art: 'bus', width: 83 };
const horse: Vehicle = { art: 'horse', width: 88, moves: 'hops' };
const propellerPlane: Vehicle = { art: 'propeller-plane', width: 71, moves: 'flies' };
const tgv: Vehicle = { art: 'tgv', width: 181 };
const tram: Vehicle = { art: 'tram', width: 129 };
const metro: Vehicle = { art: 'metro', width: 114 };

export const cities: City[] = [
  {
    scene: 'phnom-penh',
    name: 'Phnom Penh',
    when: { en: '2000 to 2013', fr: '2000 à 2013' },
    what: {
      en: 'Where it all started. International Baccalaureate programme at NISC.',
      fr: 'Là où tout a commencé. Programme du Baccalauréat International à NISC.',
    },
    leavesBy: airbus,
  },
  {
    scene: 'metz-school',
    name: 'Metz',
    detail: { en: 'my school years', fr: 'mes années lycée' },
    when: { en: '2013 to 2019', fr: '2013 à 2019' },
    what: {
      en: 'A new country and a new school. Science baccalauréat at Jean XXIII.',
      fr: 'Un nouveau pays et une nouvelle école. Bac S à Jean XXIII.',
    },
    leavesBy: bus,
  },
  {
    scene: 'metz-university',
    name: 'Metz',
    detail: { en: 'my university years', fr: 'mes années fac' },
    when: { en: 'Sep 2019 to Aug 2021', fr: 'Sept. 2019 à août 2021' },
    what: {
      en: 'Same city, new building. A technical degree in computer science.',
      fr: 'Même ville, nouveau bâtiment. Un DUT Informatique.',
    },
    leavesBy: horse,
  },
  {
    scene: 'horsens',
    name: 'Horsens',
    when: { en: 'Feb to Jun 2021', fr: 'Févr. à juin 2021' },
    what: {
      en: 'An Erasmus semester in software engineering at VIA University College, Denmark.',
      fr: 'Un semestre Erasmus en génie logiciel à VIA University College, au Danemark.',
    },
    leavesBy: propellerPlane,
  },
  {
    scene: 'bordeaux',
    name: 'Bordeaux',
    when: { en: 'Sep 2021 to Oct 2024', fr: 'Sept. 2021 à oct. 2024' },
    what: {
      en: 'A bachelor’s and a master’s degree in business informatics.',
      fr: 'Une licence et un master MIAGE (informatique et gestion).',
    },
    leavesBy: tgv,
  },
  {
    scene: 'strasbourg',
    name: 'Strasbourg',
    when: { en: 'Aug 2025 to Apr 2026', fr: 'Août 2025 à avril 2026' },
    what: {
      en: 'Consultant at EFOR for Euro-Information, affiliated with Crédit Mutuel.',
      fr: 'Consultante chez EFOR pour Euro-Information, filiale du Crédit Mutuel.',
    },
    leavesBy: tram,
  },
  {
    scene: 'paris',
    name: 'Paris',
    when: { en: 'Now', fr: 'Maintenant' },
    what: {
      en: 'Software engineer in a new city, open to a full-time job. Available immediately.',
      fr: 'Ingénieure logiciel dans une nouvelle ville, à la recherche d’un CDI. Disponible immédiatement.',
    },
    leavesBy: metro,
  },
];
