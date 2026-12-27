import { BLESSINGS_CATALOG } from '../data/blessings';
import { GameEngine } from '../game/gameEngine';
import { BlessingId, GamePhase, GameStateSnapshot } from '../game/types';
import { Locale, TRANSLATIONS } from '../i18n/translations';

export class UIController {
  private game: GameEngine;
  private lastPhase: GamePhase | null = null;
  private lastDraftKey = '';
  private lastLocale: Locale = 'en';

  // Containers
  private hudLayer = this.el<HTMLDivElement>('hud-layer');
  private titleOverlay = this.el<HTMLElement>('title-overlay');
  private actIntroOverlay = this.el<HTMLDivElement>('act-intro-overlay');
  private endOverlay = this.el<HTMLElement>('end-overlay');
  private endCard = this.el<HTMLDivElement>('end-card');

  // Native <dialog> modals
  private draftDialog = this.el<HTMLDialogElement>('draft-dialog');
  private codexDialog = this.el<HTMLDialogElement>('codex-dialog');
  private controlsDialog = this.el<HTMLDialogElement>('controls-dialog');
  private pauseDialog = this.el<HTMLDialogElement>('pause-dialog');

  constructor(game: GameEngine) {
    this.game = game;
    this.installLightDismissFallback();
    this.bindUIEvents();
    this.applyLocaleStrings();
    this.sync(game.getSnapshot());
  }

  private el<T extends HTMLElement>(id: string): T {
    const node = document.getElementById(id);
    if (!node) throw new Error(`Missing DOM element #${id}`);
    return node as T;
  }

  /**
   * Progressive fallback for browsers (e.g., Safari) lacking native `dialog[closedby="any"]`.
   */
  private installLightDismissFallback(): void {
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      const outside = (e: PointerEvent, dialog: HTMLDialogElement): boolean => {
        const r = dialog.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      for (const dialog of document.querySelectorAll<HTMLDialogElement>('dialog[closedby="any"]')) {
        let pressedOutside = false;
        dialog.addEventListener('pointerdown', (e) => {
          pressedOutside = outside(e, dialog);
        });
        dialog.addEventListener('pointerup', (e) => {
          if (pressedOutside && outside(e, dialog)) dialog.close();
        });
      }
    }
  }

