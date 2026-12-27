# Busójárás: Echoes of Mohács *(Télűző)*

[![Play Live](https://img.shields.io/badge/Play%20Live-GitHub%20Pages-e86f2c?style=for-the-badge&logo=githubpages&logoColor=white)](https://kmartin329.github.io/busojaras-echoes-of-mohacs/)
[![License: MIT](https://img.shields.io/badge/License-MIT-ffd166?style=for-the-badge)](./LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178c6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tests: 21 Passing](https://img.shields.io/badge/Vitest-21%20Passing-4c9452?style=for-the-badge&logo=vitest&logoColor=white)](./src/__tests__/core.test.ts)

> **An original acoustic-rhythm action-tactics browser game inspired by Hungary's UNESCO-listed Mohács Busójárás winter-banishing carnival.**
>
> Banish Winter with carved willow masks, spinning wooden clappers (*kereplő*), cascading iron cowbell chains (*kolomp*), burning *Kóló* circle dances, and the rhythmic roar of the Danube bonfire (*máglya*).

**Live Playable Game:** [https://kmartin329.github.io/busojaras-echoes-of-mohacs/](https://kmartin329.github.io/busojaras-echoes-of-mohacs/)

---

## Table of Contents

1. [Project Overview & Objectives](#project-overview--objectives)
2. [Festival Theme & Cultural Concept](#festival-theme--cultural-concept)
3. [Screenshots](#screenshots)
4. [Unique Gameplay Mechanics & Features](#unique-gameplay-mechanics--features)
5. [Controls & Folk Instruments](#controls--folk-instruments)
6. [Technology Stack & Tools](#technology-stack--tools)
7. [System Architecture & Project Structure](#system-architecture--project-structure)
8. [Installation, Setup & Execution](#installation-setup--execution)
9. [Credits, Cultural References & External Resources](#credits-cultural-references--external-resources)
10. [License](#license)

---

## Project Overview & Objectives

**Busójárás: Echoes of Mohács** was built for the **Unstop Igniters Club Round 2 — Festival-Based Game Development Challenge** (SRM University-AP).

Rather than reskinning an existing arcade template, every core mechanic translates authentic Hungarian carnival rituals directly into distinctive gameplay:

- **Acoustic Warfare, Not Weapons:** Winter spirits are shattered using directional *kereplő* sound fans, 360° *kolomp* cowbell pulses, and *tülök* war horns synced to a living Hungarian folk beat.
- **Community Resonance & Kóló Circle Frenzy:** Busójárás is a community roar — ringing your cowbell near dancing Busó allies or lit braziers cascades **Golden Bell Chains** across Mohács Square, igniting a burning **Kóló Circle Dance** that slices enemies crossing the troupe ring.
- **Painterly Winter-to-Spring World Transformation:** Every banished spirit physically melts snow outward along an organic thaw edge, lifting February river mist and bathing the square in slanting spring sunbeams and blooming crocuses.
- **Interactive Cultural Education:** Features an instant **English / Hungarian (`EN / HU`)** toggle and an **8-entry Cultural Codex** where players can click **♫ Hear Sound** to live-audition every procedurally synthesized folk instrument.

---

## Festival Theme & Cultural Concept

**Mohácsi Busójárás** is Hungary's six-day winter-banishing, spring-welcoming folk carnival held every February along the Danube in **Mohács** (first documented in **1783**, inscribed on the **UNESCO Representative List of the Intangible Cultural Heritage of Humanity** in **2009**).

Celebrated by the local Šokci community from Carnival Sunday through Shrove Tuesday (*Húshagyókedd*), masked *Busós* in inside-out sheepskin coats (*bunda*), red-belted iron cowbells (*kolomp*), and hand-carved horned willow masks row across the icy Danube in wooden boats (*ladik*), feast on apricot-jam **Farsangi Fánk**, dance the **Kóló** around a towering bonfire (*máglya*) in Széchenyi Square, and burn **The Coffin of Winter (*A Tél Koporsója*)** to herald spring.

---

## Screenshots

### Title Screen — Mohács Diorama, Festival Garlands & Difficulty Modes
![Busójárás Title Screen](./docs/screenshots/title-screen.png)

### Active Combat — Radial Fire Shadows, Organic Thaw, Beat Converger & Golden Bell Chains
![Gameplay Bell Chain Combat](./docs/screenshots/gameplay-bell-chain.png)

### Interactive Cultural Codex — UNESCO Folklore & Live Web Audio Instrument Soundcheck
![Cultural Codex Modal](./docs/screenshots/cultural-codex.png)

---

## Unique Gameplay Mechanics & Features

### 1. Táltos-Dob Rhythm Resonance & Bilateral Beat Converger
A procedural Hungarian folk score (*táltos-dob*, *gardon*, hammered *cimbalom* off-beat `esztam`, and ornamented *furulya*) beats continuously (`104 → 122+ BPM`), visualized by both a bonfire pulse ring and a sleek **Bilateral Diegetic Beat Converger** above the instrument dock. You can act freely anytime, **or strike as the amber sparks meet at the folk diamond** for **RESONANCE** (`+55%` damage, wider waves, combo escalation, and bonfire warmth).

### 2. Golden Bell Chains & Kóló Circle Frenzy
Ring your **Kolomp** (`RMB / K`) within reach of dancing **Busó Allies** or **Lit Stone Braziers** to cascade rising pentatonic bell shockwaves (`×2 → ×3 → ×4 → ×5`) across the plaza. Reaching `10+ Combo` or a `3+ Bell Chain` ignites **Kóló Circle Frenzy** — allies spin rapidly around the Máglya connected by braided crimson-gold energy ribbons that slice and reveal encroaching Winter Spirits!

### 3. Five Escalating Festival Acts + 2-Phase Boss Climax + Endless Farsang
| Act | Title | Hungarian Name | Signature Threat & Ritual Twist |
| --- | --- | --- | --- |
| **Act I** | Crossing the Danube | *Átkelés a Dunán* | Introduces Frost Wraiths (*Fagyárny*), Frost Snuffers (*Lángoltó*), Resonance, and Bell Chains. |
| **Act II** | Fog of the Great Plain | *Alföldi Köd* | Dense Danube river mist rolls in as cloaked **Fog Stalkers (*Ködjáró*)** creep toward the fire until revealed by Kolomp. |
| **Act III** | The Frozen Rampart | *Jégfal a Főtéren* | **Glacier Wardens (*Jégpajzsos*)** carry directional ice shields and drop collectible **Farsangi Fánk** & **Willow Logs**. |
| **Act IV** | Howl of February | *Februári Szélvész* | **Blizzard Howlers (*Hóvihar-űző*)** telegraph cyan gust lanes aimed at extinguishing perimeter Stone Braziers. |
| **Act V** | **The Coffin of Winter** *(2-Phase Boss)* | ***A Tél Koporsója*** | **Phase I:** Expose & shatter 3 orbiting Frost Seals. **Phase II:** Dodge telegraphed **Sweeping Ice Lances** with `Bunda Leap`, then launch the burning Coffin into the Máglya to trigger the **Grand Spring Bloom** with golden sunbeams! |
| **Endless** | Endless Farsang | *Örök Farsang* | Infinite scaling carnival waves with periodic bosses & persistent local High Score tracking. |

### 4. Visually Evolving Busó Masks & Carved Folk Blessings
Choose 1 of 3 willow-wood blessings between acts (click or press **`1 / 2 / 3`**). Collected charms appear on your HUD **and visibly transform your Busó sprite on canvas** (gilded ram horns for *Horned Willow Mask*, ember cloak trim for *Ember-Woven Bunda*, gleaming golden waist bells for *Ferryman's Iron Bell*, slung horn for *Danube War Horn*).

### 5. Adaptive 100% Procedural Web Audio Score & Interactive Codex Soundcheck
Zero external MP3s — synthesized live via the **Web Audio API**:
- Adaptive multi-layer Hungarian *táltos-dob*, *gardon*, *cimbalom* `esztam` chords (`Dm–C–Bb–A7`), ornamented *furulya*, ambient crackling hearth fire, Boss war-percussion, and D-Major Spring Bloom modulation.
- Click **♫ Hear Sound** directly inside the Cultural Codex to audition *Kereplő*, *Kolomp* chains, *Tülök*, and *Máglya* flames!

### 6. Downloadable Carnival Keepsake (PNG), Difficulty Modes, Accessibility & Touch Controls
- **3 Difficulty Modes:** `Story` (gentler drain & wider beat window), `Folk` (balanced default), and `Legend` (fierce winter siege & `+35%` score).
- **Download Keepsake Card (PNG):** Generates an ornate `1200 × 675` Mohács Carnival Certificate offscreen canvas with your Rank, Score, Rhythm Accuracy %, Peak Bell Chain, and collected Blessings.
- **Auto-Detected Touch Controls:** Displays a translucent virtual joystick + 4 folk action buttons on tablets/phones while staying completely invisible on desktop.
- **Accessibility:** Instant `EN / HU` toggle, native HTML `<dialog>` modals, `prefers-reduced-motion` auto-detection, Reduced Screen Shake toggle, Beat Guide toggle, and independent Music / SFX volume sliders.

---

## Controls & Folk Instruments

| Action / Instrument | Mouse + Keyboard | Keyboard-Only | Tactical Role |
| --- | --- | --- | --- |
| **Move** | `W A S D` / `Arrow Keys` | `W A S D` / `Arrow Keys` | Navigate Mohács Square & collect *Farsangi Fánk* / *Willow Logs* |
| **Aim** | Mouse Cursor | Movement Direction | Aims Kereplő acoustic cone |
| **Kereplő** *(Wooden Clapper)* | `Left Click` | `J` or `1` | Fast directional sound fan; knockback & breaks Glacier Shields |
| **Kolomp** *(Iron Cowbell)* | `Right Click` | `K`, `E`, or `2` | 360° pulse; reveals Fog Stalkers, lights Braziers, sparks **Bell Chains** |
| **Tülök** *(Busó War Horn)* | `Space` | `Space`, `L`, `Q`, or `3` | Massive shockwave at 100% Spirit; ignites healing **Solar Flare** near Máglya |
| **Bunda Leap** *(Fur Dash)* | `Shift` | `Shift` | Brief invulnerable dash through frost gusts & Boss Ice Lances |
| **Draft Blessing** | Click card | `1`, `2`, or `3` | Select between-act Busó mask/instrument blessing |
| **Pause / Settings** | `Esc` or `P` | `Esc` or `P` | Opens Pause, Volume, Difficulty, Accessibility & Language dialog |

---

## Technology Stack & Tools

- **Language:** TypeScript `5.8` (strict mode, **zero runtime dependencies**)
- **Rendering:** HTML5 Canvas 2D with HiDPI Retina scaling (`<= 2x DPR`), pre-rendered winter/spring plaza textures, organic thaw clip mask, projected radial firelight shadows, water reflections, winter fog banks, and spring god-rays
- **Audio:** Native **Web Audio API** adaptive Hungarian folk synthesizer (`FolkAudioEngine`)
- **UI & Styling:** Semantic HTML5, native `<dialog>` top-layer modals, CSS3 custom properties & `@starting-style` transitions
- **Build & Tooling:** Vite `6.x` (production bundle `~54 KB` gzipped)
- **Testing:** Vitest `3.x` automated unit test suite (**21 tests passing**)
- **CI/CD & Hosting:** GitHub Actions + GitHub Pages automated test, build, and deploy pipeline

---

## System Architecture & Project Structure

For the full architectural specification and module diagram, see [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md).

```text
busojaras-echoes-of-mohacs/
├── .github/workflows/
│   └── deploy.yml              # CI: 21 unit tests, Vite build, and GitHub Pages deploy
├── docs/
│   ├── ARCHITECTURE.md         # Detailed technical architecture & data-flow diagram
│   └── screenshots/            # Real widescreen gameplay, title & codex screenshots
├── public/
│   └── favicon.svg             # Custom SVG carved horned Busó mask crest
├── src/
│   ├── __tests__/
│   │   └── core.test.ts        # 21 Vitest unit tests (rhythm, chains, Kóló, Boss Phase 2, i18n)
│   ├── audio/
│   │   └── folkAudio.ts        # Procedural Web Audio folk score, cimbalom, hearth & Codex soundcheck
│   ├── data/
│   │   ├── acts.ts             # 5 Campaign Acts + Endless Farsang generator
│   │   └── blessings.ts        # 8 folk mask/instrument blessings & stack rules
│   ├── engine/
│   │   ├── input.ts            # Unified Mouse, Keyboard & Virtual Touch input manager
│   │   ├── math.ts             # Vector math, cone intersection, PRNG (1783), 2D noise
│   │   └── rhythm.ts           # Táltos-Dob beat clock & Resonance timing evaluator
│   ├── game/
│   │   ├── acoustic.ts         # Kereplő, Kolomp chains, Kóló link slicing & Ice Beam geometry
│   │   ├── enemyAI.ts          # Telegraphed Howlers, 2-Phase Boss AI & Fánk pickup drops
│   │   ├── gameEngine.ts       # Clean simulation orchestrator, Difficulty & Victory Bloom
│   │   ├── particles.ts        # Particle, snow, petal, footprint, blossom & text system
│   │   └── types.ts            # Strongly-typed game entities, difficulty configs & snapshots
│   ├── i18n/
│   │   └── translations.ts     # Complete English & Hungarian localization + 8-entry Codex
│   ├── rendering/
│   │   ├── atmosphere.ts       # Radial shadows, Danube reflections, garlands, fog, god-rays & Beat Converger
│   │   ├── folkArt.ts          # Evolving Busó sprites, Máglya, Fánk, Boss & Kóló ribbons
│   │   ├── keepsakeCard.ts     # Offscreen 1200×675 PNG Carnival Keepsake Certificate generator
│   │   ├── renderer.ts         # Layered 2.5D compositor & organic Spring Thaw reveal
│   │   └── textures.ts         # Offscreen Mohács Winter & Spring cottages, willows & Danube pier
│   ├── styles/
│   │   └── main.css            # Folk-woodcut UI system, touch controls & native <dialog> styles
│   ├── ui/
│   │   ├── touchControls.ts    # Auto-detected tablet/phone virtual joystick & action buttons
│   │   └── uiController.ts     # HUD sync, Blessing charms, Codex audition & Keepsake export
│   └── main.ts                 # HiDPI Retina bootstrap & animation loop
├── index.html
├── LICENSE                     # MIT License
├── package.json
├── tsconfig.json
└── vite.config.ts
```

---

## Installation, Setup & Execution

### Prerequisites
- **Node.js** `v18+` (tested on `v22` and `v26`)
- **npm** `v9+`

### Run Locally

```bash
# 1. Clone the repository
git clone https://github.com/KMartin329/busojaras-echoes-of-mohacs.git
cd busojaras-echoes-of-mohacs

# 2. Install dependencies
npm install

# 3. Start the local development server
npm run dev
```

Open `http://localhost:5173` in any modern browser.

### Run Automated Tests & Production Build

```bash
# Run all 21 Vitest unit tests
npm test

# Type-check and build production bundle into dist/
npm run build

# Preview production build locally
npm run preview
```

---

## Credits, Cultural References & External Resources

- **Design, Engineering, Procedural Folk Art & Web Audio Synthesis:** Martin Kiss
- **Cultural Reference:** *Busó festivities at Mohács: masked end-of-winter carnival custom* — [UNESCO Intangible Cultural Heritage (2009)](https://ich.unesco.org/en/RL/buso-festivities-at-mohacs-masked-end-of-winter-carnival-custom-00252)
- **Typography:** [Cinzel](https://fonts.google.com/specimen/Cinzel) and [Plus Jakarta Sans](https://fonts.google.com/specimen/Plus+Jakarta+Sans) via Google Fonts (with graceful local serif/sans-serif fallbacks)
- **Visual & Audio Assets:** 100% original procedural Canvas 2D art, bespoke SVG crest (`public/favicon.svg`), offscreen PNG keepsake renderer, and real-time Web Audio API synthesis — zero external sprite sheets or audio files used.
- **Development Assistance:** Built with AI-assisted development tools in full compliance with the Round 2 challenge guidelines.

---

## License

This project is licensed under the **MIT License** — see the [LICENSE](./LICENSE) file for full details.
