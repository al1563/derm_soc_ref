# derm_ref

A dermatology reference web app built for residents and medical students, with skin-of-color representation as a first-class design axis — not a filter.

**Status:** alpha. Content is demo material pending board-certified dermatologist review. Do not cite as authoritative.

---

## Quick start (no coding background needed)

These instructions assume you have never used a terminal. Follow in order.

### 1. Install the two tools you need

- **Node.js (LTS version)** — https://nodejs.org → click the big LTS button → run the installer → accept defaults.
- **Git** — already installed on Mac. On Windows: https://git-scm.com → download → install with defaults.

Optional but recommended for editing content:

- **VS Code** (a text editor made for code) — https://code.visualstudio.com

### 2. Open a terminal

- **Mac:** press `Cmd` + `Space`, type `Terminal`, press Enter.
- **Windows:** press the Windows key, type `Terminal`, press Enter.

### 3. Clone and run the app

Copy and paste each line below into the terminal, pressing Enter after each.

```bash
git clone <THIS_REPO_URL> derm_ref
cd derm_ref
npm install
npm run dev
```

`npm install` downloads the website's building blocks — it takes a minute or two and prints a lot of scrolling text. That's normal.

When `npm run dev` finishes starting, you'll see:

```
  ▲ Next.js 14.x.x
  - Local:        http://localhost:3000
  ✓ Ready in 2.1s
```

Open **http://localhost:3000** in your browser. You should see the home page.

To stop the server: click in the terminal and press `Ctrl+C`.

### 4. First-run checklist

On a fresh clone you'll see:

- **5 full editorial conditions**: atopic dermatitis, CCCA, SJS/TEN, melanoma, psoriasis. These have complete text content with skin-of-color sections, red-flag banners, differentials, histopathology, and treatment.
- **25 ISIC condition stubs** (dermoscopy archive metadata) with placeholder image tiles. The actual JPEGs are not downloaded by default — the metadata is there so you can see how the schema is populated.
- **Body navigator** (at `/body`) and **image atlas** (at `/atlas`). These are mostly empty until you load an image dataset (see below).

If the home page loads, you're done with setup.

---

## How the app is organized

```
derm_ref/
├── PLAN.md                      ← Product plan: scope, editorial model, roadmap
├── IMAGES.md                    ← Image licensing rules (read before adding images)
├── README.md                    ← This file
│
├── app/                         ← Pages (each file is a URL)
│   ├── page.tsx                 ← Home (http://localhost:3000/)
│   ├── conditions/page.tsx      ← List of all conditions
│   ├── conditions/[slug]/       ← Individual condition pages (/conditions/psoriasis)
│   ├── body/page.tsx            ← Body-site navigator (/body)
│   ├── atlas/page.tsx           ← Image atlas (/atlas)
│   └── about/page.tsx           ← About page
│
├── lib/
│   ├── content.ts               ← ⭐ ALL EDITORIAL CONTENT LIVES HERE
│   ├── data.ts                  ← Loads seed JSON, no DB needed yet
│   ├── bodySites.ts             ← Body-site taxonomy
│   └── types.ts                 ← TypeScript type definitions
│
├── components/                  ← Reusable UI pieces (nav, search, gallery)
├── schema/001_schema.sql        ← Postgres schema (future — not used yet)
├── scripts/                     ← Python ingest scripts for image datasets
└── seeds/                       ← JSON seed data (read by lib/data.ts)
```

**You almost certainly only need to edit `lib/content.ts`** to add or update condition content.

---

## Adding your own condition

1. Start the dev server: `npm run dev`.
2. Open `lib/content.ts` in VS Code.
3. Find the closing `};` at the end of `editorialContent`.
4. Copy an existing block (e.g., `"atopic-dermatitis": { ... }`) and paste it above the `};`.
5. Rename the key (e.g., to `"seborrheic-dermatitis"`) and edit the fields.
6. Save. The browser auto-refreshes within ~1 second — navigate to `/conditions/seborrheic-dermatitis`.

Every field is explained in the existing entries. Minimum required:

- `name`, `one_liner`, `summary`
- `reviewer`, `last_reviewed`
- At least one `section` (with `section_type`, `title`, `body_md`)

Content formatting in `body_md` supports: `**bold**`, blank lines for paragraphs, `- item` for bullets. Nothing else (intentionally minimal — keeps content portable).

---

## Adding images

**Read `IMAGES.md` first.** It defines four licensing tiers and tells you which sources can be hosted vs. linked vs. never used.

Short version:

- **Wikimedia Commons** (CC-BY / CC-BY-SA) — ✅ download and host locally.
- **ISIC Archive CC-BY subset** — ✅ download via `isic-cli`.
- **PubMed Central Open Access CC-BY** — ✅ check each article.
- **Your own clinical photos** — ✅ only with written consent (IRB-approved template).
- **DermNet NZ, VisualDx, random web images** — ❌ don't host.

For the MVP, the simplest way to add images is to save them to `public/images/<condition-slug>/` and reference them in the condition's `editorial_images` array (coming soon — currently handled via the seed JSON).

### Optional: load the ISIC metadata subset

