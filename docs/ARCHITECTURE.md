# System Architecture — Busójárás: Echoes of Mohács

This document describes the modular software architecture of **Busójárás: Echoes of Mohács**, built with **TypeScript**, **HTML5 Canvas 2D**, **Procedural Web Audio API**, and **Vite** with zero runtime dependencies.

## High-Level Data Flow

```mermaid
flowchart LR
    Input["InputManager (WASD / Mouse / Keys)"] --> Engine["GameEngine (Fixed-Step Simulation)"]
    Rhythm["RhythmEngine (Táltos-Dob BPM Clock)"] --> Engine
    Rhythm --> Audio["FolkAudioEngine (Procedural Web Audio)"]
    Engine --> Acoustic["Acoustic Resolver (Kereplő / Kolomp / Bell Chains / Tülök)"]
    Engine --> Audio
    Engine --> Renderer["GameRenderer (HiDPI 2.5D Canvas + Thaw Mask)"]
    Engine --> UI["UIController (HUD + Native <dialog> Modals + EN/HU i18n)"]
```

## Module Responsibilities

| Layer | Directory / File | Responsibility |
| --- | --- | --- |
| **Bootstrap** | `src/main.ts` | Initializes HiDPI Retina canvas (`<= 2x DPR`), creates engine/audio/renderer/input instances, and drives the `requestAnimationFrame` simulation loop with clamped `dt`. |
| **Core Engine** | `src/engine/math.ts` | Vector math, angle wrapping, acoustic cone-circle intersection (`isCircleInCone`), deterministic seeded PRNG (`1783`), and 2D value noise. |
| **Rhythm Clock** | `src/engine/rhythm.ts` | Tracks BPM (`104 → 132`), phase-locked drumbeat pulses (`consumeBeatPulse`), and forgiving `Perfect / Good / Off` Resonance timing windows. |
| **Input Layer** | `src/engine/input.ts` | Unified Mouse + Keyboard (`WASD`/Arrows, `LMB`/`J`, `RMB`/`K`, `Space`/`L`, `Shift`, `Esc`) mapping viewport coordinates into `1280 × 780` world space. |
| **Procedural Audio** | `src/audio/folkAudio.ts` | 100% Web Audio API folk synthesizer: frame drum (*táltos dob*), *gardon*, adaptive Dorian/pentatonic *furulya* melody, spinning *kereplő* ratchet bursts, rising-pitch *kolomp* cowbell choir, and brassy *tülök* blasts. |
| **Game Simulation** | `src/game/gameEngine.ts` | Owns entity lifecycles, spawning director, 5-Act campaign + Endless Farsang loop, Winter-to-Spring thaw state, Act V Boss (*A Tél Koporsója*), and score/combo/high-score persistence. |
| **Acoustic Physics** | `src/game/acoustic.ts` | Pure, unit-tested combat resolution: directional Glacier Warden shields, Fog Stalker cloak reveal, orbiting Boss Frost Seals, and recursive non-cyclic Busó Troupe + Brazier Bell Chain propagation (`findChainResonators`). |
| **Content Data** | `src/data/acts.ts`, `src/data/blessings.ts` | Declarative definitions for the 5 Campaign Acts, Endless wave generator, and 8 stack-capped folk Mask/Bunda blessings. |
| **Rendering** | `src/rendering/textures.ts`, `folkArt.ts`, `renderer.ts` | Pre-rendered offscreen Winter & Spring Mohács Square canvases, organic undulating thaw clip mask, Y-sorted procedural Busó & Winter Spirit sprites, golden chain lightning arcs, and dynamic firelight compositing. |
| **UI & i18n** | `src/ui/uiController.ts`, `src/i18n/translations.ts` | Syncs throttled state snapshots (`~15 Hz`) to DOM HUD meters, native HTML `<dialog>` modals (Codex, Controls, Pause/Settings, Blessing Draft), and live English / Hungarian switching. |

## Testing Strategy

Automated unit tests in `src/__tests__/core.test.ts` (Vitest) verify:
- Rhythm beat synchronization and Perfect Resonance window scaling.
- Acoustic cone intersection geometry (`isCircleInCone`).
- Fog Stalker stealth reveal and damage mitigation rules.
- Cycle-free Golden Bell Chain propagation across Busó Allies and Lit Braziers.
- Campaign Act structure, Endless boss cadence, and Blessing stack limits.
