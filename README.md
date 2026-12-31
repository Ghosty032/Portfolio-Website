# Portfolio

Personal portfolio site for Sanskaar Thukral — a single scrolling page: a
name-first hero, projects shown as animated demos, an experience
timeline, skills with real examples, an about section, and a contact footer that shows what's
currently playing on Spotify.

## Stack

| Concern         | Choice                                        |
| --------------- | --------------------------------------------- |
| Framework       | Next.js 16 (App Router), React 19             |
| Language        | TypeScript                                    |
| Styling         | Tailwind CSS v4 (`@theme inline` tokens)      |
| Animation       | Framer Motion (respects reduced motion)       |
| Scroll          | Lenis smooth wheel scrolling (off for touch screens and reduced motion) |
| Fonts           | Clash Display, Geist, Geist Mono              |
| Icons           | lucide-react                                  |

## Getting started

```bash
npm install
npm run dev
```

Then open <http://localhost:3000>.

Other scripts: `npm run build`, `npm run start`, `npm run lint`.

## Environment

The Spotify "now playing" card needs three values in `.env.local` (gitignored —
never commit it):

```
SPOTIFY_CLIENT_ID=
SPOTIFY_CLIENT_SECRET=
SPOTIFY_REFRESH_TOKEN=
```

Create an app in the [Spotify developer dashboard](https://developer.spotify.com/dashboard)
for the id and secret. Register this redirect URI on the app — Spotify rejects
`localhost`, loopback must be the `127.0.0.1` literal:

```
http://127.0.0.1:3000/api/auth/callback/spotify
```

Then mint the refresh token (the script reads `.env.local` itself):

```bash
node scripts/get-spotify-token.js
```

Refresh tokens are long-lived but **not** permanent — changing your Spotify
password, rotating the client secret, or removing the app under
[account apps](https://www.spotify.com/account/apps/) revokes them. When that
happens the route logs `Spotify token refresh failed (400 invalid_grant)`;
re-run the script and replace `SPOTIFY_REFRESH_TOKEN`.

Without these the API route returns `{ isPlaying: false }`. The footer card only
shows while something is playing, so it stays hidden; everything else on the
page works fine.

## Layout

```
app/
  data.ts                        ALL site copy: profile, projects, experience, skills
  layout.tsx                     fonts, metadata, smooth scroll, reduced-motion provider
  page.tsx                       section composition
  globals.css                    design tokens (colours, fonts), grain, scrollbar
  icon.svg                       favicon
  opengraph-image.tsx            generated social preview card
  api/spotify/now-playing/       refresh token -> access token -> current track
  components/
    Cursor.tsx                   ring around the cursor; add data-cursor="Word" to show a word
    Nav.tsx                      hero menu at the top, menu button once scrolled
    HeroMenu.tsx                 link columns over the hero
    MenuParts.tsx                link columns, time and Spotify, shared by both menus
    useNowPlaying.ts             one shared Spotify poll
    Hero.tsx                     name, role, tagline, CTAs, IST clock
    HeroGrid.tsx                 hero grid that lights up around the cursor
    Pipeline.tsx                 animated workflow diagram in the hero, with a
                                 "Break it" button
    RepairBot.tsx                robot that fixes the pipeline when a run breaks
    Work.tsx                     project picker with an animated demo per project
    demos.tsx                    animated illustrations for individual projects
    flow.tsx                     step nodes and dotted lines for the hero pipeline
    useReduced.ts                reduced-motion hook
    Experience.tsx               role timeline
    Skills.tsx                   skills section: the cards + the chips
    ChipStacks.tsx               the other tools as poker chips, with where each was used
    ChipFlip.tsx                 a clicked chip, flipped up to the middle of the screen
    PokerChip.tsx                the chip itself: flat for the stacks, 3D for the flip
    SkillCards.tsx               skills dealt as playing cards; each deals its examples
    PlayingCard.tsx              card back, edge, light and tilt, shared by all cards
    LastCard.tsx                 contact: the Joker business card
    JokerBot.tsx                 the robot in a jester hat
    HeroGradient.tsx             red and blue gradient behind the hero
    cardGradient.ts              the moving gradient on the cards and hero (WebGL)
    Suit.tsx                     hearts, diamonds, spades and clubs
    About.tsx                    about paragraphs + education
    Contact.tsx                  contact CTA, socials, Spotify, clock
    NowPlaying.tsx               Spotify card (polls the API route)
    LocalClock.tsx               IST clock
    Reveal.tsx                   fade-up-on-scroll wrapper
    SectionHeading.tsx           "01 / Label" + section title
    MotionProvider.tsx           MotionConfig reducedMotion="user"
    SmoothScroll.tsx             Lenis: smooth wheel + anchor scrolling
```

To update content, edit `app/data.ts`; the components only handle layout. The
resume PDF is served from `public/Sanskaar_s_Resume.pdf`.

## Deploying

Deploys to Vercel as a standard Next.js app. Add the three Spotify variables to
the project's environment settings.
