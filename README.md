# Busójárás: Echoes of Mohács *(Télűző)*

[![Play Live](https://img.shields.io/badge/Play%20Live-GitHub%20Pages-e86f2c?style=for-the-badge&logo=githubpages&logoColor=white)](https://kmartin329.github.io/busojaras-echoes-of-mohacs/)
[![License: MIT](https://img.shields.io/badge/License-MIT-ffd166?style=for-the-badge)](./LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178c6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-6.x-646cff?style=for-the-badge&logo=vite&logoColor=white)](https://vite.dev/)

> **An original acoustic-rhythm action-tactics browser game inspired by Hungary's UNESCO-listed Mohács Busójárás winter-banishing carnival.**
>
> Banish Winter with carved willow masks, spinning wooden clappers (*kereplő*), cascading iron cowbell chains (*kolomp*), and the rhythmic roar of the Danube bonfire (*máglya*).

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

**Busójárás: Echoes of Mohács** was designed and built for the **Unstop Igniters Club Round 2 — Festival-Based Game Development Challenge** (SRM University-AP).

Rather than reskinning an existing arcade template, the core objective was to **translate the authentic rituals of a real-world folk festival directly into original gameplay mechanics**:

- **Acoustic Warfare, Not Weapons:** Winter spirits are driven away using rhythmic sound waves (*kereplő*, *kolomp*, *tülök*) and firelight rather than guns or swords.
- **Community Resonance:** Busójárás is celebrated in roaring carnival troupes — ringing your cowbell near friendly Busó allies or lit stone braziers triggers cascading **Golden Bell Chains** across the square.
- **Living Seasonal Transformation:** Every banished spirit physically melts Mohács's frozen cobblestones outward from the central bonfire toward a blooming golden spring finale.
- **Cultural Accessibility:** Built with an **instant English / Hungarian (`EN / HU`) language toggle** and an integrated **7-entry Cultural Codex** explaining every historical tradition and how it shapes the game.

---

## Festival Theme & Cultural Concept

**Mohácsi Busójárás** is a six-day winter-banishing, spring-welcoming folk carnival held every February along the Danube in **Mohács, Hungary** (first recorded in **1783** and inscribed on the **UNESCO Representative List of the Intangible Cultural Heritage of Humanity** in **2009**).

Traditionally celebrated by the local Šokci community from Carnival Sunday through Shrove Tuesday (*Húshagyókedd*), hundreds of *Busós*—dressed in inside-out sheepskin coats (*bunda*), red-belted iron cowbells (*kolomp*), and hand-carved horned willow masks—row across the icy Danube in wooden boats (*ladik*), parade through town rattling wooden clappers (*kereplő*) and blowing war horns (*tülök*), dance around a colossal bonfire (*máglya*) in Széchenyi Square, and burn or cast adrift **The Coffin of Winter (*A Tél Koporsója*)** to herald the return of spring.

---

## Screenshots

### Title Screen — Live Mohács Bonfire & Danube Diorama
![Busójárás Title Screen](./docs/screenshots/title-screen.png)

### Active Combat — Organic Spring Thaw, Lit Braziers & Golden Bell Chains
![Gameplay Bell Chain Combat](./docs/screenshots/gameplay-bell-chain.png)

### Built-In Cultural Codex — UNESCO Mohács Folklore & Game Connections
![Cultural Codex Modal](./docs/screenshots/cultural-codex.png)

---

## Unique Gameplay Mechanics & Features

### 1. Táltos-Dob Rhythm Resonance (Empowering, Never Punishing)
A procedural Hungarian *táltos-dob* (frame drum) and *gardon* pulse beats continuously (`104 → 122+ BPM`), visualized by a subtle contracting amber ring around the central Máglya and the player's feet. You can play freely at any moment, **or time your strikes to the beat** to trigger **RESONANCE**:
- `+55%` acoustic damage & wider shockwaves
- Golden harmonic chimes & combo multiplier escalation
- Direct healing warmth fed into the central bonfire and accelerated Tülök Spirit charge

### 2. Busó Troupe & Brazier Golden Bell Chains
Ring your **Kolomp** (`RMB / K`) within reach of friendly dancing **Busó Allies** or **Lit Stone Braziers**. Each resonator echoes your bell `140 ms` later with a rising pentatonic metallic chime, glowing golden acoustic arcs, and an expanding secondary shockwave — chaining `×2 → ×3 → ×4 → ×5` across Széchenyi Square!

### 3. Five Escalating Festival Acts + Climatic Boss + Endless Farsang
| Act | Title | Hungarian Name | Signature Threat & Ritual Twist |
| --- | --- | --- | --- |
| **Act I** | Crossing the Danube | *Átkelés a Dunán* | Introduces Frost Wraiths (*Fagyárny*), Frost Snuffers (*Lángoltó*), Rhythm Resonance, and Bell Chains. |
| **Act II** | Fog of the Great Plain | *Alföldi Köd* | Cloaked **Fog Stalkers (*Ködjáró*)** creep in mist until exposed by your Kolomp bell. |
| **Act III** | The Frozen Rampart | *Jégfal a Főtéren* | **Glacier Wardens (*Jégpajzsos*)** carry directional ice shields — flank or shatter with Resonant Kereplő & Tülök. |
| **Act IV** | Howl of February | *Februári Szélvész* | **Blizzard Howlers (*Hóvihar-űző*)** launch freezing gusts that extinguish perimeter braziers. |
| **Act V** | **The Coffin of Winter** *(Boss)* | ***A Tél Koporsója*** | The iconic Shrove Tuesday boss arrives from the Danube pier with **3 orbiting Frost Seals**. Expose seals with Kolomp, shatter with Kereplő, blast with Tülök, and trigger the **Grand Spring Bloom** finale! |
| **Endless** | Endless Farsang | *Örök Farsang* | Infinite scaling carnival waves with periodic bosses & persistent local High Score tracking. |

### 4. Between-Act Carved Willow Mask Blessings
Between every act, choose 1 of 3 authentic folk blessings (*Horned Willow Mask*, *Ferryman's Iron Bell*, *Danube War Horn*, *Summon Troupe Busó*, *Ember-Woven Bunda*, *Táltos Heartbeat*, *Sacred Brazier Coals*, *Seasoned Oak Ratchet*) to customize your playstyle.

### 5. 100% Procedural Web Audio Folk Engine
Zero external MP3s or audio files — all music and sound effects are synthesized live via the **Web Audio API**:
- Adaptive Hungarian D-Dorian/pentatonic *furulya* (wooden flute) phrases that evolve with your combo and Spring Thaw
- Authentic triple-click wooden *kereplő* ratchet bursts, dual-partial inharmonic *kolomp* cowbells (pitch-ascending on chains!), brassy *tülök* horns, crystalline frost shatters, and spring victory fanfares

### 6. Accessibility, Localization & Polish
- Instant **English / Hungarian (`EN / HU`)** UI, codex, and act localization
- Native accessible HTML `<dialog>` modals with keyboard navigation (`Esc`, `Tab`, focus restoration)
- **Reduced Screen Shake** toggle, **Beat Ring visibility** toggle, independent **Music & SFX volume sliders**, and `@media (prefers-reduced-motion)` support

---

## Controls & Folk Instruments

| Action / Instrument | Mouse + Keyboard | Keyboard-Only | Tactical Role |
| --- | --- | --- | --- |
| **Move** | `W A S D` / `Arrow Keys` | `W A S D` / `Arrow Keys` | Navigate snowy Mohács Square around the Máglya |
| **Aim** | Mouse Cursor | Movement Direction | Aims Kereplő acoustic cone |
| **Kereplő** *(Wooden Clapper)* | `Left Click` | `J` or `1` | Fast directional sound fan; knockback & breaks Glacier Shields |
| **Kolomp** *(Iron Cowbell)* | `Right Click` | `K`, `E`, or `2` | 360° pulse; reveals Fog Stalkers, lights Braziers, triggers **Bell Chains** |
| **Tülök** *(Busó War Horn)* | `Space` | `Space`, `L`, `Q`, or `3` | Massive blast at 100% Spirit; ignites healing **Bonfire Solar Flare** near Máglya |
| **Bunda Leap** *(Fur Dash)* | `Shift` | `Shift` | Brief invulnerable dash through winter gusts |
| **Pause / Settings** | `Esc` or `P` | `Esc` or `P` | Opens Pause, Volume, Accessibility & Language dialog |

---

## Technology Stack & Tools

- **Language:** TypeScript `5.8` (strict mode, zero runtime dependencies)
- **Rendering:** HTML5 Canvas 2D with HiDPI Retina scaling (`<= 2x DPR`), pre-rendered offscreen winter/spring textures, organic thaw clip masking, and additive firelight compositing
- **Audio:** Native **Web Audio API** procedural folk synthesizer (`FolkAudioEngine`)
- **UI & Styling:** Semantic HTML5, native `<dialog>` top-layer modals, CSS3 custom properties & `@starting-style` transitions
- **Build & Tooling:** Vite `6.x` (production bundle `~42 KB` gzipped)
- **Testing:** Vitest `3.x` automated unit test suite
- **CI/CD & Hosting:** GitHub Actions + GitHub Pages automated test, build, and deploy pipeline

---

## System Architecture & Project Structure

For a detailed module-by-module breakdown, see [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md).

```mermaid
flowchart LR
    Input["InputManager"] --> Engine["GameEngine"]
    Rhythm["RhythmEngine (BPM Clock)"] --> Engine
    Rhythm --> Audio["FolkAudioEngine (Web Audio)"]
    Engine --> Acoustic["Acoustic Combat & Bell Chains"]
    Engine --> Audio
    Engine --> Renderer["GameRenderer (2.5D Canvas)"]
    Engine --> UI["UIController (HUD + Dialogs + i18n)"]
```

```text
busojaras-echoes-of-mohacs/
├── .github/workflows/
│   └── deploy.yml              # CI: unit tests, Vite build, and GitHub Pages deploy
├── docs/
│   ├── ARCHITECTURE.md         # Detailed technical architecture documentation
│   └── screenshots/            # Real gameplay & UI screenshots
├── public/
│   └── favicon.svg             # Custom SVG carved Busó horned mask emblem
├── src/
│   ├── __tests__/
│   │   └── core.test.ts        # Vitest unit tests (rhythm, cones, bell chains, acts, blessings)
│   ├── audio/
│   │   └── folkAudio.ts        # 100% procedural Web Audio Hungarian folk synthesizer
│   ├── data/
│   │   ├── acts.ts             # 5 Campaign Acts + Endless Farsang wave generator
│   │   └── blessings.ts        # 8 carved folk mask/instrument blessings & stack rules
│   ├── engine/
│   │   ├── input.ts            # Unified Mouse + Keyboard input manager
│   │   ├── math.ts             # Vector math, cone intersection, PRNG, 2D noise
│   │   └── rhythm.ts           # Táltos-Dob beat clock & Resonance timing evaluator
│   ├── game/
│   │   ├── acoustic.ts         # Kereplő, Kolomp reveal, Boss seals & Bell Chain resolver
│   │   ├── gameEngine.ts       # Core simulation, entity AI, thaw system & victory bloom
│   │   └── types.ts            # Strongly-typed game entities & state snapshots
│   ├── i18n/
│   │   └── translations.ts     # Full English & Hungarian localization + Cultural Codex
│   ├── rendering/
│   │   ├── folkArt.ts          # Procedural Busó sprites, Máglya flames, spirits & Boss art
│   │   ├── renderer.ts         # Layered 2.5D renderer, organic thaw mask & firelight grading
│   │   └── textures.ts         # Offscreen Winter & Spring Mohács Square + Danube textures
│   ├── styles/
│   │   └── main.css            # Folk-woodcut UI design system & accessible <dialog> styles
│   ├── ui/
│   │   └── uiController.ts     # HUD synchronization, modals & EN/HU switching
│   └── main.ts                 # HiDPI canvas bootstrap & animation loop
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

Open the displayed local URL (default `http://localhost:5173`) in any modern browser.

### Run Automated Tests & Production Build

```bash
# Run Vitest unit tests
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
- **Typography:** [Cinzel](https://fonts.google.com/specimen/Cinzel) and [Plus Jakarta Sans](https://fonts.google.com/specimen/Plus+Jakarta+Sans) via Google Fonts (with graceful local serif/sans-serif system fallbacks)
- **Visual & Audio Assets:** 100% original procedural Canvas 2D vector art, bespoke inline SVG crest (`public/favicon.svg`), and real-time Web Audio API synthesis — no external sprite sheets or copyrighted audio tracks used.
- **Development Assistance:** Built with AI-assisted development tools in accordance with the official Round 2 challenge guidelines.

---

## License

This project is licensed under the **MIT License** — see the [LICENSE](./LICENSE) file for full details.
