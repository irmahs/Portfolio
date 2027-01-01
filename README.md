# Portfolio: Irma Houver Sing

My portfolio as a paper map: it unfolds, follows the cities I have lived in, and ends with a paper airplane.

**Live:** https://irmahs.github.io/Portfolio

## What is on the page

- **The map:** scroll, swipe or click through seven cities, while a plane, a bus, a horse and others travel between them
- **What I've worked on:** a ticket for each job
- **What I've built:** Tournament Leaderboard, and a passport with a stamp for each app
- **Where next?:** three cards (past, present, future), then how to reach me
- **The gecko**, beside the language switch (top left on a phone): back to [irmahs.dev](https://irmahs.dev), in the same tab
- English and French, with the matching CV. The choice is remembered.
- Something falls and settles on the page in every season: snow in winter, cherry blossom in spring, a lemon and lime slushy in summer, leaves in autumn. The party popper at the top turns it off, and the choice is remembered. On 2 January, confetti bursts over the page and slowly takes the place of the snow, with a birthday wish. Add `?season=spring` to the address to see one early, or `?season=birthday`.
- No animations for visitors whose device asks for reduced motion

## Built with

[Astro](https://astro.build), TypeScript and [GSAP](https://gsap.com). Astro turns the components into one plain HTML page. GSAP runs the animations: the timings are at the top of `src/scripts/opening.ts` and `src/scripts/travel.ts`, and the shared eases are in `src/scripts/motion.ts`.

| Folder | What is in it |
|---|---|
| `src/data/` | All the text, in both languages: cities, jobs, projects, links |
| `src/components/` | One component for each part of the page |
| `src/art/` | The drawings, as SVG |
| `src/images/` | Screenshots of the apps. Astro resizes and compresses them. |
| `src/scripts/` | The opening, the trip, the map, the passport, the cards, the language switch and the seasons |
| `src/styles/` | One style sheet for each part of the page |

To change a text, a date or a skill, edit the matching file in `src/data/`.

## Run it

Needs Node 22.23.4 or later.

```sh
npm install
npm run dev      # http://localhost:4321/Portfolio
npm run build    # checks the types, then builds into dist/
```

## Deployment

Every push to `main` builds the site and puts it on GitHub Pages.
