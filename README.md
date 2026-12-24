# ishan-roy.github.io

The code of my portfolio: **[ishan-roy.github.io](https://ishan-roy.github.io/)**

[![A bridge of blocks between a blue bank and a coffee-coloured one, beside the words: I help business and IT understand each other](public/assets/images/og.jpg)](https://ishan-roy.github.io/)

Business stands on one bank and IT on the other. The same 303 blocks build both banks and the bridge between them, and rearrange to tell each project while you scroll.

## Ways to open it

| Link | What you get |
| --- | --- |
| [ishan-roy.github.io](https://ishan-roy.github.io/) | The page in business language |
| [?read=it](https://ishan-roy.github.io/?read=it) | The same page in IT language |
| [?view=facts](https://ishan-roy.github.io/?view=facts) | Only the facts, on one plain page |

## How it works

- **Two languages.** Every explanation is written twice, for business and for IT, with the same facts. Both versions share one place on the page, so switching never moves what is below.
- **One model.** A single Three.js stage stands behind the whole page. The scroll position decides how the blocks are arranged, and every change can stop halfway and run backwards.
- **Words first.** The build writes every page as plain HTML. The text, my email and my CV are there before any script has run.
- **It does not need the show.** The page also works without JavaScript, without 3D, with reduced motion, from the keyboard, with very large text and on paper.
- **No tracking.**

## Run it

You need [Node.js](https://nodejs.org/) 24.

```bash
npm ci
npm run dev
```

The page is then at <http://127.0.0.1:5173>.

| Command | What it does |
| --- | --- |
| `npm test` | Runs the tests |
| `npm run build` | Checks the types, builds the site into `dist` and writes the words into its HTML |
| `npm run preview` | Shows the built site at <http://127.0.0.1:4173> |

## Where things are

| Place | What is in it |
| --- | --- |
| `src/content` | All words and facts, in both languages. Start here to change what the page says |
| `src/sections` | The parts of the page, from the opening to the contact section |
| `src/scene` | The block model. `layouts.ts` places the blocks, `story.ts` ties them to the scroll position, `people.ts` moves the people |
| `src/translator` | The switch between business and IT |
| `src/facts` | The black hole and the plain page behind it |
| `src/demos` | The small browser sketches of the apps |
| `src/motion` | The tour, the pause button and the show in the skill search |
| `src/styles` | Styles, split up like the page |
| `scripts` | Mixes the bridge's colours like paint, and writes the words into the HTML |
| `public` | Files that are published as they are |

[DESIGN.md](DESIGN.md) explains the design and its rules.

A push to `main` tests, builds and publishes the site with [GitHub Actions](.github/workflows/deploy.yml).

## Made with

React, TypeScript, Vite, Tailwind CSS, shadcn/ui on Base UI, GSAP and Three.js.

The typefaces are [Mona Sans](https://github.com/github/mona-sans) and [Hubot Sans](https://github.com/github/hubot-sans) by GitHub. The line drawings run on [Hairline](https://hairline.lucasmarkes.com), the signature was drawn with [Tegaki](https://tegaki.ink/), and the icons are Google's Material Icons.

## Licence

[Apache License 2.0](LICENSE)