  private bindUIEvents(): void {
    // Title screen CTA buttons
    this.el('btn-play-campaign').addEventListener('click', () => {
      this.game.audio.unlock();
      this.game.startNewRun('campaign');
    });
    this.el('btn-play-endless').addEventListener('click', () => {
      this.game.audio.unlock();
      this.game.startNewRun('endless');
    });
    this.el('btn-open-codex').addEventListener('click', () => {
      this.openCodex();
    });
    this.el('btn-open-controls').addEventListener('click', () => {
      this.openControls();
    });

    // Language switchers
    const toggleLocale = (): void => {
      const next: Locale = this.game.locale === 'en' ? 'hu' : 'en';
      this.game.setLocale(next);
      this.applyLocaleStrings();
      this.sync(this.game.getSnapshot());
    };
    this.el('title-lang-btn').addEventListener('click', toggleLocale);
    this.el('hud-lang-btn').addEventListener('click', toggleLocale);
    this.el('pause-lang-btn').addEventListener('click', toggleLocale);

    // Mute toggles
    const toggleMute = (): void => {
      this.game.audio.unlock();
      this.game.audio.setMuted(!this.game.audio.isMuted());
      this.updateAudioLabels();
    };
    this.el('title-mute-btn').addEventListener('click', toggleMute);
    this.el('hud-mute-btn').addEventListener('click', toggleMute);

    // HUD buttons
    this.el('hud-codex-btn').addEventListener('click', () => {
      if (this.game.phase === 'playing') {
        this.game.togglePause();
      }
      this.openCodex();
    });
    this.el('hud-pause-btn').addEventListener('click', () => {
      this.game.togglePause();
    });
    this.el('tutorial-skip-btn').addEventListener('click', () => {
      this.game.dismissTutorial();
    });

    // End screen actions
    this.el('btn-end-replay').addEventListener('click', () => {
      this.game.audio.unlock();
      this.game.startNewRun('campaign');
    });
    this.el('btn-end-endless').addEventListener('click', () => {
      this.game.audio.unlock();
      this.game.startNewRun('endless');
    });
    this.el('btn-end-menu').addEventListener('click', () => {
      this.game.returnToTitle();
    });

    // Settings inside Pause dialog
    const musicSlider = this.el<HTMLInputElement>('set-music-vol');
    const sfxSlider = this.el<HTMLInputElement>('set-sfx-vol');
    const shakeToggle = this.el<HTMLInputElement>('set-reduced-shake');
    const beatToggle = this.el<HTMLInputElement>('set-beat-guide');

    musicSlider.addEventListener('input', () => {
      this.game.audio.unlock();
      this.game.audio.setMusicVolume(Number(musicSlider.value) / 100);
    });
    sfxSlider.addEventListener('input', () => {
      this.game.audio.unlock();
      this.game.audio.setSfxVolume(Number(sfxSlider.value) / 100);
    });
    shakeToggle.addEventListener('change', () => {
      this.game.settings.reducedShake = shakeToggle.checked;
    });
    beatToggle.addEventListener('change', () => {
      this.game.settings.showBeatGuide = beatToggle.checked;
    });

    // Pause dialog close handler (read and reset returnValue per Modern Web Guidance)
    this.pauseDialog.addEventListener('close', () => {
      const action = this.pauseDialog.returnValue;
      this.pauseDialog.returnValue = '';

      if (action === 'codex') {
        this.openCodex();
      } else if (action === 'restart') {
        this.game.startNewRun(this.game.mode);
      } else if (action === 'quit') {
        this.game.returnToTitle();
      } else if (this.game.phase === 'paused') {
        // Resume on Resume button OR native Esc dismissal
        this.game.togglePause();
      }
    });

    // Codex close resets returnValue; if opened from pause, reopen pause modal cleanly
    this.codexDialog.addEventListener('close', () => {
      this.codexDialog.returnValue = '';
      if (this.game.phase === 'paused' && !this.pauseDialog.open) {
        this.pauseDialog.showModal();
      }
    });

    this.controlsDialog.addEventListener('close', () => {
      this.controlsDialog.returnValue = '';
    });

    // Prevent cancelling mandatory Blessing Draft with Esc
    this.draftDialog.addEventListener('cancel', (e) => {
      if (this.game.phase === 'draft') {
        e.preventDefault();
      }
    });
    this.draftDialog.addEventListener('close', () => {
      this.draftDialog.returnValue = '';
    });
  }

  private openCodex(): void {
    this.renderCodexContent();
    if (!this.codexDialog.open) {
      this.codexDialog.showModal();
    }
  }

  private openControls(): void {
    this.renderControlsContent();
    if (!this.controlsDialog.open) {
      this.controlsDialog.showModal();
    }
  }

  private updateAudioLabels(): void {
    const t = TRANSLATIONS[this.game.locale];
    const muted = this.game.audio.isMuted();
    this.el('title-mute-btn').textContent = muted ? `✕ ${t.menu.soundOff}` : `♫ ${t.menu.soundOn}`;
    this.el('hud-mute-btn').textContent = muted ? '✕' : '♫';
  }

