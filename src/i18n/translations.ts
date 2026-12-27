import { Difficulty } from '../game/types';

export type Locale = 'en' | 'hu';

export type CodexAuditionId = 'kereplo' | 'kolomp' | 'tulok' | 'maglya';

export interface BlessingTranslation {
  name: string;
  subtitle: string;
  description: string;
}

export interface ActTranslation {
  title: string;
  hungarianTitle: string;
  subtitle: string;
  tip: string;
}

export interface CodexEntryTranslation {
  id: string;
  title: string;
  hungarianTerm: string;
  category: string;
  summary: string;
  detail: string;
  gameLink: string;
  auditionId?: CodexAuditionId;
}

export interface Translations {
  langLabel: string;
  title: string;
  subtitle: string;
  tagline: string;
  unescoBadge: string;
  difficulty: Record<Difficulty, { label: string; hint: string }>;
  menu: {
    playCampaign: string;
    playEndless: string;
    codex: string;
    controls: string;
    settings: string;
    bestScore: string;
    soundOn: string;
    soundOff: string;
    difficultyLabel: string;
  };
  hud: {
    bonfire: string;
    thaw: string;
    spirit: string;
    score: string;
    combo: string;
    act: string;
    endlessWave: string;
    enemiesLeft: string;
    bossName: string;
    bossSubtitle: string;
    bossPhase2Subtitle: string;
    troupeCount: string;
    pauseBtn: string;
    codexBtn: string;
    muteBtn: string;
    ready: string;
    beatHint: string;
    koloFrenzy: string;
  };
  instruments: {
    kereplo: { name: string; key: string; short: string; desc: string };
    kolomp: { name: string; key: string; short: string; desc: string };
    tulok: { name: string; key: string; short: string; desc: string };
    dash: { name: string; key: string; short: string; desc: string };
  };
  feedback: {
    perfect: string;
    good: string;
    chainEcho: string;
    solarFlare: string;
    brazierLit: string;
    sealBroken: string;
    revealed: string;
    armorCracked: string;
    waveCleared: string;
    troupeJoined: string;
    bonfireDanger: string;
    koloFrenzy: string;
    fankPickup: string;
    willowLogPickup: string;
    bossPhaseTwo: string;
    coffinBanished: string;
  };
  tutorial: {
    step1: string;
    step2: string;
    step3: string;
    step4: string;
    skip: string;
  };
  draft: {
    heading: string;
    subheading: string;
    chooseHint: string;
    actComplete: string;
  };
  pause: {
    heading: string;
    resume: string;
    restart: string;
    codex: string;
    quit: string;
    musicVolume: string;
    sfxVolume: string;
    reducedShake: string;
    showBeatGuide: string;
    language: string;
    difficulty: string;
  };
  controlsDialog: {
    heading: string;
    close: string;
    moveLabel: string;
    moveKeys: string;
    aimLabel: string;
    aimKeys: string;
    rhythmTitle: string;
    rhythmBody: string;
    chainTitle: string;
    chainBody: string;
    brazierTitle: string;
    brazierBody: string;
  };
  codexDialog: {
    heading: string;
    subtitle: string;
    inGameHeading: string;
    hearSound: string;
    close: string;
  };
  endScreen: {
    victoryTitle: string;
    victorySubtitle: string;
    victoryQuote: string;
    defeatTitle: string;
    defeatSubtitle: string;
    defeatQuote: string;
    finalScore: string;
    maxCombo: string;
    perfectBeats: string;
    rhythmAccuracy: string;
    chainEchoes: string;
    spiritsBanished: string;
    rank: string;
    playAgain: string;
    tryEndless: string;
    downloadKeepsake: string;
    keepsakeSaved: string;
    mainMenu: string;
    newBest: string;
  };
  acts: Record<number, ActTranslation>;
  blessings: Record<string, BlessingTranslation>;
  codexEntries: CodexEntryTranslation[];
}

