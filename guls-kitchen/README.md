# 🍓 Gul's Kitchen

A cute, chibi-style community cooking website. Anyone can sign up, share recipes, rate and comment on
other people's dishes, and collect badges as they go. Built to go public on your own domain.

![Gul the red panda chef](public/brand/gul-kitchen-logo-horizontal.png)

## What's inside

- **Sections:** Fitness, Sweet, Your Average Lunch, Appetizers, Drinks, plus All. Search, sort (newest, top rated,
  most cooked, quickest) and pages of 24.
- **125 starter recipes** (25 per section), posted by the house account `@gulskitchen`. Each method is our own
  write-up and every recipe links to the page that inspired it (see *Starter recipes* below).
- **Accounts:** sign up with display name, @handle, email and password. Every member gets a public member ID
  (`GK-000123`), a bio and a **food buddy avatar** they build themselves (7 shapes, 8 colours, eyes, mouths,
  accessories like a chef hat, bow, flower or crown).
- **Posting:** anyone signed in can share a recipe with a sticker cover or their own photo, ingredients, steps
  and an optional credit link. Authors can edit or delete their recipes and **turn comments on or off**.
- **Rating & cooking:** 1 to 5 star ratings (not on your own recipe), "I made this!", and Save to your cookbook.
- **Comments:** hearts on comments, report button, delete for the comment writer, the recipe author and mods.
- **Achievements:** 40 badges in five tiers (Bronze, Silver, Gold, Diamond, Rainbow), progress bars, 4 secret
  badges, XP and 9 levels from 🥚 Little Egg to 🌹 Legendary Gul, pinned showcase badges on profiles, a
  confetti + toast celebration when you unlock one, and a Top cooks leaderboard. Includes the two you asked
  for: **Rater** (first rating) and **Critique** (more than 100 ratings), plus ladders for cooking, posting,
  chatting, fame, kindness, collecting, daily streaks and section specialists.
- **Spam protection & temporary bans:** comments are checked for link spam, repeated text, ALL CAPS shouting,
  blocked words, duplicate posts and flooding. Each catch is a strike; **3 strikes in 24 hours = automatic
  time-out**: 1 hour, then 24 hours, 7 days and 30 days for repeat offenders. People on a time-out can browse
  but can't post, rate or comment. A comment reported by 3 people is hidden until a moderator checks it.
- **Mod desk** (`/mod`) for moderators and admins: reported comments, time-outs (give/lift), spam strike log,
  and (admins only) making people moderators.
- **Donate page** (`/donate`) with three cute tiers. You plug in your own donation link (see below).
- Cute extras: the red panda mascot who reacts when you tap her, floating food stickers, a sticker marquee,
  sparkle cursor trail (off on phones and for reduced-motion users), bouncy squishy buttons, polka-dot paper.

**Stack:** Next.js 15 (App Router, server actions) · React 19 · PostgreSQL · `pg` · bcrypt passwords with
database sessions · no other services needed. Photos are stored in the database, so any host works.

## Run it on your computer

You need Node.js 20+ and a PostgreSQL database (local, or a free one from Neon or Supabase).

```bash
npm install
cp .env.example .env          # then set DATABASE_URL in .env
npm run db:setup              # creates the tables and adds the 125 starter recipes
npm run dev                   # open http://localhost:3000
```

Make yourself the admin after you sign up on the site:

```bash
npm run make-admin -- yourhandle
```

## Put it online with your own domain

Pick **one** of these.