  public applyLocaleStrings(): void {
    const t = TRANSLATIONS[this.game.locale];
    this.lastLocale = this.game.locale;
    document.documentElement.lang = this.game.locale;

    // Title Screen
    this.el('title-unesco-badge').textContent = t.unescoBadge;
    this.el('title-heading').textContent = t.title;
    this.el('title-subtitle').textContent = t.subtitle;
    this.el('title-tagline').textContent = t.tagline;
    this.el('btn-play-campaign').textContent = t.menu.playCampaign;
    this.el('btn-play-endless').textContent = t.menu.playEndless;
    this.el('btn-open-codex').textContent = `📖 ${t.menu.codex}`;
    this.el('btn-open-controls').textContent = `🎮 ${t.menu.controls}`;
    this.el('title-lang-btn').textContent = t.langLabel;
    this.el('hud-lang-btn').textContent = this.game.locale.toUpperCase();
    this.el('pause-lang-btn').textContent = t.langLabel;

    // HUD labels
    this.el('hud-bonfire-label').textContent = t.hud.bonfire;
    this.el('hud-thaw-label').textContent = t.hud.thaw;
    this.el('hud-score-label').textContent = t.hud.score;
    this.el('hud-boss-name').textContent = `${t.hud.bossName} · ${t.hud.bossSubtitle}`;
    this.el('tutorial-skip-btn').textContent = t.tutorial.skip;

    // Instrument dock
    this.el('key-kereplo').textContent = t.instruments.kereplo.key;
    this.el('name-kereplo').textContent = t.instruments.kereplo.name;
    this.el('sub-kereplo').textContent = t.instruments.kereplo.short;

    this.el('key-kolomp').textContent = t.instruments.kolomp.key;
    this.el('name-kolomp').textContent = t.instruments.kolomp.name;
    this.el('sub-kolomp').textContent = t.instruments.kolomp.short;

    this.el('key-tulok').textContent = t.instruments.tulok.key;
    this.el('name-tulok').textContent = t.instruments.tulok.name;

    this.el('key-dash').textContent = t.instruments.dash.key;
    this.el('name-dash').textContent = t.instruments.dash.name;
    this.el('sub-dash').textContent = t.instruments.dash.short;

    // Draft & Pause & Codex static headings
    this.el('draft-kicker').textContent = t.draft.actComplete;
    this.el('draft-title').textContent = t.draft.heading;
    this.el('draft-sub').textContent = t.draft.subheading;
    this.el('draft-hint').textContent = t.draft.chooseHint;

    this.el('pause-title').textContent = t.pause.heading;
    this.el('pause-resume-btn').textContent = t.pause.resume;
    this.el('pause-codex-btn').textContent = t.pause.codex;
    this.el('pause-restart-btn').textContent = t.pause.restart;
    this.el('pause-quit-btn').textContent = t.pause.quit;
    this.el('set-music-lbl').textContent = t.pause.musicVolume;
    this.el('set-sfx-lbl').textContent = t.pause.sfxVolume;
    this.el('set-shake-lbl').textContent = t.pause.reducedShake;
    this.el('set-beat-lbl').textContent = t.pause.showBeatGuide;
    this.el('set-lang-lbl').textContent = t.pause.language;

    this.el('codex-title').textContent = t.codexDialog.heading;
    this.el('codex-sub').textContent = t.codexDialog.subtitle;
    this.el('codex-close-btn').textContent = t.codexDialog.close;

    this.el('controls-title').textContent = t.controlsDialog.heading;
    this.el('controls-close-btn').textContent = t.controlsDialog.close;

    // End screen labels
    this.el('end-new-best').textContent = t.endScreen.newBest;
    this.el('stat-score-lbl').textContent = t.endScreen.finalScore;
    this.el('stat-rank-lbl').textContent = t.endScreen.rank;
    this.el('stat-combo-lbl').textContent = t.endScreen.maxCombo;
    this.el('stat-beats-lbl').textContent = t.endScreen.perfectBeats;
    this.el('stat-chains-lbl').textContent = t.endScreen.chainEchoes;
    this.el('stat-banished-lbl').textContent = t.endScreen.spiritsBanished;
    this.el('btn-end-replay').textContent = t.endScreen.playAgain;
    this.el('btn-end-endless').textContent = t.endScreen.tryEndless;
    this.el('btn-end-menu').textContent = t.endScreen.mainMenu;

    this.updateAudioLabels();
    if (this.codexDialog.open) this.renderCodexContent();
    if (this.controlsDialog.open) this.renderControlsContent();
  }

