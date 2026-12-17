# Portfolio

Personal portfolio site for Sanskaar Thukral — a single scrolling page with a
countdown intro, an animated hero, a tech-stack bento grid, a project timeline
and a footer that shows what's currently playing on Spotify.

## Stack

| Concern         | Choice                                      |
| --------------- | ------------------------------------------- |
| Framework       | Next.js 16 (App Router), React 19            |
| Language        | TypeScript                                   |
| Styling         | Tailwind CSS v4 (`@theme inline` tokens)     |
| Scroll          | Lenis, driven by the GSAP ticker             |
| Animation       | GSAP + ScrollTrigger, Framer Motion          |
| 3D              | Three.js (starfield)                         |
| Icons           | lucide-react                                 |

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

Without these the API route returns `{ isPlaying: false }` and the footer falls
back to a placeholder — everything else on the page works fine.

## Layout

```
app/
  layout.tsx                     fonts, metadata, cursor + smooth scroll shell
  page.tsx                       section composition
  globals.css                    Tailwind theme tokens, Lenis + scrollbar styles
  opengraph-image.tsx            generated social preview card
  api/spotify/now-playing/       refresh token -> access token -> current track
  components/
    TitleScreen.tsx              countdown intro overlay, click to dismiss
    HeroBackground.tsx           hero copy, IST clock, gradient orb + noise
    FloatingPillNav.tsx          fixed pill nav + resume link
    MiniBentoGrid.tsx            about blurb + tech-stack bento
    ProjectSection.tsx           project cards along an animated SVG path
    LiveStatusFooter.tsx         availability, Spotify card, socials
    StarryBackground.tsx         Three.js starfield
    CustomCursor.tsx             custom cursor (fine pointers only)
    SmoothScroll.tsx             Lenis <-> ScrollTrigger wiring
```

Content lives inline in the components: projects in `ProjectSection.tsx`, the
tech grid in `MiniBentoGrid.tsx`, links in `LiveStatusFooter.tsx`.

## Deploying

Deploys to Vercel as a standard Next.js app. Add the three Spotify variables to
the project's environment settings.