export const TRANSLATIONS: Record<Locale, Translations> = {
  en: {
    langLabel: 'EN / HU',
    title: 'BUSÓJÁRÁS',
    subtitle: 'Echoes of Mohács',
    tagline:
      'Banish Winter with carved masks, roaring clappers, and the rhythm of the Danube bonfire.',
    unescoBadge: 'UNESCO Intangible Cultural Heritage · Mohács, Hungary',
    difficulty: {
      story: { label: 'Story', hint: 'Gentler frost drain & wider rhythm window' },
      folk: { label: 'Folk', hint: 'Authentic balanced carnival challenge' },
      legend: { label: 'Legend', hint: 'Fierce winter siege & +35% score' },
    },
    menu: {
      playCampaign: 'Begin the Carnival',
      playEndless: 'Endless Farsang',
      codex: 'Cultural Codex',
      controls: 'How to Play',
      settings: 'Settings',
      bestScore: 'Best Score',
      soundOn: 'Audio On',
      soundOff: 'Muted',
      difficultyLabel: 'Difficulty',
    },
    hud: {
      bonfire: 'Máglya Warmth',
      thaw: 'Spring Thaw',
      spirit: 'Tülök Spirit',
      score: 'Score',
      combo: 'Combo',
      act: 'Act',
      endlessWave: 'Carnival Wave',
      enemiesLeft: 'Winter Spirits',
      bossName: 'A Tél Koporsója',
      bossSubtitle: 'The Coffin of Winter',
      bossPhase2Subtitle: 'Unsealed — Burn the Coffin!',
      troupeCount: 'Busó Troupe',
      pauseBtn: 'Pause',
      codexBtn: 'Codex',
      muteBtn: 'Audio',
      ready: 'READY',
      beatHint: 'Strike on the drum ring for Resonance!',
      koloFrenzy: 'KÓLÓ CIRCLE FRENZY',
    },
    instruments: {
      kereplo: {
        name: 'Kereplő',
        key: 'LMB / J',
        short: 'Clapper Cone',
        desc: 'Directional wooden ratchet wave. Fast knockback & cracks Frost Armor.',
      },
      kolomp: {
        name: 'Kolomp',
        key: 'RMB / K',
        short: 'Bell Chain',
        desc: '360° cowbell resonance. Reveals Fog Stalkers & chains through Busó Allies!',
      },
      tulok: {
        name: 'Tülök',
        key: 'SPACE / L',
        short: 'War Horn',
        desc: 'Massive bass shockwave. Blasts swarms & ignites a healing Bonfire Solar Flare.',
      },
      dash: {
        name: 'Bunda Leap',
        key: 'SHIFT',
        short: 'Fur Dash',
        desc: 'Swift invulnerable leap through winter gusts & boss beams, leaving glowing embers.',
      },
    },
    feedback: {
      perfect: 'RESONANCE!',
      good: 'ON BEAT',
      chainEcho: 'BELL CHAIN',
      solarFlare: 'SOLAR FLARE!',
      brazierLit: 'BRAZIER LIT!',
      sealBroken: 'SEAL SHATTERED!',
      revealed: 'REVEALED!',
      armorCracked: 'CRACKED!',
      waveCleared: 'WINTER RECEDES!',
      troupeJoined: 'BUSÓ JOINED!',
      bonfireDanger: 'THE MÁGLYA FADES!',
      koloFrenzy: 'KÓLÓ FRENZY!',
      fankPickup: 'FARSANGI FÁNK! +WARMTH',
      willowLogPickup: 'WILLOW LOG! +FLAME',
      bossPhaseTwo: 'SEALS BROKEN — ICE LANCE!',
      coffinBanished: 'WINTER CAST TO FLAMES!',
    },
    tutorial: {
      step1: 'Move with WASD/Arrows. Strike with Kereplő (Click / J) on the pulsing beat sparks!',
      step2: 'Ring your Kolomp (Right-Click / K) near Busó Allies to spark a Golden Bell Chain!',
      step3: 'Light cold Stone Braziers with Kolomp or Tülök to melt fog & extend Bell Chains.',
      step4: 'When Tülök fills, press SPACE / L near the Máglya for a healing Solar Flare!',
      skip: 'Got it',
    },
    draft: {
      heading: 'Carve a Busó Blessing',
      subheading: 'The Mohács master carvers offer willow charms before the next ritual act.',
      chooseHint: 'Click a blessing or press 1, 2, or 3 to carry it into the next act',
      actComplete: 'Act Cleared',
    },
    pause: {
      heading: 'Carnival Paused',
      resume: 'Resume Ritual',
      restart: 'Restart Run',
      codex: 'Cultural Codex',
      quit: 'Return to Square',
      musicVolume: 'Folk Score & Ambience',
      sfxVolume: 'Instruments & Fire SFX',
      reducedShake: 'Reduced Screen Shake',
      showBeatGuide: 'Show Drum Beat Guides',
      language: 'Language / Nyelv',
      difficulty: 'Difficulty',
    },
    controlsDialog: {
      heading: 'How to Play — Busójárás',
      close: 'Back to Carnival',
      moveLabel: 'Movement',
      moveKeys: 'W A S D or Arrow Keys · Shift for Bunda Leap Dash',
      aimLabel: 'Aim Direction',
      aimKeys: 'Mouse Cursor (or Movement Direction on keyboard)',
      rhythmTitle: 'Táltos-Dob Rhythm & Beat Converger',
      rhythmBody:
        'A procedural Hungarian folk drum & cimbalom score beats continuously. Time Kereplő, Kolomp, or Tülök as the amber beat sparks meet at the center diamond to trigger RESONANCE (+55% damage, wider waves, golden sparks & bonfire heat)!',
      chainTitle: 'Busó Bell Chains & Kóló Frenzy',
      chainBody:
        'Ring your Kolomp (RMB / K) within reach of dancing Busó Allies or Lit Braziers to cascade golden shockwaves across the square! Hitting 10+ Combo or a 3+ Bell Chain ignites KÓLÓ FRENZY — your troupe dances in a burning circle slicing any frost spirit that crosses it.',
      brazierTitle: 'Defend the Máglya, Collect Farsangi Fánk & Melt Winter',
      brazierBody:
        'Keep the central Bonfire blazing, relight the 3 perimeter Stone Braziers, and grab dropped Farsangi Fánk doughnuts & Willow Logs to restore warmth. Banish all 5 Acts including A Tél Koporsója to bloom Mohács into spring!',
    },
    codexDialog: {
      heading: 'Mohács Busójárás — Cultural Codex',
      subtitle: 'Real traditions from Hungary’s six-day winter-banishing carnival (est. 1783)',
      inGameHeading: 'In-Game Mechanic',
      hearSound: 'Hear Sound',
      close: 'Close Codex',
    },
    endScreen: {
      victoryTitle: 'SPRING IS REBORN!',
      victorySubtitle: 'The Coffin of Winter burns upon the Danube — Mohács blooms once more.',
      victoryQuote: '“Away with Winter, welcome the Sun!” — Traditional Mohács Chant',
      defeatTitle: 'WINTER ENDURES',
      defeatSubtitle: 'The Máglya embers faded beneath the February frost.',
      defeatQuote: 'Sound the clappers louder next dusk — the troupe awaits your return.',
      finalScore: 'Final Score',
      maxCombo: 'Peak Combo',
      perfectBeats: 'Resonant Beats',
      rhythmAccuracy: 'Beat Accuracy',
      chainEchoes: 'Troupe Chains',
      spiritsBanished: 'Spirits Banished',
      rank: 'Carnival Title',
      playAgain: 'Play Campaign Again',
      tryEndless: 'Enter Endless Farsang',
      downloadKeepsake: 'Download Keepsake (PNG)',
      keepsakeSaved: 'Keepsake Downloaded!',
      mainMenu: 'Main Menu',
      newBest: 'NEW HIGH SCORE!',
    },
    acts: {
      1: {
        title: 'Crossing the Danube',
        hungarianTitle: 'Átkelés a Dunán',
        subtitle:
          'Wooden ferries land through the river mist — awaken the square with Kereplő & Kolomp.',
        tip: 'Time strikes with the converging amber beat sparks for golden Resonance!',
      },
      2: {
        title: 'Fog of the Great Plain',
        hungarianTitle: 'Alföldi Köd',
        subtitle:
          'Dense Danube mist rolls in and cloaked Fog Stalkers creep toward the Máglya. Expose them with Kolomp!',
        tip: 'Ring Kolomp (RMB / K) near Busó Allies & Lit Braziers to spark Kóló Frenzy.',
      },
      3: {
        title: 'The Frozen Rampart',
        hungarianTitle: 'Jégfal a Főtéren',
        subtitle:
          'Armored Glacier Wardens & Frost Snuffers march from the ice floes. Collect dropped Farsangi Fánk!',
        tip: 'Flank Wardens or shatter their shields with Resonant Kereplő & Tülök!',
      },
      4: {
        title: 'Howl of February',
        hungarianTitle: 'Februári Szélvész',
        subtitle:
          'Blizzard Howlers telegraph icy gusts that snuff perimeter braziers.',
        tip: 'Watch for Howler cyan charge rings and relight extinguished Braziers!',
      },
      5: {
        title: 'The Coffin of Winter',
        hungarianTitle: 'A Tél Koporsója',
        subtitle:
          'Shrove Tuesday Climax: shatter its 3 Frost Seals, dodge Phase II Ice Lances, and burn Winter!',
        tip: 'Kolomp exposes seals → Kereplő shatters them → Shift dashes through Ice Lances!',
      },
    },
    blessings: {
      willow_mask: {
        name: 'Horned Willow Mask',
        subtitle: 'Fűzfa Busóálarc',
        description:
          'Gilds your mask horns. Kereplő fires a wider sonic fan with +35% power and a twin-clack echo.',
      },
      ferry_bell: {
        name: 'Ferryman’s Iron Bell',
        subtitle: 'Révész Kolompja',
        description:
          'Forges golden waist bells. Kolomp & Chain radius +35%, and Bell Chains deal +45% resonant damage.',
      },
      danube_tulok: {
        name: 'Danube War Horn',
        subtitle: 'Dunai Tülök',
        description:
          'Tülök charges 40% faster and unleashes a +18% Bonfire Solar Flare heal every blast.',
      },
      recruit_buso: {
        name: 'Summon Troupe Busó',
        subtitle: 'Busó Csoport Erősítés',
        description:
          'A new friendly Busó Ally joins the square to amplify your Bell Chains & Kóló Frenzy ring.',
      },
      sheepskin_bunda: {
        name: 'Ember-Woven Bunda',
        subtitle: 'Parázsszőtt Bunda',
        description:
          'Movement speed +16%, Dash cooldown -35%, and dashing leaves a burning ember trail.',
      },
      taltos_pulse: {
        name: 'Táltos Heartbeat',
        subtitle: 'Táltos Dobütés',
        description:
          'Widens the Perfect Resonance timing window by 40% and doubles Resonance bonfire warmth.',
      },
      brazier_ward: {
        name: 'Sacred Brazier Coals',
        subtitle: 'Szent Tűzkosár',
        description:
          'Lights all 3 Stone Braziers, restores +25% Máglya warmth, and braziers pulse burning waves.',
      },
      oak_ratchet: {
        name: 'Seasoned Oak Ratchet',
        subtitle: 'Tölgyfa Kereplő',
        description:
          'Kereplő cooldown -25% and shatters Glacier Warden armor in a single resonant strike.',
      },
    },
    codexEntries: [
      {
        id: 'busojaras',
        title: 'Busójárás of Mohács',
        hungarianTerm: 'Mohácsi Busójárás',
        category: 'UNESCO Heritage (2009)',
        summary:
          'Hungary’s oldest and most dramatic six-day winter-banishing carnival along the Danube.',
        detail:
          'Celebrated every February during Farsang (ending on Shrove Tuesday, Húshagyókedd) in the southern Danube town of Mohács, Busójárás originates with the local Šokci community. Hundreds of masked Busós row across the icy Danube in wooden boats, parade through town making thunderous noise, and burn a symbolic winter effigy on a giant bonfire in Széchenyi Square to welcome spring.',
        gameLink:
          'Forms the core 5-Act campaign arc, transforming frozen Mohács Square into sunlit spring.',
      },
      {
        id: 'mask',
        title: 'Carved Willow Masks & Bunda',
        hungarianTerm: 'Busóálarc és Suba / Bunda',
        category: 'Folk Craft',
        summary: 'Hand-carved horned willow masks paired with inside-out sheepskin coats.',
        detail:
          'Master folk carvers sculpt each mask from soft willow wood, traditionally stained with deep crimson, soot black, and ochre, crowned with ram or bull horns. Combined with thick reversed sheepskin coats (bunda), straw-stuffed trousers, and leather sandals (bocskor), the fearsome guise was designed to terrify lingering winter spirits.',
        gameLink:
          'Each Act rewards carved Mask & Bunda blessings that visibly upgrade your Busó sprite on canvas!',
      },
      {
        id: 'kereplo',
        title: 'The Wooden Clapper',
        hungarianTerm: 'Kereplő',
        category: 'Acoustic Instrument',
        summary: 'Spinning wooden cog-ratchet producing a sharp, crack-like wooden roar.',
        detail:
          'Carried in hand by almost every Busó, the kereplő spins a hardwood tongue over a notched gearwheel to unleash rapid, crackling bursts of sound. Folk belief holds that crisp wooden noise fractures the silence and grip of frost.',
        gameLink:
          'Your primary directional acoustic cone (LMB / J) — fast knockback and cracks ice armor.',
        auditionId: 'kereplo',
      },
      {
        id: 'kolomp',
        title: 'Iron Cowbells',
        hungarianTerm: 'Kolomp',
        category: 'Acoustic Instrument',
        summary: 'Heavy wrought-iron bells belted around the waist that ring with every stride.',
        detail:
          'Busós wear ropes of heavy iron kolomps strapped across their sheepskin coats. When dozens of Busós leap and dance together in the town square, the overlapping metallic resonance rolls like thunder over the riverbanks.',
        gameLink:
          '360° reveal & chain wave (RMB / K) — exposes Fog Stalkers and cascades between nearby Busó Allies!',
        auditionId: 'kolomp',
      },
      {
        id: 'tulok',
        title: 'The Busó War Horn',
        hungarianTerm: 'Tülök / Kürt',
        category: 'Acoustic Instrument',
        summary: 'Long carved wooden or animal-horn trumpet sounded during the Danube crossing.',
        detail:
          'As Busó ferries push off from the eastern bank of the Danube, deep blasts from curved tülök horns signal the carnival’s arrival across the winter water, rallying the whole town to gather around the bonfire.',
        gameLink:
          'High-impact bass shockwave (Space / L) that clears swarms and ignites a healing Solar Flare at the Máglya.',
        auditionId: 'tulok',
      },
      {
        id: 'maglya',
        title: 'The Square Bonfire',
        hungarianTerm: 'Máglya',
        category: 'Sacred Ritual',
        summary: 'The towering centerpiece fire on Széchenyi Square where crowds dance in circles.',
        detail:
          'On Carnival Sunday and Shrove Tuesday dusk, townsfolk and Busós circle a massive timber bonfire in Mohács’s main square. The fire symbolizes the returning sun reclaiming earth from February’s cold grip.',
        gameLink:
          'The living heart of the arena — casts dynamic shadows, heals with Willow Logs, and melts snow outward.',
        auditionId: 'maglya',
      },
      {
        id: 'fank_kolo',
        title: 'Farsangi Fánk & The Kóló Dance',
        hungarianTerm: 'Farsangi Fánk és Kóló',
        category: 'Carnival Feast & Dance',
        summary: 'Apricot-jam carnival doughnuts and the spinning Šokci circle dance around the fire.',
        detail:
          'No Hungarian Farsang is complete without freshly fried, powdered Farsangi Fánk (ribboned doughnuts topped with apricot jam) and the exuberant Kóló — a linked-arm circle dance performed to tamburica music around the blazing bonfire to banish lingering cold.',
        gameLink:
          'Hit 10+ Combo or a 3+ Bell Chain to ignite Kóló Frenzy ribbons, and grab Farsangi Fánk drops for warmth & spirit!',
      },
      {
        id: 'koporso',
        title: 'The Coffin of Winter',
        hungarianTerm: 'A Tél Koporsója',
        category: 'Finale Ritual',
        summary: 'A ceremonial wooden coffin launched onto the Danube or burned to seal Winter’s defeat.',
        detail:
          'At the climax of Busójárás, a symbolic wooden coffin representing Winter is paraded through Mohács, set afloat on the Danube or committed to the main square bonfire amid deafening cheers, bells, and traditional tamburica music — officially heralding spring.',
        gameLink:
          'Act V’s 2-phase Boss — shatter its 3 Frost Seals, dodge its Phase II Ice Lances, and cast Winter into flames!',
      },
    ],
  },
  hu: {
    langLabel: 'HU / EN',
    title: 'BUSÓJÁRÁS',
    subtitle: 'Mohács Visszhangja',
    tagline:
      'Űzd el a Telet faragott maszkokkal, zúgó kereplőkkel és a dunai máglya ritmusával!',
    unescoBadge: 'UNESCO Szellemi Kulturális Örökség · Mohács, Magyarország',
    difficulty: {
      story: { label: 'Mesés', hint: 'Lágyabb fagysebzés és tágabb ritmusablak' },
      folk: { label: 'Hagyományos', hint: 'Kiegyensúlyozott farsangi kihívás' },
      legend: { label: 'Legenda', hint: 'Kemény télostrom és +35% pontszám' },
    },
    menu: {
      playCampaign: 'Farsang Indítása',
      playEndless: 'Örök Farsang',
      codex: 'Kulturális Kódex',
      controls: 'Játékszabályok',
      settings: 'Beállítások',
      bestScore: 'Legjobb Pontszám',
      soundOn: 'Hang Be',
      soundOff: 'Némítva',
      difficultyLabel: 'Nehézség',
    },
    hud: {
      bonfire: 'Máglya Melege',
      thaw: 'Tavaszi Olvadás',
      spirit: 'Tülök Erő',
      score: 'Pontszám',
      combo: 'Kombó',
      act: 'Felvonás',
      endlessWave: 'Farsangi Hullám',
      enemiesLeft: 'Télszellemek',
      bossName: 'A Tél Koporsója',
      bossSubtitle: 'Húshagyókeddi Finálé',
      bossPhase2Subtitle: 'Pecsétek megtörve — Lángra vele!',
      troupeCount: 'Busó Csoport',
      pauseBtn: 'Szünet',
      codexBtn: 'Kódex',
      muteBtn: 'Hang',
      ready: 'KÉSZ',
      beatHint: 'Üss a dobgyűrű ritmusára a Rezonanciáért!',
      koloFrenzy: 'KÓLÓ KÖRTÁNC',
    },
    instruments: {
      kereplo: {
        name: 'Kereplő',
        key: 'Bal klikk / J',
        short: 'Hangkúp',
        desc: 'Irányított fa kereplőhullám. Gyors visszalökés, töri a jégpáncélt.',
      },
      kolomp: {
        name: 'Kolomp',
        key: 'Jobb klikk / K',
        short: 'Haranglánc',
        desc: '360°-os rezonancia. Felfedi a Ködjárókat és láncolódik a Busó társakkal!',
      },
      tulok: {
        name: 'Tülök',
        key: 'SPACE / L',
        short: 'Kürthullám',
        desc: 'Hatalmas basszus-lökéshullám. Elsöpri a rajokat és Napkitörést gyújt a Máglyán!',
      },
      dash: {
        name: 'Bunda-ugrás',
        key: 'SHIFT',
        short: 'Kitérés',
        desc: 'Gyors, sebezhetetlen vetődés a szélvész és a jégsugarak között.',
      },
    },
    feedback: {
      perfect: 'REZONANCIA!',
      good: 'ÜTEMBEN',
      chainEcho: 'KOLOMPLÁNC',
      solarFlare: 'NAPKITÖRÉS!',
      brazierLit: 'TŰZKOSÁR ÉG!',
      sealBroken: 'PECSÉT MEGTÖRT!',
      revealed: 'LELEPLEZVE!',
      armorCracked: 'PÁNCÉL TÖRT!',
      waveCleared: 'A TÉL HÁTRÁL!',
      troupeJoined: 'ÚJ BUSÓ TÁRS!',
      bonfireDanger: 'A MÁGLYA HALVÁNYUL!',
      koloFrenzy: 'KÓLÓ KÖRTÁNC!',
      fankPickup: 'FARSANGI FÁNK! +MELEG',
      willowLogPickup: 'FŰZFA HASÁB! +LÁNG',
      bossPhaseTwo: 'PECSÉTEK TÖRVE — JÉGSUGÁR!',
      coffinBanished: 'A TÉL LÁNGRA KAPOTT!',
    },
    tutorial: {
      step1: 'Mozogj WASD / Nyilakkal. Kereplőzz (Bal klikk / J) az összeérő ritmusszikrákra!',
      step2: 'Rázd a Kolompot (Jobb klikk / K) a Busó társak közelében az Arany Kolomplánchoz!',
      step3: 'Gyújtsd meg a kő Tűzkosarakat Kolomppal vagy Tülökkel a köd elűzéséhez.',
      step4: 'Ha feltöltődött a Tülök, nyomj SPACE / L-t a Máglyánál egy gyógyító Napkitörésért!',
      skip: 'Értem',
    },
    draft: {
      heading: 'Válassz Busó Áldást',
      subheading: 'A mohácsi maszkfaragók fűzfa amuletteket adnak a következő felvonáshoz.',
      chooseHint: 'Kattints egy áldásra vagy nyomj 1, 2 vagy 3 gombot a választáshoz',
      actComplete: 'Felvonás Teljesítve',
    },
    pause: {
      heading: 'Farsang Megállítva',
      resume: 'Folytatás',
      restart: 'Újrakezdés',
      codex: 'Kulturális Kódex',
      quit: 'Főmenü',
      musicVolume: 'Népi Zene és Parázs',
      sfxVolume: 'Hangszerek és Effektek',
      reducedShake: 'Csökkentett Képernyőrázás',
      showBeatGuide: 'Dobritmus Segéd Mutatása',
      language: 'Nyelv / Language',
      difficulty: 'Nehézség',
    },
    controlsDialog: {
      heading: 'Játékszabályok — Busójárás',
      close: 'Vissza a Farsangba',
      moveLabel: 'Mozgás',
      moveKeys: 'W A S D vagy Nyilak · Shift a Bunda-ugráshoz',
      aimLabel: 'Célzás',
      aimKeys: 'Egérmutató (vagy billentyűzetes haladási irány)',
      rhythmTitle: 'Táltos-Dob és Ritmussáv',
      rhythmBody:
        'A háttérben folyamatosan szól a dob, gardon és cimbalom esztam üteme. Üss akkor, amikor a lenti borostyán szikrák a középső rombusznál találkoznak a REZONANCIÁÉRT (+55% erő, arany hullámok és extra máglyameleg)!',
      chainTitle: 'Kolomplánc és Kóló Körtánc',
      chainBody:
        'Rázd a Kolompot (Jobb klikk / K) Busó társak vagy égő Tűzkosarak közelében az Arany Kolomplánchoz! 10+ Kombónál vagy 3+ láncolásnál beindul a KÓLÓ KÖRTÁNC — a társaid izzó védőgyűrűt fonnak a Máglya köré!',
      brazierTitle: 'Máglya, Farsangi Fánk és Tavaszhozás',
      brazierBody:
        'Tartsd életben a Máglyát, gyújtsd meg a 3 Tűzkosarat, és vedd fel az elhullajtott Farsangi Fánkokat és Fűzfa hasábokat. Győzd le az 5 felvonást és A Tél Koporsóját a Tavaszi Virágzásért!',
    },
    codexDialog: {
      heading: 'Mohácsi Busójárás — Kulturális Kódex',
      subtitle: 'Valódi hagyományok Magyarország 1783 óta jegyzett, 6 napos télűző ünnepéből',
      inGameHeading: 'Szerepe a játékban',
      hearSound: 'Hangpróba',
      close: 'Kódex Bezárása',
    },
    endScreen: {
      victoryTitle: 'KISÜTÖTT A TAVASZ!',
      victorySubtitle: 'A Tél Koporsója lángra kapott a Duna partján — Mohács újra kivirágzott.',
      victoryQuote: '„El a téllel, jöjjön a tavasz!” — Hagyományos mohácsi rigmus',
      defeatTitle: 'A TÉL MARADT',
      defeatSubtitle: 'A Máglya parazsa kihűlt a februári fagy alatt.',
      defeatQuote: 'Szóljon hangosabban a kereplő holnap alkonyatkor — a csoport visszavár!',
      finalScore: 'Végső Pontszám',
      maxCombo: 'Max Kombó',
      perfectBeats: 'Rezonáns Ütések',
      rhythmAccuracy: 'Ritmus Pontosság',
      chainEchoes: 'Kolompláncok',
      spiritsBanished: 'Elűzött Szellemek',
      rank: 'Farsangi Rang',
      playAgain: 'Kampány Újra',
      tryEndless: 'Örök Farsang Mód',
      downloadKeepsake: 'Emléklap Letöltése (PNG)',
      keepsakeSaved: 'Emléklap Elmentve!',
      mainMenu: 'Főmenü',
      newBest: 'ÚJ REKORD!',
    },
    acts: {
      1: {
        title: 'Átkelés a Dunán',
        hungarianTitle: 'Crossing the Danube',
        subtitle:
          'A ladikok partot érnek a jégködben — ébreszd fel a főteret Kereplővel és Kolomppal!',
        tip: 'Üss az összeérő borostyán ritmusszikrákra az arany Rezonanciáért!',
      },
      2: {
        title: 'Alföldi Köd',
        hungarianTitle: 'Fog of the Great Plain',
        subtitle:
          'Sűrű dunai köd száll le, és láthatatlan Ködjárók lopakodnak a Máglya felé. Leplezd le őket Kolomppal!',
        tip: 'Rázd a Kolompot Busó társak és égő Tűzkosarak mellett a Kóló Körtánchoz!',
      },
      3: {
        title: 'Jégfal a Főtéren',
        hungarianTitle: 'The Frozen Rampart',
        subtitle:
          'Páncélos Jégőrök és Lángoltók nyomulnak fel a Duna-partról. Gyűjtsd be a Farsangi Fánkokat!',
        tip: 'Kerüld meg a Jégőrök pajzsát, vagy törd össze Rezonáns Kereplővel és Tülökkel!',
      },
      4: {
        title: 'Februári Szélvész',
        hungarianTitle: 'Howl of February',
        subtitle:
          'Hóvihar-űzők jeges széllökései próbálják kioltani a főtéri Tűzkosarakat.',
        tip: 'Figyeld a kék feltöltődési gyűrűt és gyújtsd újra az elaludt Tűzkosarakat!',
      },
      5: {
        title: 'A Tél Koporsója',
        hungarianTitle: 'The Coffin of Winter',
        subtitle:
          'Húshagyókeddi Finálé: törd meg a 3 Fagy-pecsétet, kerüld ki a II. fázis Jégsugarait és égesd el a Telet!',
        tip: 'Kolomppal tárd fel a rúnákat → Kereplővel törd meg → Shift-tel ugorj át a Jégsugáron!',
      },
    },
    blessings: {
      willow_mask: {
        name: 'Szarvas Fűzfa Busóálarc',
        subtitle: 'Horned Willow Mask',
        description:
          'Aranyozott kosszarvak. A Kereplő szélesebb hangkúpot lő +35% erővel és iker-csattintással.',
      },
      ferry_bell: {
        name: 'Révész Vaskolompja',
        subtitle: 'Ferryman’s Iron Bell',
        description:
          'Arany kolompöv. A Kolomp és Kolomplánc hatótávja +35%, sebzése +45% lesz.',
      },
      danube_tulok: {
        name: 'Dunai Tülök',
        subtitle: 'Danube War Horn',
        description:
          'A Tülök 40%-kal gyorsabban töltődik és minden fújása +18%-ot gyógyít a Máglyán.',
      },
      recruit_buso: {
        name: 'Busó Csoport Erősítés',
        subtitle: 'Summon Troupe Busó',
        description:
          'Egy új barátságos Busó társ érkezik a térre, erősítve a Kolompláncot és a Kóló Körtáncot.',
      },
      sheepskin_bunda: {
        name: 'Parázsszőtt Bunda',
        subtitle: 'Ember-Woven Bunda',
        description:
          '+16% mozgási sebesség, -35% ugrás újratöltés, és izzó parázsnyom vetődéskor.',
      },
      taltos_pulse: {
        name: 'Táltos Dobütés',
        subtitle: 'Táltos Heartbeat',
        description:
          '40%-kal tágabb Tökéletes Rezonancia ablak és dupla máglyameleg ütemes ütéseknél.',
      },
      brazier_ward: {
        name: 'Szent Tűzkosár Parázs',
        subtitle: 'Sacred Brazier Coals',
        description:
          'Azonnal meggyújtja mind a 3 Tűzkosarat, +25% Máglya meleg és pulzáló hőhullám.',
      },
      oak_ratchet: {
        name: 'Tölgyfa Kereplő',
        subtitle: 'Seasoned Oak Ratchet',
        description:
          '25%-kal gyorsabb Kereplő, amely egyetlen rezonáns ütéssel töri a jégpáncélt.',
      },
    },
    codexEntries: [
      {
        id: 'busojaras',
        title: 'Mohácsi Busójárás',
        hungarianTerm: 'UNESCO Világörökség (2009)',
        category: 'Élő Hagyomány',
        summary:
          'Magyarország legismertebb hatnapos télűző, tavaszköszöntő népszokása a Duna partján.',
        detail:
          'A mohácsi sokácok 1783 óta írásosan is dokumentált farsangi ünnepe Farsangvasárnaptól Húshagyókeddig tart. A busók ladikokkal kelnek át a jeges Dunán, ijesztő fűzfa maszkokban és zajkeltőkkel űzik a hideget, majd a Széchenyi téri óriási máglyán elégetik a telet jelképező koporsót.',
        gameLink:
          'Az 5 felvonásos kampány íve ezt a szertartást járja végig a fagyos téltől a napfényes tavaszig.',
      },
      {
        id: 'mask',
        title: 'Faragott Fűzfa Álarc és Bunda',
        hungarianTerm: 'Busóálarc és Suba',
        category: 'Népművészet',
        summary: 'Szarvakkal ékesített, kézzel faragott fűzfa maszkok és kifordított birkabőr bundák.',
        detail:
          'A mohácsi maszkfaragók puha fűzfából faragják a vörös-fekete festésű, kosszarvas álarcokat. A kifordított birkabőr bunda, a szalmával kitömött gatya és a bocskor együttesen félelmetes, télszellemeket elriasztó alakot teremt.',
        gameLink:
          'A felvonások közt választott áldások a Busó figurád álarcán és öltözetén is láthatóan megjelennek!',
      },
      {
        id: 'kereplo',
        title: 'A Kereplő',
        hungarianTerm: 'Kereplő',
        category: 'Zajkeltő Eszköz',
        summary: 'Fogaskerekes fa zajkeltő, amely éles, pattogó zakatolással töri meg a tél csendjét.',
        detail:
          'A busók egyik legfontosabb kelléke: a keményfa nyelv a fogazott tengelyen pörögve átható hangot ad, amely a néphit szerint elűzi a fagyot és a gonosz szellemeket.',
        gameLink:
          'Az elsődleges irányított hangkúpod (Bal klikk / J) — visszalöki a szellemeket és töri a jégpáncélt.',
        auditionId: 'kereplo',
      },
      {
        id: 'kolomp',
        title: 'A Vaskolomp',
        hungarianTerm: 'Kolomp',
        category: 'Zajkeltő Eszköz',
        summary: 'Derékra kötött nehéz vaskolompok, amelyek minden lépésre megkondulnak.',
        detail:
          'Amikor tucatnyi busó egyszerre táncol és ugrik a főtéren, a kolompok fémes zengése összekapcsolódik és messzire száll a Duna felett.',
        gameLink:
          '360°-os leleplező és láncolódó hullám (Jobb klikk / K) — felfedi a Ködjárókat és visszhangzik a társakon!',
        auditionId: 'kolomp',
      },
      {
        id: 'tulok',
        title: 'A Busó Tülök',
        hungarianTerm: 'Tülök / Kürt',
        category: 'Zajkeltő Eszköz',
        summary: 'Mély hangú szaru- vagy fakürt, amely a dunai átkelést és a felvonulást jelzi.',
        detail:
          'A tülök öblös hangja hívja össze a várost a máglyagyújtásra és jelzi a ladikok partra szállását a februári ködben.',
        gameLink:
          'Hatalmas basszus-lökéshullám (SPACE / L), amely kisöpri a teret és Napkitöréssel gyógyítja a Máglyát.',
        auditionId: 'tulok',
      },
      {
        id: 'maglya',
        title: 'A Főtéri Máglya',
        hungarianTerm: 'Máglya',
        category: 'Szertartás',
        summary: 'A mohácsi Széchenyi tér közepén lobogó hatalmas tűz, amely körül körtáncot járnak.',
        detail:
          'A máglya a visszatérő nap erejét jelképezi. Körülötte fonódik össze a sokác körtánc (kóló) és a zajkeltés, amíg a tél meg nem adja magát.',
        gameLink:
          'Az aréna élő középpontja — dinamikus árnyékot vet, fűzfa hasábbal táplálható és elolvasztja a havat!',
        auditionId: 'maglya',
      },
      {
        id: 'fank_kolo',
        title: 'Farsangi Fánk és a Kóló Körtánc',
        hungarianTerm: 'Farsangi Fánk és Kóló',
        category: 'Farsangi Lakoma és Tánc',
        summary: 'Sárgabaracklekváros szalagos fánk és a máglya körüli sokác körtánc.',
        detail:
          'Egyetlen magyar farsang sem teljes frissen sült, porcukros farsangi fánk és a tamburazenére járt fergeteges kóló körtánc nélkül, amely összeköti a közösséget a tél elűzésében.',
        gameLink:
          '10+ Kombónál vagy 3+ Kolompláncnál beindul a Kóló Körtánc védőgyűrű, a Fánkok pedig meleggel és Tülök-erővel töltenek!',
      },
      {
        id: 'koporso',
        title: 'A Tél Koporsója',
        hungarianTerm: 'Húshagyókeddi Finálé',
        category: 'Záró Szertartás',
        summary: 'A telet jelképező fakoporsó, amelyet a Dunára bocsátanak vagy a máglyán elégetnek.',
        detail:
          'A busójárás csúcspontja Húshagyókedden: a busók végighordozzák, majd vízre bocsátják vagy a hatalmas máglyára vetik a Tél Koporsóját, amivel hivatalosan is kezdetét veszi a tavasz.',
        gameLink:
          'Az V. felvonás kétfázisú főellensége — törd meg a 3 pecsétet, ugorj át a Jégsugarakon és égesd el a Telet!',
      },
    ],
  },
};