  private renderCodexContent(): void {
    const t = TRANSLATIONS[this.game.locale];
    const container = this.el('codex-list');
    container.replaceChildren();

    for (const entry of t.codexEntries) {
      const card = document.createElement('article');
      card.className = 'codex-card';

      const meta = document.createElement('div');
      meta.className = 'codex-meta';
      meta.innerHTML = `<span>${entry.category}</span><span>${entry.hungarianTerm}</span>`;

      const h2 = document.createElement('h2');
      h2.textContent = entry.title;

      const summary = document.createElement('p');
      summary.style.color = '#f0dec4';
      summary.textContent = entry.summary;

      const detail = document.createElement('p');
      detail.textContent = entry.detail;

      const mech = document.createElement('div');
      mech.className = 'codex-mechanic';
      mech.innerHTML = `<strong>${t.codexDialog.inGameHeading}:</strong> ${entry.gameLink}`;

      card.append(meta, h2, summary, detail, mech);
      container.appendChild(card);
    }
  }

  private renderControlsContent(): void {
    const t = TRANSLATIONS[this.game.locale];
    const c = t.controlsDialog;
    const container = this.el('controls-body');
    container.replaceChildren();

    const grid = document.createElement('div');
    grid.className = 'controls-grid';

    const items = [
      { title: c.moveLabel, body: c.moveKeys },
      { title: c.aimLabel, body: c.aimKeys },
      { title: `${t.instruments.kereplo.name} (${t.instruments.kereplo.key})`, body: t.instruments.kereplo.desc },
      { title: `${t.instruments.kolomp.name} (${t.instruments.kolomp.key})`, body: t.instruments.kolomp.desc },
      { title: `${t.instruments.tulok.name} (${t.instruments.tulok.key})`, body: t.instruments.tulok.desc },
      { title: `${t.instruments.dash.name} (${t.instruments.dash.key})`, body: t.instruments.dash.desc },
    ];

    for (const item of items) {
      const card = document.createElement('div');
      card.className = 'ctrl-card';
      const strong = document.createElement('strong');
      strong.textContent = item.title;
      const p = document.createElement('p');
      p.textContent = item.body;
      card.append(strong, p);
      grid.appendChild(card);
    }

    const pillars = [
      { title: `🥁 ${c.rhythmTitle}`, body: c.rhythmBody },
      { title: `🔔 ${c.chainTitle}`, body: c.chainBody },
      { title: `🔥 ${c.brazierTitle}`, body: c.brazierBody },
    ];

    container.appendChild(grid);
    for (const pillar of pillars) {
      const card = document.createElement('div');
      card.className = 'ctrl-card';
      const strong = document.createElement('strong');
      strong.textContent = pillar.title;
      const p = document.createElement('p');
      p.textContent = pillar.body;
      card.append(strong, p);
      container.appendChild(card);
    }
  }

  private renderDraftCards(choices: BlessingId[]): void {
    const t = TRANSLATIONS[this.game.locale];
    const container = this.el('draft-cards');
    container.replaceChildren();

    choices.forEach((id, idx) => {
      const meta = BLESSINGS_CATALOG.find((m) => m.id === id);
      const copy = t.blessings[id];
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'blessing-card';
      if (idx === 0) btn.autofocus = true;

      btn.innerHTML = `
        <span class="blessing-symbol">${meta?.symbol ?? '✦'}</span>
        <span class="blessing-name">${copy.name}</span>
        <span class="blessing-sub">${copy.subtitle}</span>
        <span class="blessing-desc">${copy.description}</span>
      `;
      btn.addEventListener('click', () => {
        if (this.draftDialog.open) this.draftDialog.close();
        this.game.selectBlessing(id);
      });
      container.appendChild(btn);
    });
  }

  private computeRank(score: number, isVictory: boolean): string {
    const hu = this.game.locale === 'hu';
    if (isVictory && score >= 9500) return hu ? 'Mohács Legendás Busója' : 'Legend of Mohács';
    if (isVictory || score >= 6500) return hu ? 'Télűző Busóvezér' : 'Busó Elder';
    if (score >= 4000) return hu ? 'Táltos Dobos' : 'Táltos Drummer';
    if (score >= 2000) return hu ? 'Dunai Kolompos' : 'Danube Bell-Ringer';
    return hu ? 'Farsangi Kereplős' : 'Carnival Apprentice';
  }