### Option A: Vercel + Neon (easiest, free to start)
1. Create a free Postgres database at [neon.tech](https://neon.tech) (or Supabase) and copy its connection string.
2. Push this folder to a GitHub repository and import it at [vercel.com](https://vercel.com).
3. In the Vercel project's Environment Variables, add `DATABASE_URL` (the connection string) and
   `SITE_URL` (e.g. `https://gulskitchen.com`).
4. Deploy. Then, on your computer with the same `DATABASE_URL` in `.env`, run `npm run db:setup` once.
5. In Vercel → Settings → Domains, add your domain and follow the DNS steps your domain shop shows.

### Option B: Railway or Render
Create a new project from your GitHub repo, add a PostgreSQL database in the same project, set
`DATABASE_URL` and `SITE_URL`, use `npm run build` as the build command and
`npm run db:setup && npm start` as the start command. Add your domain in the service settings.

### Option C: Your own server (VPS) with Docker
```bash
POSTGRES_PASSWORD=pick-a-long-one SITE_URL=https://gulskitchen.com docker compose up -d --build
```
This starts the database and the site on port 3000 and sets up the tables and recipes automatically.
Put [Caddy](https://caddyserver.com) or Nginx in front for HTTPS. Back up the `pgdata` volume regularly.

## Settings (environment variables)

| Variable | What it does |
|---|---|
| `DATABASE_URL` | **Required.** PostgreSQL connection string. |
| `SITE_URL` | The public address. When it starts with `https://`, login cookies are marked secure. |
| `DATABASE_SSL` | Set to `false` if your database doesn't use SSL (local ones are detected automatically). |
| `DONATE_URL` | Your donation page link. Until it is set, `/donate` says donations aren't switched on yet. |
| `DONATE_URL_SMALL`, `DONATE_URL_MEDIUM`, `DONATE_URL_BIG` | Optional separate links for the 3 tiers (e.g. Stripe Payment Links with fixed amounts). Missing ones fall back to `DONATE_URL`. |
| `DONATE_AMOUNTS` | Labels for the tiers, default `$3,$10,$25`. |
| `BLOCKED_WORDS` | Extra spam words/phrases, comma separated. |

## Turning on donations

The site never handles card details. You make a page with a payment provider and paste its link:

- **Ko-fi** or **Buy Me a Coffee**: easiest. Sign up, copy your page link, set `DONATE_URL`.
- **Stripe Payment Links**: make one Payment Link per amount (e.g. $3, $10, $25) in the Stripe dashboard and set
  `DONATE_URL_SMALL/MEDIUM/BIG` and `DONATE_URL` (a "customer chooses the amount" link works well as the main one).
- **PayPal.me** or **Patreon**: paste your link as `DONATE_URL`.

Check each provider's rules for your country and whether you are collecting as a person or a business.

## Changing things

- **Badges & levels:** `lib/achievements.ts` (names, icons, goals, XP). New ones are awarded automatically next
  time someone does something.
- **Spam rules & ban lengths:** `lib/moderation.ts` (`LIMITS`, `BAN_STEPS_HOURS`, the blocked phrase list).
- **Sections:** `lib/sections.ts` and the `section` check in `db/schema.sql`.
- **Colours & style:** `app/globals.css` (tokens at the top). Logo files are in `public/brand/`.
- **Starter recipes:** `db/recipes/*.mjs`. `npm run db:seed` adds any new ones and never duplicates.

## Starter recipes and credits

The 125 starter recipes are popular, well-loved dishes we picked from Once Upon a Chef, olive magazine,
Skinnytaste, Chelsea's Messy Apron, Culinary Hill and Natasha's Kitchen. The method on each page is our own
wording, the ingredient lists are typical versions of each dish, and every recipe page links to the original
for the author's exact amounts and photos. They start with zero ratings; the community's ratings decide what
rises to the top.

## Before you go big (good next steps)

These aren't needed to launch, but are worth adding as the site grows:

- **Email:** a "forgot password" flow and email verification need an email service (Resend, Postmark, SES).
- **Bot protection on sign-up:** there is a hidden honeypot field and a per-IP limit; add Cloudflare Turnstile
  or hCaptcha if bots show up.
- **Rate limits** are kept in memory, per server. If you run several servers, move them to Redis/Upstash.
- **Photos** live in Postgres, which is simple but grows the database. Move them to S3/R2 if you get lots.
- **Legal pages:** add a privacy policy and terms before collecting sign-ups from the public.
