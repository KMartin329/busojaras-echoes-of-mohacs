# System Architecture — Busójárás: Echoes of Mohács

This document describes the modular software architecture of **Busójárás: Echoes of Mohács**, engineered with **TypeScript**, **HTML5 Canvas 2D**, **Procedural Web Audio API**, and **Vite** with zero runtime dependencies.

## High-Level Data Flow

```mermaid
flowchart TB
    Input["InputManager + TouchControls\n(WASD / Mouse / Keys / Touch)"] --> Engine["GameEngine\n(Simulation Orchestrator)"]
    Rhythm["RhythmEngine\n(Táltos-Dob BPM Clock)"] --> Engine
    Rhythm --> Audio["FolkAudioEngine\n(Cimbalom + Furulya + Hearth Crackle)"]
    Engine --> AI["enemyAI.ts\n(Telegraphed Howlers & 2-Phase Boss)"]
    Engine --> Acoustic["acoustic.ts\n(Kereplő / Bell Chains / Kóló Links / Beams)"]
    Engine --> FX["ParticleSystem\n(Embers, Snow, Petals, Blossoms, Text)"]
    Engine --> Audio
    Engine --> Renderer["GameRenderer + atmosphere.ts\n(Radial Shadows, Reflections, Fog, Garlands, God-Rays, Beat Converger)"]
    Engine --> UI["UIController + keepsakeCard.ts\n(HUD, Native <dialog> Modals, Codex Soundcheck, PNG Export)"]
    UI --> Audio
```

## Module Responsibilities

| Layer | File | Responsibility |
| --- | --- | --- |
| **Bootstrap** | `src/main.ts` | Initializes HiDPI Retina canvas (`<= 2x DPR`), wires `GameEngine`, `GameRenderer`, `InputManager`, `TouchControls`, and `UIController`, and runs the clamped-`dt` `requestAnimationFrame` loop. |
| **Core Engine** | `src/engine/math.ts` | Vector math, angle wrapping, directional acoustic cone intersection (`isCircleInCone`), seeded PRNG (`1783`), and 2D value noise. |
| **Rhythm Clock** | `src/engine/rhythm.ts` | BPM-locked beat generator (`104 → 132 BPM`) and forgiving `Perfect / Good / Off` Resonance timing evaluator scaled by Blessings and Difficulty. |
| **Input & Touch** | `src/engine/input.ts`, `src/ui/touchControls.ts` | Unified Mouse + Keyboard + auto-detected mobile/tablet virtual joystick & 4 folk action buttons mapped into `1280 × 780` world space. |
| **Procedural Audio** | `src/audio/folkAudio.ts` | 100% Web Audio API adaptive Hungarian folk score: frame drum (*táltos dob*), *gardon*, hammered *cimbalom* off-beat `esztam` chords (`Dm–C–Bb–A7`), ornamented *furulya* melody, Kóló sparkle, Boss war-rhythm, D-Major Spring victory modulation, ambient bonfire crackle, and interactive Cultural Codex soundcheck previews. |
| **Simulation** | `src/game/gameEngine.ts`, `enemyAI.ts`, `particles.ts` | Cleanly decomposed simulation: 5-Act Campaign + Endless Farsang, 3 Difficulty modes (`Story`, `Folk`, `Legend`), **Kóló Circle Frenzy**, collectible **Farsangi Fánk** & **Willow Logs**, 2-Phase **A Tél Koporsója** Boss with Sweeping Ice Lances & ceremonial banish into the flames, and particle/blossom lifecycle management. |
| **Acoustic Physics** | `src/game/acoustic.ts` | Pure, unit-tested combat math: Kereplő cones, Glacier Warden shields, Fog Stalker stealth reveals, non-cyclic Bell Chain propagation, Kóló ribbon slicing (`resolveKoloLinkSlice`), and Boss Ice Lance beam geometry (`isPointInBeamLane`). |
| **Content Data** | `src/data/acts.ts`, `src/data/blessings.ts` | Declarative configs for the 5 Campaign Acts, Endless wave generator, and 8 stack-capped folk Mask/Bunda blessings. |
| **Rendering & Atmosphere** | `src/rendering/textures.ts`, `atmosphere.ts`, `folkArt.ts`, `renderer.ts` | Pre-rendered offscreen Mohács Winter & Spring canvases (Šokci cottages, weeping Danube willows, timber archway), organic undulating thaw clip mask, **projected radial firelight shadows**, Danube water reflections, swaying Farsang garlands, drifting Act II winter fog, Spring god-rays, visually evolving Busó masks, and the bilateral **Diegetic Beat Converger**. |
| **UI, Keepsake & i18n** | `src/ui/uiController.ts`, `src/rendering/keepsakeCard.ts`, `src/i18n/translations.ts` | Throttled DOM HUD updates, active Blessing badges, native accessible HTML `<dialog>` modals (with `1/2/3` draft hotkeys & Codex `♫ Hear Sound` buttons), offscreen-rendered **1200×675 PNG Carnival Keepsake Certificate** exporter, and 100% EN / HU localization. |

## Testing Strategy

The automated **Vitest** suite (`src/__tests__/core.test.ts` — **21 unit tests**) verifies:
- Rhythm beat intervals, Táltos Heartbeat expansion, and Story/Folk/Legend difficulty scaling.
- Acoustic cone intersection, Fog Stalker stealth mitigation/reveal, and Glacier Warden directional shield shattering.
- Non-cyclic Golden Bell Chains, Kóló Circle Frenzy ribbon slicing, and Boss Phase 2 Ice Lance lane collision.
- Boss Frost Seal exposure/damage, automatic Phase 1 → Phase 2 transition, and ceremonial banish flight into the Máglya.
- Blizzard Howler attack windup telegraphing, ParticleSystem caps/blossoms, Farsangi Fánk / Willow Log drops, Blessing stacking, and 100% EN/HU translation parity.