  public sync(snap: GameStateSnapshot): void {
    const t = TRANSLATIONS[this.game.locale];
    const phaseChanged = snap.phase !== this.lastPhase;

    // 1. Visibility of top-level screen overlays
    this.titleOverlay.hidden = snap.phase !== 'title';
    this.hudLayer.hidden =
      snap.phase === 'title' || snap.phase === 'victory' || snap.phase === 'defeat';
    this.actIntroOverlay.hidden = snap.phase !== 'act_intro';
    this.endOverlay.hidden = snap.phase !== 'victory' && snap.phase !== 'defeat';

    // Best score badge on Title
    const bestEl = this.el('title-best-score');
    if (snap.stats.bestScore > 0) {
      bestEl.hidden = false;
      bestEl.textContent = `🏆 ${t.menu.bestScore}: ${snap.stats.bestScore.toLocaleString()}`;
    } else {
      bestEl.hidden = true;
    }

    // 2. Native <dialog> synchronization on phase transitions
    if (snap.phase === 'paused') {
      if (!this.pauseDialog.open && !this.codexDialog.open) {
        this.pauseDialog.showModal();
      }
    } else if (this.pauseDialog.open) {
      this.pauseDialog.close();
    }

    if (snap.phase === 'draft') {
      const draftKey = `${snap.draftChoices.join(',')}:${this.game.locale}`;
      if (draftKey !== this.lastDraftKey || !this.draftDialog.open) {
        this.lastDraftKey = draftKey;
        this.renderDraftCards(snap.draftChoices);
        if (!this.draftDialog.open) {
          this.draftDialog.showModal();
        }
      }
    } else if (this.draftDialog.open) {
      this.draftDialog.close();
    }

    // 3. Act Intro Ribbon
    if (snap.phase === 'act_intro') {
      const actCopy = t.acts[snap.actNumber] ?? t.acts[4];
      const roman = ['I', 'II', 'III', 'IV', 'V'][snap.actNumber - 1] ?? String(snap.actNumber);
      this.el('intro-act-kicker').textContent =
        snap.mode === 'campaign'
          ? `${t.hud.act.toUpperCase()} ${roman} / V`
          : `${t.hud.endlessWave.toUpperCase()} #${snap.actNumber}`;
      this.el('intro-act-title').textContent =
        snap.mode === 'campaign' ? actCopy.title : `${t.hud.endlessWave} ${snap.actNumber}`;
      this.el('intro-act-hu').textContent = snap.mode === 'campaign' ? actCopy.hungarianTitle : 'Örök Farsang';
      this.el('intro-act-sub').textContent = actCopy.subtitle;
      this.el('intro-act-tip').textContent = `✦ ${actCopy.tip}`;
    }

    // 4. Live HUD meters
    if (!this.hudLayer.hidden) {
      const hpPct = Math.round((snap.bonfireHp / snap.bonfireMaxHp) * 100);
      const thawPct = Math.round(snap.thawProgress * 100);
      this.el('hud-bonfire-val').textContent = `${hpPct}%`;
      this.el('hud-bonfire-bar').style.width = `${hpPct}%`;
      this.el('hud-thaw-val').textContent = `${thawPct}%`;
      this.el('hud-thaw-bar').style.width = `${thawPct}%`;

      this.el('hud-troupe-stat').textContent = `🥁 ${snap.troupeCount}`;
      this.el('hud-brazier-stat').textContent = `🏮 ${snap.litBraziers}/${snap.totalBraziers}`;
      this.el('hud-enemies-stat').textContent = `❄ ${snap.enemiesRemaining}`;

      const roman = ['I', 'II', 'III', 'IV', 'V'][snap.actNumber - 1] ?? String(snap.actNumber);
      const actCopy = t.acts[snap.actNumber];
      this.el('hud-act-label').textContent =
        snap.mode === 'campaign' ? `${t.hud.act} ${roman}/${snap.totalActs}` : `${t.hud.endlessWave} ${snap.actNumber}`;
      this.el('hud-act-name').textContent = actCopy ? actCopy.title : 'Mohács';
      this.el('hud-bpm-label').textContent = `${snap.bpm} BPM`;

      // Boss health bar
      const bossWrap = this.el('boss-bar-wrap');
      if (snap.bossHpRatio !== null) {
        bossWrap.hidden = false;
        this.el('hud-boss-fill').style.width = `${Math.round(snap.bossHpRatio * 100)}%`;
        const filled = '❖ '.repeat(snap.bossSealsRemaining);
        const empty = '◇ '.repeat(Math.max(0, 3 - snap.bossSealsRemaining));
        this.el('hud-boss-seals').textContent = `${filled}${empty}`.trim();
      } else {
        bossWrap.hidden = true;
      }

      // Score & Combo
      this.el('hud-score-val').textContent = snap.stats.score.toLocaleString();
      const comboWrap = this.el('hud-combo-wrap');
      if (snap.stats.combo >= 2) {
        comboWrap.hidden = false;
        this.el('hud-combo-val').textContent = `🔥 ×${snap.stats.combo}`;
      } else {
        comboWrap.hidden = true;
      }

      // Instrument cooldown & Tülök charge bars
      this.el('bar-kereplo').style.width = `${Math.round(snap.kereploReadyRatio * 100)}%`;
      this.el('bar-kolomp').style.width = `${Math.round(snap.kolompReadyRatio * 100)}%`;
      this.el('bar-tulok').style.width = `${Math.round(snap.spiritCharge)}%`;
      this.el('bar-dash').style.width = `${Math.round(snap.dashReadyRatio * 100)}%`;

      const tulokSlot = this.el('slot-tulok');
      const charged = snap.spiritCharge >= 100;
      tulokSlot.classList.toggle('is-charged', charged);
      this.el('sub-tulok').textContent = charged
        ? `★ ${t.hud.ready}!`
        : `${Math.floor(snap.spiritCharge)}%`;

      // Act 1 gentle interactive tutorial prompt
      const tutBanner = this.el('tutorial-banner');
      if (snap.phase === 'playing' && snap.tutorialStep >= 0 && snap.tutorialStep <= 3) {
        tutBanner.hidden = false;
        const steps = [t.tutorial.step1, t.tutorial.step2, t.tutorial.step3, t.tutorial.step4];
        this.el('tutorial-text').textContent = steps[snap.tutorialStep];
      } else {
        tutBanner.hidden = true;
      }
    }

    // 5. Populate Victory / Defeat summary when entering end phase or switching language
    if ((snap.phase === 'victory' || snap.phase === 'defeat') && (phaseChanged || this.lastLocale !== this.game.locale)) {
      const isWin = snap.phase === 'victory';
      this.endCard.classList.toggle('is-victory', isWin);
      this.el('end-new-best').hidden = !snap.stats.isNewBest;
      this.el('end-title').textContent = isWin ? t.endScreen.victoryTitle : t.endScreen.defeatTitle;
      this.el('end-subtitle').textContent = isWin
        ? t.endScreen.victorySubtitle
        : t.endScreen.defeatSubtitle;
      this.el('end-quote').textContent = isWin ? t.endScreen.victoryQuote : t.endScreen.defeatQuote;

      this.el('stat-score-val').textContent = snap.stats.score.toLocaleString();
      this.el('stat-rank-val').textContent = this.computeRank(snap.stats.score, isWin);
      this.el('stat-combo-val').textContent = `×${snap.stats.maxCombo}`;
      this.el('stat-beats-val').textContent = String(snap.stats.perfectBeats);
      this.el('stat-chains-val').textContent = String(snap.stats.chainEchoes);
      this.el('stat-banished-val').textContent = String(snap.stats.spiritsBanished);
    }

    this.lastPhase = snap.phase;
  }
}
