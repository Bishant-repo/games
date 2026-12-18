/**
 * NEPALI ARCADE — Authoritative Game & Category Registry
 * Defines all 15 independently playable original games and 4 cultural categories.
 */
(function (global) {
  'use strict';

  const CATEGORIES = [
    {
      id: 'himalayan-adventure',
      index: '01',
      name: 'Himalayan Adventure',
      shortName: 'Himalayas',
      url: '/category/himalayan-adventure/',
      tagline: 'High-altitude endurance, whitewater gorges, and alpine trails.',
      description: 'Race across suspension bridges, conquer Everest ridges, steer through Trishuli whitewater, and photograph hidden Annapurna landmarks.'
    },
    {
      id: 'kathmandu-city',
      index: '02',
      name: 'Kathmandu & City',
      shortName: 'Kathmandu',
      url: '/category/kathmandu-city/',
      tagline: 'Bustling Ring Road avenues, steaming momo kitchens, and historic bazaars.',
      description: 'Master city traffic, craft piping-hot momos under pressure, explore heritage Newari courtyards, and grow an Asan Bazaar empire.'
    },
    {
      id: 'culture-festivals',
      index: '03',
      name: 'Culture & Festivals',
      shortName: 'Festivals',
      url: '/category/culture-festivals/',
      tagline: 'Autumn Dashain skies, glowing Tihar lamps, and resonant Madal rhythms.',
      description: 'Duel kites above terracotta roofs, illuminate rangoli courtyards, lock into authentic Madal percussion, and leap across Indra Jatra streets.'
    },
    {
      id: 'traditional-games',
      index: '04',
      name: 'Traditional Games',
      shortName: 'Traditional',
      url: '/category/traditional-games/',
      tagline: 'Timeless Nepali board strategy and beloved hillside pastimes.',
      description: 'Outsmart tigers in Bagh-Chal Arena, sink the Queen in Carrom Nepal, and launch the wooden biyo across terraced hills in Dandi Biyo Legends.'
    }
  ];

  const GAMES = [
    {
      id: 'himalayan-rush',
      number: '01',
      title: 'Himalayan Rush',
      category: 'himalayan-adventure',
      categoryLabel: 'Himalayan Adventure',
      genre: 'Endless Runner',
      difficulty: 'Medium',
      featured: true,
      flagship: true,
      isNew: true,
      cover: '/assets/images/games/himalayan-rush.webp',
      url: '/games/himalayan-rush/',
      script: '/games/himalayan-rush/game.js',
      tagline: 'Outrun alpine storms across cliffs, pine forests, and swaying suspension bridges.',
      description: 'Sprint across breathtaking multi-layered Himalayan ridges as speed rises and altitude shifts from pine valleys to high glacier storms. Leap ravines, slide beneath timber beams, dodge falling boulders, survive avalanche waves, and unlock new Nepali runners and mountain trails.',
      controlsDesktop: 'Space / Up / W to Jump (double-tap for agile hop) · Down / S to Slide · P to Pause',
      controlsMobile: 'Tap upper screen or Jump button to leap · Swipe down or Slide button to duck',
      tips: 'Watch the weather banner: when Avalanche Warnings flash, stay near mid-air rhythm to clear rolling boulders.',
      scoreUnit: 'pts'
    },
    {
      id: 'everest-summit',
      number: '02',
      title: 'Everest: Summit Quest',
      category: 'himalayan-adventure',
      categoryLabel: 'Himalayan Adventure',
      genre: 'Survival Climbing',
      difficulty: 'Hard',
      featured: true,
      isNew: true,
      cover: '/assets/images/games/everest-summit.webp',
      url: '/games/everest-summit/',
      script: '/games/everest-summit/game.js',
      tagline: 'Chart your ascent from Base Camp to 8,849m while balancing oxygen, warmth, and supplies.',
      description: 'A strategic high-altitude climbing adventure across five iconic expedition camps. Choose safer ridges or steep icefall shortcuts, monitor oxygen, stamina, and core warmth against shifting mountain weather, and make smart camp decisions to reach the summit at dawn. (Arcade fictional experience.)',
      controlsDesktop: 'Click action panels or press 1-5 hotkeys (Climb, Safe Route, Rest, Eat, Oxygen) · P to Pause',
      controlsMobile: 'Tap route and supply action cards directly on screen',
      tips: 'Never push into the Death Zone above Camp III with low warmth or empty oxygen cylinders.',
      scoreUnit: 'pts'
    },
    {
      id: 'trishuli-rapids',
      number: '03',
      title: 'Trishuli Rapids',
      category: 'himalayan-adventure',
      categoryLabel: 'Himalayan Adventure',
      genre: 'River Rafting Arcade',
      difficulty: 'Medium',
      featured: false,
      isNew: true,
      requiresPhaser: true,
      cover: '/assets/images/games/trishuli-rapids.webp',
      url: '/games/trishuli-rapids/',
      script: '/games/trishuli-rapids/game.js',
      tagline: 'Carve through churning turquoise rapids, granite boulders, and swirling whirlpools.',
      description: 'Powered by locally bundled Phaser 3 physics! Pilot an expedition raft down Nepal\'s legendary Trishuli gorge. Fight cross-currents, weave through narrow canyon gates, escape pulling whirlpools, and collect floating prayer tokens as the river escalates from Class I to Class V.',
      controlsDesktop: 'Arrow Keys / WASD to paddle & steer · Space for Paddle Surge',
      controlsMobile: 'On-screen Left / Right / Surge paddle buttons or touch-drag',
      tips: 'Use Paddle Surge right before whirlpools to break out of their rotational pull.',
      scoreUnit: 'pts'
    },
    {
      id: 'trekking-trails',
      number: '04',
      title: 'Trekking Trails Nepal',
      category: 'himalayan-adventure',
      categoryLabel: 'Himalayan Adventure',
      genre: 'Exploration Adventure',
      difficulty: 'Easy',
      featured: false,
      isNew: false,
      cover: '/assets/images/games/trekking-trails.webp',
      url: '/games/trekking-trails/',
      script: '/games/trekking-trails/game.js',
      tagline: 'Wander Annapurna villages, photograph rare landmarks, and uncover trail relics.',
      description: 'Explore three handcrafted Himalayan regions—Rhododendron Forest, Ghandruk Stone Village, and Poon Hill Dawn Ridge. Cross suspension bridges, avoid rockslide hazards, discover hidden cultural relics, and fill your Trekker\'s Field Journal.',
      controlsDesktop: 'WASD / Arrow Keys to explore · Space / E to Photograph Landmark or Collect Relic',
      controlsMobile: 'Virtual D-Pad buttons + Capture / Inspect button',
      tips: 'Follow stone cairns and prayer flags—they often lead toward hidden viewpoints and golden relics.',
      scoreUnit: 'pts'
    },
    {
      id: 'kathmandu-traffic',
      number: '05',
      title: 'Kathmandu Traffic',
      category: 'kathmandu-city',
      categoryLabel: 'Kathmandu & City',
      genre: 'Arcade Driving',
      difficulty: 'Medium',
      featured: true,
      isNew: true,
      cover: '/assets/images/games/kathmandu-traffic.webp',
      url: '/games/kathmandu-traffic/',
      script: '/games/kathmandu-traffic/game.js',
      tagline: 'Weave through buses, taxis, and motorbikes to deliver passengers across the Valley.',
      description: 'Take the wheel through vibrant stylized Kathmandu avenues lined with temples and bustling shops. Pick up waiting passengers, race against the fare clock and fuel gauge, dodge microbuses and roadblocks, chain delivery combos, and unlock iconic Nepali vehicles.',
      controlsDesktop: 'Left / Right (A/D) to steer lanes · Up / Down (W/S) to accelerate / brake · Space to Honk boost',
      controlsMobile: 'Left / Right / Boost / Brake touch controls',
      tips: 'Pull smoothly into glowing green Passenger Zones and golden Drop-Off zones to refill fuel and time.',
      scoreUnit: 'NPR'
    },
    {
      id: 'kathmandu-explorer',
      number: '06',
      title: 'Kathmandu Explorer',
      category: 'kathmandu-city',
      categoryLabel: 'Kathmandu & City',
      genre: 'Hidden-Object & Puzzle',
      difficulty: 'Easy',
      featured: false,
      isNew: false,
      cover: '/assets/images/games/kathmandu-explorer.webp',
      url: '/games/kathmandu-explorer/',
      script: '/games/kathmandu-explorer/game.js',
      tagline: 'Uncover hidden heritage treasures across Durbar, Patan, and Bhaktapur courtyards.',
      description: 'Inspect richly illustrated Kathmandu Valley courtyards inspired by Durbar Square, Patan\'s bronze ateliers, and Bhaktapur\'s pottery plazas. Locate hidden handcrafted artifacts, learn their stories, and unlock the next courtyard by solving an ancient Mandala Lock puzzle.',
      controlsDesktop: 'Mouse click to inspect & collect artifacts · H for subtle Hint shimmer',
      controlsMobile: 'Tap directly on hidden artifacts and mandala puzzle tiles',
      tips: 'Accurate streaks without mis-clicks build your Heritage Multiplier rapidly.',
      scoreUnit: 'pts'
    },
    {
      id: 'momo-master',
      number: '07',
      title: 'Momo Master',
      category: 'kathmandu-city',
      categoryLabel: 'Kathmandu & City',
      genre: 'Cooking Time-Management',
      difficulty: 'Medium',
      featured: true,
      isNew: true,
      cover: '/assets/images/games/momo-master.webp',
      url: '/games/momo-master/',
      script: '/games/momo-master/game.js',
      tagline: 'Roll dough, pleat fillings, steam or fry to perfection, and serve hungry Kathmandu diners.',
      description: 'Run the busiest momo corner in town! Knead and roll wrappers, spoon Veg, Chicken, or Buff-style fillings, fold dumplings, choose Steamed, Fried, or spicy Jhol broth, and plate orders before customer patience runs out. Spend tips on kitchen upgrades between shifts.',
      controlsDesktop: 'Click kitchen stations or use Keys 1-7 to prep, cook, and serve orders',
      controlsMobile: 'Tap stations in sequence: Dough -> Filling -> Cooker -> Customer Ticket',
      tips: 'Start a second batch in the steamer while your current order cooks to maintain 5x combo tips.',
      scoreUnit: 'pts'
    },
    {
      id: 'bazaar-boss',
      number: '08',
      title: 'Bazaar Boss',
      category: 'kathmandu-city',
      categoryLabel: 'Kathmandu & City',
      genre: 'Business Simulation',
      difficulty: 'Medium',
      featured: false,
      isNew: false,
      cover: '/assets/images/games/bazaar-boss.webp',
      url: '/games/bazaar-boss/',
      script: '/games/bazaar-boss/game.js',
      tagline: 'Stock rare Nepali crafts, haggle with sharp shoppers, and expand your Asan Bazaar stall.',
      description: 'Build a thriving Kathmandu marketplace business over escalating market days. Buy Ilam Tea, Spices, Pashmina Shawls, and Singing Bowls from wholesalers, react to Tourist Season or Festival Demand spikes, negotiate prices with live customer mood meters, and upgrade your shops.',
      controlsDesktop: 'Click to restock inventory, set prices, haggle offers, and unlock shop upgrades',
      controlsMobile: 'Touch-friendly shop tabs, slider pricing, and quick negotiation buttons',
      tips: 'Buy heavily when wholesale prices dip before a Festival Rush day for huge profit margins.',
      scoreUnit: 'NPR'
    },
    {
      id: 'dashain-kite',
      number: '09',
      title: 'Dashain Kite Battle',
      category: 'culture-festivals',
      categoryLabel: 'Culture & Festivals',
      genre: 'Physics Kite Arcade',
      difficulty: 'Medium',
      featured: false,
      isNew: true,
      cover: '/assets/images/games/dashain-kite.webp',
      url: '/games/dashain-kite/',
      script: '/games/dashain-kite/game.js',
      tagline: 'Ride autumn gusts above Kathmandu rooftops and outmaneuver rival kites in Changa Chet duels.',
      description: 'Soar into golden Dashain skies! Read live wind direction and gusts, pull or release your wooden lattu spool to balance string tension, dodge swooping birds and antennae, and cross rival kite strings at superior tension to claim Changa Chet victories and unlock ornate kite designs.',
      controlsDesktop: 'Arrow Keys / WASD to steer kite · Space (Hold) to Pull / Tighten String · Shift to Release Slack',
      controlsMobile: 'Touch-drag sky direction + Pull / Slack buttons',
      tips: 'Tighten your string right as your line intersects a rival kite to win the tension clash cleanly.',
      scoreUnit: 'pts'
    },
    {
      id: 'tihar-lights',
      number: '10',
      title: 'Tihar Lights',
      category: 'culture-festivals',
      categoryLabel: 'Culture & Festivals',
      genre: 'Creative Decoration Puzzle',
      difficulty: 'Easy',
      featured: false,
      isNew: false,
      cover: '/assets/images/games/tihar-lights.svg',
      url: '/games/tihar-lights/',
      script: '/games/tihar-lights/game.js',
      tagline: 'Design symmetrical marigold rangolis and ignite glowing clay diyos across festive homes.',
      description: 'Celebrate the Festival of Lights across six warm handcrafted puzzle levels. Match symmetrical marigold, crimson, gold, and turquoise petals to complete intricate rangoli mandalas, then rotate light-paths to illuminate every brass oil lamp around the courtyard.',
      controlsDesktop: 'Click palette colors & Rangoli petals · Click lamp tiles to ignite and rotate light paths',
      controlsMobile: 'Tap petal swatches and courtyard tiles directly',
      tips: 'Enable Symmetry Mode clues by matching opposite outer rings first before filling inner petals.',
      scoreUnit: 'pts'
    },
    {
      id: 'madal-rhythm',
      number: '11',
      title: 'Madal Rhythm',
      category: 'culture-festivals',
      categoryLabel: 'Culture & Festivals',
      genre: 'Music Rhythm Arcade',
      difficulty: 'Hard',
      featured: false,
      isNew: true,
      cover: '/assets/images/games/madal-rhythm.svg',
      url: '/games/madal-rhythm/',
      script: '/games/madal-rhythm/game.js',
      tagline: 'Strike authentic Madal drum patterns synced to original Nepali pentatonic compositions.',
      description: 'Lock into three original Web Audio rhythmic tracks—Resham Pulse, Himalayan Folk Beat, and Jhyaure Storm. Hit Dhin, Tang, Kha, and Na beats on the glowing strike line for Perfect timing ratings, massive combos, and authentic Bansuri + Madal harmonies.',
      controlsDesktop: 'D, F, J, K keys (or Left, Down, Up, Right arrows) for the 4 Madal lanes',
      controlsMobile: '4 large responsive drum strike pads at the bottom of the stage',
      tips: 'Listen to the steady bass Dhin pulse on Lane 1—it anchors every syncopated folk riff.',
      scoreUnit: 'pts'
    },
    {
      id: 'lakhe-guardian',
      number: '12',
      title: 'Lakhe Guardian',
      category: 'culture-festivals',
      categoryLabel: 'Culture & Festivals',
      genre: '2D Action Platformer',
      difficulty: 'Hard',
      featured: false,
      isNew: false,
      cover: '/assets/images/games/lakhe-guardian.svg',
      url: '/games/lakhe-guardian/',
      script: '/games/lakhe-guardian/game.js',
      tagline: 'Leap across lantern-lit festival rooftops as the mythical guardian of the ancient streets.',
      description: 'A respectful fantasy platformer inspired by the traditional Lakhe guardian of Kathmandu\'s Indra Jatra. Sprint and double-jump over carved pagoda roofs, spin-dash through lantern garlands, collect golden festival tokens, unlock mythic abilities, and complete three timed night stages.',
      controlsDesktop: 'A / D or Left / Right to run · W / Up / Space to Jump & Double Jump · Shift / X to Spin-Dash',
      controlsMobile: 'Left / Right + Jump + Dash touch pads',
      tips: 'Chain a Double Jump directly into a Spin-Dash to cross wide temple courtyard gaps.',
      scoreUnit: 'pts'
    },
    {
      id: 'carrom-nepal',
      number: '13',
      title: 'Carrom Nepal',
      category: 'traditional-games',
      categoryLabel: 'Traditional Games',
      genre: 'Physics Board Game',
      difficulty: 'Medium',
      featured: false,
      isNew: false,
      cover: '/assets/images/games/carrom-nepal.svg',
      url: '/games/carrom-nepal/',
      script: '/games/carrom-nepal/game.js',
      tagline: 'Line up precision bank shots, pocket the red Queen, and challenge AI or a local friend.',
      description: 'Authentic 2D physics Carrom on a polished wooden board. Slide your striker along the baseline, pull back to aim and dial power, experience realistic coin collisions and wall rebounds, cover the Queen, and compete across Beginner, Intermediate, Advanced AI or 2-Player Local mode.',
      controlsDesktop: 'Use slider or Left/Right to position striker · Drag back from striker to aim & shoot (or Space)',
      controlsMobile: 'Drag baseline slider to position · Pull back directly on the board to aim & release',
      tips: 'Soft cut-shots near the corner arrows keep your striker safely out of the pocket.',
      scoreUnit: 'pts'
    },
    {
      id: 'bagh-chal',
      number: '14',
      title: 'Bagh-Chal Arena',
      category: 'traditional-games',
      categoryLabel: 'Traditional Games',
      genre: 'Traditional Strategy',
      difficulty: 'Hard',
      featured: false,
      isNew: true,
      cover: '/assets/images/games/bagh-chal.svg',
      url: '/games/bagh-chal/',
      script: '/games/bagh-chal/game.js',
      tagline: 'Command 4 fierce Tigers or 20 tactical Goats in Nepal\'s legendary asymmetric board game.',
      description: 'Faithful digital implementation of traditional Nepali Bagh-Chal with exact 5x5 orthogonal and diagonal intersections, legal move validation, tiger jump-captures, move history, undo, interactive rules tutorial, 2-Player mode, and a Minimax Alpha-Beta AI opponent with 3 skill levels.',
      controlsDesktop: 'Click board intersections to place goats or move pieces · U to Undo · R for Rules',
      controlsMobile: 'Tap board intersections directly to place or move pieces',
      tips: 'As Goats, protect edges first and keep pairs adjacent so Tigers have no empty landing spot to jump.',
      scoreUnit: 'pts'
    },
    {
      id: 'dandi-biyo',
      number: '15',
      title: 'Dandi Biyo Legends',
      category: 'traditional-games',
      categoryLabel: 'Traditional Games',
      genre: 'Traditional Sports Arcade',
      difficulty: 'Easy',
      featured: false,
      isNew: false,
      cover: '/assets/images/games/dandi-biyo.svg',
      url: '/games/dandi-biyo/',
      script: '/games/dandi-biyo/game.js',
      tagline: 'Time the flick, crush the mid-air strike, and send the wooden biyo soaring across the hills.',
      description: 'Play Nepal\'s iconic rural pastime in a scenic terraced hill stadium. Aim into the wind, nail the Ground-Flick timing gauge to pop the wooden biyo skyward, then strike it cleanly with your dandi stick for maximum launch angle, carry distance, target ring bonuses, and local records.',
      controlsDesktop: 'Left / Right to adjust aim & wind compensation · Space / Click to Flick and Strike on the timing meter',
      controlsMobile: 'Aim buttons + large Strike / Flick tap button',
      tips: 'Hit the golden sweet-spot center on both the Flick and Strike gauges for a Super Launch!',
      scoreUnit: 'm'
    }
  ];

  function getCategory(id) {
    return CATEGORIES.find((c) => c.id === id) || null;
  }

  function getGame(id) {
    return GAMES.find((g) => g.id === id) || null;
  }

  function getGamesByCategory(categoryId) {
    if (!categoryId || categoryId === 'all') return GAMES.slice();
    return GAMES.filter((g) => g.category === categoryId);
  }

  function searchGames(query) {
    const q = (query || '').trim().toLowerCase();
    if (!q) return GAMES.slice();
    return GAMES.filter((g) =>
      g.title.toLowerCase().includes(q) ||
      g.genre.toLowerCase().includes(q) ||
      g.categoryLabel.toLowerCase().includes(q) ||
      g.tagline.toLowerCase().includes(q)
    );
  }

  global.NepaliRegistry = {
    CATEGORIES,
    GAMES,
    getCategory,
    getGame,
    getGamesByCategory,
    searchGames
  };
})(window);
