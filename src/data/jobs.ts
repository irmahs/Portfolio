import type { Text } from './text';

export interface Job {
  company: string;
  role: Text;
  from: Text;
  to: Text;
  /** The drawing in src/art/cities shown on the stamp, and how far the stamp is tilted. */
  scene: string;
  tilt: number;
  color: string;
  points: Text[];
  technology: Text[];
}

export const jobs: Job[] = [
  {
    company: 'Euro-Information, Strasbourg',
    role: {
      en: 'Software engineer at the Crédit Mutuel group, through EFOR',
      fr: 'Ingénieure logiciel pour le groupe Crédit Mutuel, via EFOR',
    },
    from: { en: 'Aug 2025', fr: 'Août 2025' },
    to: { en: 'Apr 2026', fr: 'Avril 2026' },
    scene: 'european-parliament',
    tilt: -4,
    color: '#f9b8a8',
    points: [
      {
        en: 'I redesigned a validation flow, so clients can change payment terminal provider in just 2 to 3 days.',
        fr: 'J’ai repensé un parcours de validation : les clients peuvent changer de prestataire de terminal de paiement en 2 à 3 jours seulement.',
      },
      {
        en: 'I built an incident-monitoring tool from scratch, which helps the team spot outages the same day.',
        fr: 'J’ai créé de zéro un outil de suivi des incidents, qui aide l’équipe à repérer les pannes le jour même.',
      },
      {
        en: 'I maintained care claim software for more than 66,000 healthcare professionals. For its C modules, I added automatic crash alerts and wrote new technical documentation.',
        fr: 'J’ai maintenu des logiciels de feuilles de soins pour plus de 66 000 professionnels de santé. Pour les modules C, j’ai ajouté des alertes automatiques en cas de crash et rédigé une nouvelle documentation technique.',
      },
    ],
    technology: ['C#', '.NET', 'C', 'Oracle'],
  },
  {
    company: 'La Banque Postale, Gradignan',
    role: { en: 'Software engineer, apprenticeship', fr: 'Ingénieure logiciel, en alternance' },
    from: { en: 'Sep 2022', fr: 'Sept. 2022' },
    to: { en: 'Oct 2024', fr: 'Oct. 2024' },
    scene: 'gradignan',
    tilt: 3,
    color: '#c9d6fa',
    points: [
      {
        en: 'I built transfer history and standing orders for a banking app with more than 10 million customers, and shipped its search.',
        fr: 'J’ai développé l’historique des virements et les virements permanents d’une application bancaire de plus de 10 millions de clients, et mis en production sa recherche.',
      },
      {
        en: 'I was the team’s accessibility lead, testing the app with screen readers.',
        fr: 'J’étais la référente accessibilité de l’équipe et je testais l’application avec des lecteurs d’écran.',
      },
      {
        en: 'I deployed through CI/CD pipelines and led our sprint retrospectives.',
        fr: 'J’ai déployé via des pipelines CI/CD et animé nos rétrospectives de sprint.',
      },
    ],
    technology: [
      'React Native',
      'TypeScript',
      'AngularJS',
      { en: 'Accessibility', fr: 'Accessibilité' },
      'GitHub CI/CD',
      'Agile',
    ],
  },
  {
    company: 'Sogeti, Pessac',
    role: {
      en: 'Test automation engineer, internship',
      fr: 'Ingénieure en automatisation de tests, en stage',
    },
    from: { en: 'Apr 2022', fr: 'Avril 2022' },
    to: { en: 'Jun 2022', fr: 'Juin 2022' },
    scene: 'pessac',
    tilt: -3,
    color: '#b5decb',
    points: [
      {
        en: 'I automated test scripts, wrote test plans from the business requirements and tracked the defects.',
        fr: 'J’ai automatisé des scripts de test, rédigé des plans de test à partir des besoins métier et suivi les anomalies.',
      },
    ],
    technology: ['Selenium', 'Appium', 'Squash', 'Jira', 'Confluence'],
  },
];