The `seeds/isic_images.json` file is already committed — it holds metadata for 12,333 dermoscopy images from Imperial College London (all CC-BY). The actual JPEGs are not downloaded to keep the repo small. ISIC condition pages show placeholder tiles until JPEGs are fetched.

To fetch actual JPEGs (takes ~1 GB of disk and ~30 minutes):

```bash
pip install isic-cli
# Then a separate script (to be written) reads seeds/isic_images.json and
# downloads each image.
```

For now, this step is optional — the app runs fine with placeholders.

### Optional: load the dermnetold dev-only dataset

If you have a local copy of the Kaggle "Dermnet Skin Disease" dataset (copyrighted — for personal development use only, never ship):

```bash
cp .env.example .env.local
# Edit .env.local to point DEV_IMAGES_PATH at your local dermnetold folder
python3 scripts/ingest_dermnetold.py --root /path/to/dermnetold --out-dir seeds/
npm run dev
```

With `DEV_IMAGES_ENABLED=true` in `.env.local`, 19,559 real clinical images become browsable locally. They are never deployed to production (the dev-image API route returns 404 when `NODE_ENV !== 'development'`).

---

## Deploying to the internet

The simplest way is **Vercel** (free for hobby projects).

1. Create a GitHub account if you don't have one — https://github.com
2. Create a new empty repository on GitHub (private is fine).
3. In the terminal, from the `derm_ref` folder:
   ```bash
   git remote add origin https://github.com/<your-username>/<your-repo>.git
   git push -u origin main
   ```
4. Go to **https://vercel.com** → Sign in with GitHub → "Add New Project" → select your repo → click Deploy.
5. Wait ~2 minutes. Vercel gives you a URL like `derm-ref-xxx.vercel.app`.

Every time you `git push`, Vercel redeploys automatically.

**Important before deploying:**

- The site carries a "Development preview · not medical advice" banner. Do not remove it without board-certified review of all content.
- The dev-image API route returns 404 in production builds — so the copyrighted dermnetold dataset is never shipped. Good.
- Review every image's licensing (`images.license_type`, `images.attribution_text` in the seed) before going public.

---

## Daily workflow (for adding content)

```bash
cd derm_ref
git pull              # get latest changes from collaborators
npm run dev           # start the app (leave this terminal tab open)

# ... edit lib/content.ts in VS Code, see changes live in browser ...

# When done with changes:
git add lib/content.ts
git commit -m "Add seborrheic dermatitis condition"
git push              # share with collaborators / deploy via Vercel
```

If `git commit` complains about "Please tell me who you are", run once:

```bash
git config --global user.name "Your Name"
git config --global user.email "your@email.com"
```

---

## Troubleshooting

**`npm: command not found`** — Node.js didn't install correctly. Re-download and install from https://nodejs.org.

**`EADDRINUSE: address already in use :::3000`** — something is already using port 3000. Either stop it (usually another `npm run dev` in another terminal) or run on a different port:
```bash
npm run dev -- -p 3001
```

**Browser shows "This site can't be reached"** — the dev server isn't running. Go back to your terminal and make sure `npm run dev` is still running (it should show `✓ Ready`).

**I edited content but don't see changes** — the dev server auto-refreshes on save, but only if it's running. Check the terminal. Some edits require a hard refresh in the browser (`Cmd+Shift+R` on Mac, `Ctrl+Shift+R` on Windows).

**Type errors on save** — VS Code may show red squiggles. Run `npm run typecheck` in the terminal to see the full error. Most often it's a missing comma or quote in `lib/content.ts`.

**Everything's broken and I want to start over** — these commands reset to the last committed state:
```bash
git status                   # see what changed
git restore lib/content.ts   # discard changes to one file
git restore .                # discard ALL uncommitted changes (careful!)
```

---

## Minimum product demo checklist

To show a presentable MVP to a collaborator or potential editorial board member:

- [ ] App runs locally (`npm run dev`) or deployed to Vercel
- [ ] Home page shows search, stats, and featured editorial conditions
- [ ] At least **5 conditions have editorial content** (already true: atopic dermatitis, CCCA, SJS/TEN, melanoma, psoriasis)
- [ ] At least one condition demonstrates skin-of-color content prominently (CCCA is the showcase)
- [ ] Red-flag banner visible on SJS/TEN
- [ ] Body navigator renders (even if image counts are 0 without local dataset)
- [ ] Disclaimer banner visible on every page
- [ ] PLAN.md and IMAGES.md exist and are readable

Showcase this to:

1. **Potential editorial board members** — the 5 editorial conditions demonstrate product voice. CCCA is the most compelling SoC exemplar.
2. **Program directors** — mention it's resident-focused with SoC as a first-class design axis.
3. **Co-residents or co-editors** — invite them to edit `lib/content.ts` and open a PR.

---

## Getting help

- **Plan and roadmap:** `PLAN.md`
- **Image licensing:** `IMAGES.md`
- **Schema (future DB):** `schema/001_schema.sql`
- **Issue with the code:** open an issue on GitHub, or ask Claude Code

---

## License

- **Code:** MIT (see `LICENSE`).
- **Editorial content:** demo, not yet authoritative. All content must be re-reviewed by a board-certified dermatologist before being presented as clinical reference.
- **Images:** each image carries its own license in the database (see `schema/001_schema.sql`). The MIT code license does **not** relicense images.
