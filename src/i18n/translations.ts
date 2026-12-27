export type Locale = 'en' | 'hu';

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
}

export interface Translations {
  langLabel: string;
  title: string;
  subtitle: string;
  tagline: string;
  unescoBadge: string;
  menu: {
    playCampaign: string;
    playEndless: string;
    codex: string;
    controls: string;
    settings: string;
    bestScore: string;
    soundOn: string;
    soundOff: string;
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
    troupeCount: string;
    pauseBtn: string;
    codexBtn: string;
    muteBtn: string;
    ready: string;
    beatHint: string;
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
    chainEchoes: string;
    spiritsBanished: string;
    rank: string;
    playAgain: string;
    tryEndless: string;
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
    tagline: 'Banish Winter with carved masks, roaring clappers, and the rhythm of the Danube bonfire.',
    unescoBadge: 'UNESCO Intangible Cultural Heritage · Mohács, Hungary',
    menu: {
      playCampaign: 'Begin the Carnival',
      playEndless: 'Endless Farsang',
      codex: 'Cultural Codex',
      controls: 'How to Play',
      settings: 'Settings',
      bestScore: 'Best Score',
      soundOn: 'Audio On',
      soundOff: 'Muted',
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
      troupeCount: 'Busó Troupe',
      pauseBtn: 'Pause',
      codexBtn: 'Codex',
      muteBtn: 'Audio',
      ready: 'READY',
      beatHint: 'Strike on the drum ring for Resonance!',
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
        desc: 'Swift invulnerable leap through winter gusts, leaving glowing embers.',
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
    },
    tutorial: {
      step1: 'Move with WASD/Arrows. Strike with Kereplő (Click / J) on the pulsing beat ring!',
      step2: 'Ring your Kolomp (Right-Click / K) near yellow Busó Allies to spark a Golden Bell Chain!',
      step3: 'Light cold Stone Braziers with Kolomp or Tülök to expand warmth across Mohács.',
      step4: 'When Tülök Spirit fills, press SPACE / L near the Bonfire for a Solar Flare!',
      skip: 'Got it',
    },
    draft: {
      heading: 'Carve a Busó Blessing',
      subheading: 'The village carvers offer willow-wood charms before the next ritual act.',
      chooseHint: 'Select one folk blessing to carry into the next act',
      actComplete: 'Act Cleared',
    },
    pause: {
      heading: 'Carnival Paused',
      resume: 'Resume Ritual',
      restart: 'Restart Run',
      codex: 'Cultural Codex',
      quit: 'Return to Square',
      musicVolume: 'Folk Rhythm & Flute',
      sfxVolume: 'Instruments & Fire SFX',
      reducedShake: 'Reduced Screen Shake',
      showBeatGuide: 'Show Drum Beat Ring',
      language: 'Language / Nyelv',
    },
    controlsDialog: {
      heading: 'How to Play — Busójárás',
      close: 'Back to Carnival',
      moveLabel: 'Movement',
      moveKeys: 'W A S D or Arrow Keys · Shift to Dash',
      aimLabel: 'Aim Direction',
      aimKeys: 'Mouse Cursor (or Movement Direction on keyboard)',
      rhythmTitle: 'Táltos-Dob Rhythm Resonance',
      rhythmBody:
        'A traditional Hungarian folk drum beats continuously. You can strike anytime, but timing Kereplő, Kolomp, or Tülök with the expanding amber beat ring triggers RESONANCE: wider shockwaves, +60% power, golden sparks, and bonfire heat!',
      chainTitle: 'Busó Troupe Bell Chains',
      chainBody:
        'Busójárás is a community roar. Ring your Kolomp (RMB / K) within reach of friendly Busó Allies or Lit Braziers — each one echoes your bell with a cascading golden shockwave across the plaza!',
      brazierTitle: 'Defend the Máglya & Melt Winter',
      brazierBody:
        'Keep the central Bonfire alive while lighting the 3 perimeter Stone Braziers. Every spirit banished melts Mohács snow toward 100% Spring Thaw until the Coffin of Winter rises from the Danube.',
    },
    codexDialog: {
      heading: 'Mohács Busójárás — Cultural Codex',
      subtitle: 'Real traditions from Hungary’s six-day winter-banishing carnival (est. 1783)',
      inGameHeading: 'In-Game Mechanic',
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
      chainEchoes: 'Troupe Chains',
      spiritsBanished: 'Spirits Banished',
      rank: 'Carnival Title',
      playAgain: 'Play Campaign Again',
      tryEndless: 'Enter Endless Farsang',
      mainMenu: 'Main Menu',
      newBest: 'NEW HIGH SCORE!',
    },
    acts: {
      1: {
        title: 'Crossing the Danube',
        hungarianTitle: 'Átkelés a Dunán',
        subtitle: 'Rowboats land through the ice mist — awaken the square with Kereplő & Kolomp.',
        tip: 'Strike on the amber drumbeat ring for golden Resonance waves!',
      },
      2: {
        title: 'Fog of the Great Plain',
        hungarianTitle: 'Alföldi Köd',
        subtitle: 'Cloaked Fog Stalkers creep toward the Máglya. Expose them with your Kolomp!',
        tip: 'Ring Kolomp (RMB / K) near Busó Allies to trigger cascading Bell Chains.',
      },
      3: {
        title: 'The Frozen Rampart',
        hungarianTitle: 'Jégfal a Főtéren',
        subtitle: 'Armored Glacier Wardens & Frost Snuffers march from the riverbank.',
        tip: 'Flank armored Wardens or shatter their frost shields with Resonant Kereplő & Tülök!',
      },
      4: {
        title: 'Howl of February',
        hungarianTitle: 'Februári Szélvész',
        subtitle: 'Blizzard Howlers conjure icy gales that snuff perimeter braziers.',
        tip: 'Relight extinguished Stone Braziers — lit braziers amplify your Bell Chains!',
      },
      5: {
        title: 'The Coffin of Winter',
        hungarianTitle: 'A Tél Koporsója',
        subtitle: 'Shrove Tuesday Climax: shatter its 3 Frost Seals and cast Winter into the flames!',
        tip: 'Ring Kolomp to expose sealed runes, shatter them with Kereplő, then blast with Tülök!',
      },
    },
    blessings: {
      willow_mask: {
        name: 'Horned Willow Mask',
        subtitle: 'Fűzfa Busóálarc',
        description: 'Kereplő fires a wider sonic fan with +35% power and an extra twin-clack echo.',
      },
      ferry_bell: {
        name: 'Ferryman’s Iron Bell',
        subtitle: 'Révész Kolompja',
        description: 'Kolomp & Troupe Chain radius +35%, and Bell Chains deal +45% resonant damage.',
      },
      danube_tulok: {
        name: 'Danube War Horn',
        subtitle: 'Dunai Tülök',
        description: 'Tülök charges 40% faster and unleashes a +18% Bonfire Solar Flare heal every blast.',
      },
      recruit_buso: {
        name: 'Summon Troupe Busó',
        subtitle: 'Busó Csoport Erősítés',
        description: 'A new friendly Busó Ally joins the square to guard and amplify your Bell Chains.',
      },
      sheepskin_bunda: {
        name: 'Ember-Woven Bunda',
        subtitle: 'Parázsszőtt Bunda',
        description: 'Movement speed +16%, Dash cooldown -35%, and dashing leaves a burning ember trail.',
      },
      taltos_pulse: {
        name: 'Táltos Heartbeat',
        subtitle: 'Táltos Dobütés',
        description: 'Widens the Perfect Resonance timing window by 40% and doubles Resonance warmth gain.',
      },
      brazier_ward: {
        name: 'Sacred Brazier Coals',
        subtitle: 'Szent Tűzkosár',
        description: 'Immediately lights all 3 Stone Braziers, heals the Máglya by 25%, and braziers pulse heat.',
      },
      oak_ratchet: {
        name: 'Seasoned Oak Ratchet',
        subtitle: 'Tölgyfa Kereplő',
        description: 'Kereplő cooldown -25% and shatters Glacier Warden armor in a single resonant strike.',
      },
    },
    codexEntries: [
      {
        id: 'busojaras',
        title: 'Busójárás of Mohács',
        hungarianTerm: 'Mohácsi Busójárás',
        category: 'UNESCO Heritage (2009)',
        summary: 'Hungary’s oldest and most dramatic six-day winter-banishing carnival along the Danube.',
        detail:
          'Celebrated every February during Farsang (ending on Shrove Tuesday, Húshagyókedd) in the southern Danube town of Mohács, Busójárás originates with the local Šokci community. Hundreds of masked Busós row across the icy Danube in wooden boats, parade through town making thunderous noise, and burn a symbolic winter effigy on a giant bonfire in Széchenyi Square to welcome spring.',
        gameLink: 'Forms the core 5-Act campaign arc, transforming frozen Mohács Square into blooming spring.',
      },
      {
        id: 'mask',
        title: 'Carved Willow Masks & Bunda',
        hungarianTerm: 'Busóálarc és Suba / Bunda',
        category: 'Folk Craft',
        summary: 'Hand-carved horned willow masks paired with inside-out sheepskin coats.',
        detail:
          'Master folk carvers sculpt each mask from soft willow wood, traditionally stained with deep crimson, soot black, and ochre, crowned with ram or bull horns. Combined with thick reversed sheepskin coats (bunda), straw-stuffed trousers, and leather sandals (bocskor), the fearsome guise was designed to terrify lingering winter spirits.',
        gameLink: 'Each Act rewards you with carved folk Mask & Bunda blessings that transform your abilities.',
      },
      {
        id: 'kereplo',
        title: 'The Wooden Clapper',
        hungarianTerm: 'Kereplő',
        category: 'Acoustic Instrument',
        summary: 'Spinning wooden cog-ratchet producing a sharp, crack-like wooden roar.',
        detail:
          'Carried in hand by almost every Busó, the kereplő spins a hardwood tongue over a notched gearwheel to unleash rapid, crackling bursts of sound. Folk belief holds that crisp wooden noise fractures the silence and grip of frost.',
        gameLink: 'Your primary directional acoustic cone (LMB / J) — fast knockback and cracks ice armor.',
      },
      {
        id: 'kolomp',
        title: 'Iron Cowbells',
        hungarianTerm: 'Kolomp',
        category: 'Acoustic Instrument',
        summary: 'Heavy wrought-iron bells belted around the waist that ring with every stride.',
        detail:
          'Busós wear ropes of heavy iron kolomps strapped across their sheepskin coats. When dozens of Busós leap and dance together in the town square, the overlapping metallic resonance rolls like thunder over the riverbanks.',
        gameLink: '360° reveal & chain wave (RMB / K) — exposes Fog Stalkers and cascades between nearby Busó Allies!',
      },
      {
        id: 'tulok',
        title: 'The Busó War Horn',
        hungarianTerm: 'Tülök / Kürt',
        category: 'Acoustic Instrument',
        summary: 'Long carved wooden or animal-horn trumpet sounded during the Danube crossing.',
        detail:
          'As Busó ferries push off from the eastern bank of the Danube, deep blasts from curved tülök horns signal the carnival’s arrival across the winter water, rallying the whole town to gather around the bonfire.',
        gameLink: 'High-impact bass shockwave (Space / L) that clears swarms and ignites a healing Solar Flare at the Máglya.',
      },
      {
        id: 'maglya',
        title: 'The Square Bonfire',
        hungarianTerm: 'Máglya',
        category: 'Sacred Ritual',
        summary: 'The towering centerpiece fire on Széchenyi Square where crowds dance in circles.',
        detail:
          'On Carnival Sunday and Shrove Tuesday dusk, townsfolk and Busós circle a massive timber bonfire in Mohács’s main square. The fire symbolizes the returning sun reclaiming earth from February’s cold grip.',
        gameLink: 'The living heart of the arena — protect its warmth, fuel it with resonant beats, and watch it thaw the snow.',
      },
      {
        id: 'koporso',
        title: 'The Coffin of Winter',
        hungarianTerm: 'A Tél Koporsója',
        category: 'Finale Ritual',
        summary: 'A ceremonial wooden coffin launched onto the Danube or burned to seal Winter’s defeat.',
        detail:
          'At the climax of Busójárás, a symbolic wooden coffin representing Winter is paraded through Mohács, set afloat on the Danube or committed to the main square bonfire amid deafening cheers, bells, and traditional tamburica music — officially heralding spring.',
        gameLink: 'Act V’s climactic Boss — break its 3 Frost Seals with resonant acoustic combos to trigger the Spring Bloom!',
      },
    ],
  },
  hu: {
    langLabel: 'HU / EN',
    title: 'BUSÓJÁRÁS',
    subtitle: 'Mohács Visszhangja',
    tagline: 'Űzd el a Telet faragott maszkokkal, zúgó kereplőkkel és a dunai máglya ritmusával!',
    unescoBadge: 'UNESCO Szellemi Kulturális Örökség · Mohács, Magyarország',
    menu: {
      playCampaign: 'Farsang Indítása',
      playEndless: 'Örök Farsang',
      codex: 'Kulturális Kódex',
      controls: 'Játékszabályok',
      settings: 'Beállítások',
      bestScore: 'Legjobb Pontszám',
      soundOn: 'Hang Be',
      soundOff: 'Némítva',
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
      troupeCount: 'Busó Csoport',
      pauseBtn: 'Szünet',
      codexBtn: 'Kódex',
      muteBtn: 'Hang',
      ready: 'KÉSZ',
      beatHint: 'Üss a dobgyűrű ritmusára a Rezonanciáért!',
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
        desc: 'Gyors, sebezhetetlen vetődés a szélvészben, izzó parázsnyommal.',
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
    },
    tutorial: {
      step1: 'Mozogj WASD / Nyilakkal. Kereplőzz (Bal klikk / J) a pulzáló dobgyűrű ütemére!',
      step2: 'Rázd a Kolompot (Jobb klikk / K) a Busó társak közelében az Arany Kolomplánchoz!',
      step3: 'Gyújtsd meg a kő Tűzkosarakat Kolomppal vagy Tülökkel, hogy terjedjen a meleg.',
      step4: 'Ha feltöltődött a Tülök, nyomj SPACE / L-t a Máglyánál egy gyógyító Napkitörésért!',
      skip: 'Értem',
    },
    draft: {
      heading: 'Válassz Busó Áldást',
      subheading: 'A mohácsi maszkfaragók fűzfa amuletteket adnak a következő felvonáshoz.',
      chooseHint: 'Válassz egy népi fejlesztést a következő felvonásra',
      actComplete: 'Felvonás Teljesítve',
    },
    pause: {
      heading: 'Farsang Megállítva',
      resume: 'Folytatás',
      restart: 'Újrakezdés',
      codex: 'Kulturális Kódex',
      quit: 'Főmenü',
      musicVolume: 'Népi Ritmus és Furulya',
      sfxVolume: 'Hangszerek és Tűz',
      reducedShake: 'Csökkentett Képernyőrázás',
      showBeatGuide: 'Dobritmus Gyűrű Mutatása',
      language: 'Nyelv / Language',
    },
    controlsDialog: {
      heading: 'Játékszabályok — Busójárás',
      close: 'Vissza a Farsangba',
      moveLabel: 'Mozgás',
      moveKeys: 'W A S D vagy Nyilak · Shift a Bunda-ugráshoz',
      aimLabel: 'Célzás',
      aimKeys: 'Egérmutató (vagy billentyűzetes haladási irány)',
      rhythmTitle: 'Táltos-Dob Ritmus Rezonancia',
      rhythmBody:
        'A háttérben folyamatosan szól a hagyományos magyar dob és gardon üteme. Bármikor támadhatsz, de ha a pulzáló borostyán dobgyűrűre ütsz, REZONANCIÁT váltasz ki: nagyobb hanghullám, +60% erő, arany szikrák és extra máglyameleg!',
      chainTitle: 'Busó Csoport Kolomplánc',
      chainBody:
        'A busójárás közös zajkeltés! Ha a Kolompot (Jobb klikk / K) barátságos Busó társak vagy égő Tűzkosarak közelében szólaltatod meg, ők is visszhangozzák a hangot, láncreakciót indítva a főtéren!',
      brazierTitle: 'Védd a Máglyát és Olvaszd el a Telet',
      brazierBody:
        'Tartsd életben a főtéri Máglyát és gyújtsd meg a 3 Tűzkosarat. Minden elűzött télszellem közelebb visz a 100%-os Tavaszi Olvadáshoz, amíg a Dunából elő nem tör A Tél Koporsója.',
    },
    codexDialog: {
      heading: 'Mohácsi Busójárás — Kulturális Kódex',
      subtitle: 'Valódi hagyományok Magyarország 1783 óta jegyzett, 6 napos télűző ünnepéből',
      inGameHeading: 'Szerepe a játékban',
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
      chainEchoes: 'Kolompláncok',
      spiritsBanished: 'Elűzött Szellemek',
      rank: 'Farsangi Rang',
      playAgain: 'Kampány Újra',
      tryEndless: 'Örök Farsang Mód',
      mainMenu: 'Főmenü',
      newBest: 'ÚJ REKORD!',
    },
    acts: {
      1: {
        title: 'Átkelés a Dunán',
        hungarianTitle: 'Crossing the Danube',
        subtitle: 'A ladikok partot érnek a jégködben — ébreszd fel a főteret Kereplővel és Kolomppal!',
        tip: 'Üss a borostyán dobgyűrű ritmusára az arany Rezonancia hullámokért!',
      },
      2: {
        title: 'Alföldi Köd',
        hungarianTitle: 'Fog of the Great Plain',
        subtitle: 'Láthatatlan Ködjárók lopakodnak a Máglya felé. Leplezd le őket a Kolomppal!',
        tip: 'Rázd a Kolompot (Jobb klikk / K) Busó társak mellett az Arany Kolomplánchoz.',
      },
      3: {
        title: 'Jégfal a Főtéren',
        hungarianTitle: 'The Frozen Rampart',
        subtitle: 'Páncélos Jégőrök és Lángoltók nyomulnak fel a Duna-partról.',
        tip: 'Kerüld meg a Jégőrök pajzsát, vagy törd össze Rezonáns Kereplővel és Tülökkel!',
      },
      4: {
        title: 'Februári Szélvész',
        hungarianTitle: 'Howl of February',
        subtitle: 'Hóvihar-űzők jeges széllökései próbálják kioltani a főtéri Tűzkosarakat.',
        tip: 'Gyújtsd újra az elaludt Tűzkosarakat — felerősítik a Kolompláncaidat!',
      },
      5: {
        title: 'A Tél Koporsója',
        hungarianTitle: 'The Coffin of Winter',
        subtitle: 'Húshagyókeddi Finálé: törd meg a 3 Fagy-pecsétet és űzd lángba a Telet!',
        tip: 'Kolomppal tárd fel a rúnákat, Kereplővel törd meg őket, Tülökkel pedig taszítsd vissza!',
      },
    },
    blessings: {
      willow_mask: {
        name: 'Szarvas Fűzfa Busóálarc',
        subtitle: 'Horned Willow Mask',
        description: 'A Kereplő szélesebb hangkúpot lő +35% erővel és egy extra iker-csattintással.',
      },
      ferry_bell: {
        name: 'Révész Vaskolompja',
        subtitle: 'Ferryman’s Iron Bell',
        description: 'A Kolomp és a Kolomplánc hatótávja +35%, sebzése pedig +45% lesz.',
      },
      danube_tulok: {
        name: 'Dunai Tülök',
        subtitle: 'Danube War Horn',
        description: 'A Tülök 40%-kal gyorsabban töltődik és minden fújása +18%-ot gyógyít a Máglyán.',
      },
      recruit_buso: {
        name: 'Busó Csoport Erősítés',
        subtitle: 'Summon Troupe Busó',
        description: 'Egy új barátságos Busó társ érkezik a térre, aki erősíti a Kolompláncokat.',
      },
      sheepskin_bunda: {
        name: 'Parázsszőtt Bunda',
        subtitle: 'Ember-Woven Bunda',
        description: '+16% mozgási sebesség, -35% ugrás újratöltés, és izzó parázsnyom vetődéskor.',
      },
      taltos_pulse: {
        name: 'Táltos Dobütés',
        subtitle: 'Táltos Heartbeat',
        description: '40%-kal tágabb Tökéletes Rezonancia ablak és dupla máglyameleg ütemes ütéseknél.',
      },
      brazier_ward: {
        name: 'Szent Tűzkosár Parázs',
        subtitle: 'Sacred Brazier Coals',
        description: 'Azonnal meggyújtja mind a 3 Tűzkosarat, +25% Máglya meleg és pulzáló hőhullám.',
      },
      oak_ratchet: {
        name: 'Tölgyfa Kereplő',
        subtitle: 'Seasoned Oak Ratchet',
        description: '25%-kal gyorsabb Kereplő, amely egyetlen rezonáns ütéssel töri a jégpáncélt.',
      },
    },
    codexEntries: [
      {
        id: 'busojaras',
        title: 'Mohácsi Busójárás',
        hungarianTerm: 'UNESCO Világörökség (2009)',
        category: 'Élő Hagyomány',
        summary: 'Magyarország legismertebb hatnapos télűző, tavaszköszöntő népszokása a Duna partján.',
        detail:
          'A mohácsi sokácok 1783 óta írásosan is dokumentált farsangi ünnepe Farsangvasárnaptól Húshagyókeddig tart. A busók ladikokkal kelnek át a jeges Dunán, ijesztő fűzfa maszkokban és zajkeltőkkel űzik a hideget, majd a Széchenyi téri óriási máglyán elégetik a telet jelképező koporsót.',
        gameLink: 'A 5 felvonásos kampány íve ezt a szertartást járja végig a fagyos téltől a tavaszi kivirágzásig.',
      },
      {
        id: 'mask',
        title: 'Faragott Fűzfa Álarc és Bunda',
        hungarianTerm: 'Busóálarc és Suba',
        category: 'Népművészet',
        summary: 'Szarvakkal ékesített, kézzel faragott fűzfa maszkok és kifordított birkabőr bundák.',
        detail:
          'A mohácsi maszkfaragók puha fűzfából faragják a vörös-fekete festésű, kosszarvas álarcokat. A kifordított birkabőr bunda, a szalmával kitömött gatya és a bocskor együttesen félelmetes, télszellemeket elriasztó alakot teremt.',
        gameLink: 'A felvonások között különböző népi álarc- és bunda-áldásokat választhatsz.',
      },
      {
        id: 'kereplo',
        title: 'A Kereplő',
        hungarianTerm: 'Kereplő',
        category: 'Zajkeltő Eszköz',
        summary: 'Fogaskerekes fa zajkeltő, amely éles, pattogó zakatolással töri meg a tél csendjét.',
        detail:
          'A busók egyik legfontosabb kelléke: a keményfa nyelv a fogazott tengelyen pörögve átható hangot ad, amely a néphit szerint elűzi a fagyot és a gonosz szellemeket.',
        gameLink: 'Az elsődleges irányított hangkúpod (Bal klikk / J) — visszalöki a szellemeket és töri a jégpáncélt.',
      },
      {
        id: 'kolomp',
        title: 'A Vaskolomp',
        hungarianTerm: 'Kolomp',
        category: 'Zajkeltő Eszköz',
        summary: 'Derékra kötött nehéz vaskolompok, amelyek minden lépésre megkondulnak.',
        detail:
          'Amikor tucatnyi busó egyszerre táncol és ugrik a főtéren, a kolompok fémes zengése összekapcsolódik és messzire száll a Duna felett.',
        gameLink: '360°-os leleplező és láncolódó hullám (Jobb klikk / K) — felfedi a Ködjárókat és visszhangzik a társakon!',
      },
      {
        id: 'tulok',
        title: 'A Busó Tülök',
        hungarianTerm: 'Tülök / Kürt',
        category: 'Zajkeltő Eszköz',
        summary: 'Mély hangú szaru- vagy fakürt, amely a dunai átkelést és a felvonulást jelzi.',
        detail:
          'A tülök öblös hangja hívja össze a várost a máglyagyújtásra és jelzi a ladikok partra szállását a februári ködben.',
        gameLink: 'Hatalmas basszus-lökéshullám (SPACE / L), amely kisöpri a teret és Napkitöréssel gyógyítja a Máglyát.',
      },
      {
        id: 'maglya',
        title: 'A Főtéri Máglya',
        hungarianTerm: 'Máglya',
        category: 'Szertartás',
        summary: 'A mohácsi Széchenyi tér közepén lobogó hatalmas tűz, amely körül körtáncot járnak.',
        detail:
          'A máglya a visszatérő nap erejét jelképezi. Körülötte fonódik össze a sokác körtánc (kóló) és a zajkeltés, amíg a tél meg nem adja magát.',
        gameLink: 'Az aréna élő középpontja — védd a melegét, tápláld ütemes zenével és olvaszd el vele a havat!',
      },
      {
        id: 'koporso',
        title: 'A Tél Koporsója',
        hungarianTerm: 'Húshagyókeddi Finálé',
        category: 'Záró Szertartás',
        summary: 'A telet jelképező fakoporsó, amelyet a Dunára bocsátanak vagy a máglyán elégetnek.',
        detail:
          'A busójárás csúcspontja Húshagyókedden: a busók végighordozzák, majd vízre bocsátják vagy a hatalmas máglyára vetik a Tél Koporsóját, amivel hivatalosan is kezdetét veszi a tavasz.',
        gameLink: 'Az V. felvonás főellensége — törd meg a 3 Fagy-pecsétjét rezonáns kombókkal a Tavaszi Virágzásért!',
      },
    ],
  },
};
