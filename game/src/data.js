// FLOODMARK content data. Everything counted in the title lives here and is
// used by the game: 240 cards (80 cores x 3 suits, each with 3 tide-forms =
// 720 forms), 64 tide-charms, 48 foes, 9 bosses, 36 events, 24 bottled
// tides, 3 keepers, 3 acts x 16 rooms.
//
// A card core is one row: [noun, type, cost, rarity, ops, keywords, motif].
// Ops are read by one interpreter in state.js. Numeric ops (dmg, aoe, ward,
// brine, heal) scale with the tide phase the card is queued into:
// EBB x1, FLOW x2, FLOOD x3. The three numbers on every card face are its
// three tide-forms.

export const PHASES = [
  { id: 'ebb', name: 'EBB', mult: 1, color: '#7fb3c8' },
  { id: 'flow', name: 'FLOW', mult: 2, color: '#3ec6b8' },
  { id: 'flood', name: 'FLOOD', mult: 3, color: '#e8b64c' },
];

export const SUITS = [
  { id: 'salt', name: 'SALT', color: '#e07a5f', rider: '+2 BRINED',
    adjectives: ['Salt', 'Brine', 'Coral', 'Pearl', 'Reef', 'Shell', 'Kelp', 'Tidepool'] },
  { id: 'storm', name: 'STORM', color: '#8ecae6', rider: '+1 EXPOSED',
    adjectives: ['Storm', 'Gale', 'Squall', 'Thunder', 'Mist', 'Rain', 'Howling', 'Grey'] },
  { id: 'lantern', name: 'LANTERN', color: '#e8b64c', rider: '+3 WARD',
    adjectives: ['Lantern', 'Moon', 'Harbor', 'Beacon', 'Gull', 'Candle', 'Amber', 'Watch'] },
];

// ops shorthand: [kind, amount] or [kind, amount, hits]
const CORES = [
  // --- ATTACKS (32) ---
  ['Harpoon', 'attack', 1, 'c', [['dmg', 9]], [], 'hook'],
  ['Gaff', 'attack', 0, 'c', [['dmg', 5]], [], 'hook'],
  ['Trident', 'attack', 2, 'u', [['dmg', 16]], [], 'trident'],
  ['Broadside', 'attack', 2, 'u', [['aoe', 8]], ['ALL FOES'], 'cannon'],
  ['Riptide', 'attack', 1, 'c', [['dmg', 7], ['delay', 1]], ['DELAYS STRIKE'], 'wave'],
  ['Undertow', 'attack', 1, 'c', [['dmg', 6], ['brine', 3]], [], 'wave'],
  ['Breaker', 'attack', 2, 'u', [['dmg', 12], ['expose', 2]], [], 'wave'],
  ['Squall', 'attack', 1, 'c', [['dmg', 4, 3]], ['3 HITS'], 'storm'],
  ['Leviathan Bite', 'attack', 3, 'r', [['dmg', 26]], [], 'jaw'],
  ['Keelhaul', 'attack', 1, 'c', [['dmg', 8], ['weaken', 2]], [], 'rope'],
  ['Lash', 'attack', 0, 'c', [['dmg', 4], ['brine', 2]], [], 'kelp'],
  ['Surge', 'attack', 2, 'u', [['dmg', 11], ['draw', 1]], [], 'wave'],
  ['Anchor Drop', 'attack', 2, 'u', [['dmg', 14], ['ward', 6]], [], 'anchor'],
  ['Reef Shards', 'attack', 1, 'c', [['aoe', 5]], ['ALL FOES'], 'reef'],
  ['Moonfall', 'attack', 3, 'r', [['aoe', 13]], ['ALL FOES'], 'moon'],
  ['Drown', 'attack', 2, 'u', [['dmg', 10], ['brine', 5]], [], 'wave'],
  ['Rip Current', 'attack', 1, 'c', [['dmg', 5], ['oil', 1]], [], 'wave'],
  ['Gale Hook', 'attack', 1, 'c', [['dmg', 7], ['expose', 1]], [], 'hook'],
  ['Whirlpool', 'attack', 2, 'u', [['aoe', 7], ['brine', 2]], ['ALL FOES'], 'wave'],
  ['Final Wave', 'attack', 3, 'r', [['dmg', 20]], ['EXHAUST'], 'wave'],
  ['Flare', 'attack', 1, 'c', [['dmg', 6], ['heal', 3]], [], 'lantern'],
  ['Net Cast', 'attack', 1, 'c', [['dmg', 5], ['delay', 1]], ['DELAYS STRIKE'], 'net'],
  ['Coral Spear', 'attack', 1, 'c', [['dmg', 10]], [], 'spear'],
  ['Twin Tides', 'attack', 1, 'c', [['dmg', 5, 2]], ['2 HITS'], 'wave'],
  ['Abyss Maw', 'attack', 2, 'u', [['dmg', 15], ['brine', 2]], [], 'jaw'],
  ['Lightning Rod', 'attack', 1, 'u', [['dmg', 8], ['current', 1]], [], 'storm'],
  ['Hull Breach', 'attack', 2, 'u', [['dmg', 13], ['expose', 1]], [], 'ship'],
  ['Ebb Knife', 'attack', 0, 'u', [['dmg', 6], ['ebbBonus', 5]], ['EBB +5'], 'knife'],
  ['Flood Hammer', 'attack', 2, 'u', [['dmg', 11], ['floodDraw', 2]], ['FLOOD: DRAW 2'], 'hammer'],
  ['Siren Song', 'attack', 1, 'u', [['dmg', 4], ['weaken', 3]], [], 'shell'],
  ['Kraken Grip', 'attack', 2, 'r', [['dmg', 9, 2]], ['2 HITS'], 'tentacle'],
  ['Pearl Shot', 'attack', 0, 'c', [['dmg', 3], ['draw', 1]], [], 'pearl'],
  // --- WARDS (16) ---
  ['Breakwater', 'ward', 1, 'c', [['ward', 9]], [], 'reef'],
  ['Oilskin', 'ward', 0, 'c', [['ward', 5]], [], 'coat'],
  ['Reef Wall', 'ward', 2, 'u', [['ward', 16]], [], 'reef'],
  ['Lantern Screen', 'ward', 1, 'c', [['ward', 7], ['heal', 2]], [], 'lantern'],
  ['Tide Gate', 'ward', 2, 'u', [['ward', 12], ['delay', 1]], ['DELAYS STRIKE'], 'gate'],
  ['Shell Guard', 'ward', 1, 'c', [['ward', 8], ['brine', 2]], [], 'shell'],
  ['Storm Shutter', 'ward', 1, 'c', [['ward', 10]], [], 'shutter'],
  ['Anchor Chain', 'ward', 2, 'u', [['ward', 11], ['current', 1]], [], 'anchor'],
  ['Mist Veil', 'ward', 0, 'c', [['ward', 4], ['draw', 1]], [], 'mist'],
  ['Coral Bulwark', 'ward', 3, 'r', [['ward', 24]], [], 'reef'],
  ['Gull Cry', 'ward', 1, 'c', [['ward', 6], ['weaken', 2]], [], 'gull'],
  ['Deep Breath', 'ward', 1, 'u', [['ward', 7], ['oil', 1]], [], 'bubble'],
  ['Moonlit Ward', 'ward', 1, 'u', [['ward', 8], ['expose', 1]], [], 'moon'],
  ['Salt Crust', 'ward', 2, 'u', [['ward', 13], ['heal', 3]], [], 'shell'],
  ['Harbor Wall', 'ward', 2, 'c', [['ward', 15]], [], 'harbor'],
  ['Last Light', 'ward', 0, 'u', [['ward', 6]], ['EXHAUST'], 'lantern'],
  // --- SKILLS (20) ---
  ['Shoal Chart', 'skill', 1, 'c', [['draw', 2]], [], 'chart'],
  ['Lamp Trim', 'skill', 0, 'c', [['oil', 1], ['draw', 1]], [], 'lantern'],
  ['Almanac', 'skill', 1, 'u', [['draw', 3]], ['EXHAUST'], 'book'],
  ['Brine Flask', 'skill', 1, 'c', [['brine', 6]], [], 'bottle'],
  ['Reef Exposure', 'skill', 1, 'c', [['expose', 3]], [], 'reef'],
  ['Second Wind', 'skill', 1, 'c', [['heal', 6]], [], 'gull'],
  ['Slack Water', 'skill', 0, 'u', [['delay', 1], ['draw', 1]], ['DELAYS STRIKE'], 'wave'],
  ['Storm Glass', 'skill', 1, 'u', [['current', 2]], [], 'bottle'],
  ['Mend Nets', 'skill', 1, 'c', [['heal', 4], ['ward', 6]], [], 'net'],
  ['Signal Flare', 'skill', 0, 'c', [['expose', 2]], [], 'lantern'],
  ['Deep Current', 'skill', 2, 'r', [['current', 3]], [], 'wave'],
  ['Salt Cure', 'skill', 1, 'u', [['heal', 9]], ['EXHAUST'], 'bottle'],
  ['Watch Change', 'skill', 1, 'c', [['draw', 2], ['ward', 4]], [], 'lantern'],
  ['Knotwork', 'skill', 0, 'c', [['ward', 3], ['oil', 1]], [], 'rope'],
  ["Diver's Lungs", 'skill', 2, 'r', [['oil', 2], ['draw', 1]], [], 'bubble'],
  ['Moon Chart', 'skill', 1, 'u', [['draw', 2], ['expose', 1]], [], 'chart'],
  ['Ration Rum', 'skill', 0, 'c', [['heal', 4]], [], 'bottle'],
  ['Foul Weather', 'skill', 1, 'u', [['weaken', 3], ['brine', 2]], [], 'storm'],
  ['True Bearing', 'skill', 1, 'r', [['delay', 2]], ['DELAYS STRIKE'], 'compass'],
  ['Resolve', 'skill', 2, 'r', [['heal', 8], ['current', 1]], [], 'lantern'],
  // --- POWERS (12) ---
  ['Rising Tide', 'power', 2, 'r', [['power', 'rising']], ['POWER'], 'wave'],
  ['Brineheart', 'power', 1, 'u', [['power', 'brineheart']], ['POWER'], 'shell'],
  ['Lantern Heart', 'power', 2, 'u', [['power', 'lampheart']], ['POWER'], 'lantern'],
  ['Stormblood', 'power', 2, 'r', [['power', 'stormblood']], ['POWER'], 'storm'],
  ['Reefskin', 'power', 1, 'c', [['power', 'reefskin']], ['POWER'], 'reef'],
  ['Floodcaller', 'power', 3, 'r', [['power', 'floodcaller']], ['POWER'], 'wave'],
  ['Ebbwalker', 'power', 1, 'u', [['power', 'ebbwalker']], ['POWER'], 'knife'],
  ['Deep Lungs', 'power', 1, 'u', [['power', 'deeplungs']], ['POWER'], 'bubble'],
  ['Salt Ward', 'power', 2, 'r', [['power', 'saltward']], ['POWER'], 'shell'],
  ['Gale Force', 'power', 2, 'u', [['power', 'galeforce']], ['POWER'], 'storm'],
  ['Moon Blessing', 'power', 1, 'u', [['power', 'moonbless']], ['POWER'], 'moon'],
  ['Oath', 'power', 3, 'r', [['power', 'oath']], ['POWER'], 'lantern'],
];

export const POWER_TEXT = {
  rising: 'Each FLOOD card you resolve: +1 CURRENT.',
  brineheart: 'Foes that strike you gain 2 BRINED.',
  lampheart: 'Turn start: heal 2.',
  stormblood: 'Turn start: +1 OIL.',
  reefskin: 'Turn start: +4 WARD.',
  floodcaller: 'Your FLOOD slot multiplies x4.',
  ebbwalker: 'EBB attacks deal +3 DMG.',
  deeplungs: 'Draw +1 card each turn.',
  saltward: 'WARD no longer expires.',
  galeforce: 'Attacks deal +2 DMG.',
  moonbless: 'Queue a FLOOD card: heal 3.',
  oath: 'Turn start: +6 WARD. +2 CURRENT now.',
};

const SCALING = new Set(['dmg', 'aoe', 'ward', 'brine', 'heal']);

function cardName(core, suit, coreIdx) {
  const adj = suit.adjectives[coreIdx % suit.adjectives.length];
  if (core[0].toLowerCase().startsWith(adj.toLowerCase())) return core[0].toUpperCase();
  return (adj + ' ' + core[0]).toUpperCase();
}

// The full 240-card pool. Every card is draftable in a run.
export const CARDS = [];
CORES.forEach((core, coreIdx) => {
  SUITS.forEach((suit, suitIdx) => {
    CARDS.push({
      id: coreIdx * 3 + suitIdx,
      core: coreIdx,
      suit: suit.id,
      name: cardName(core, suit, coreIdx),
      type: core[1],
      cost: core[2],
      rarity: core[3],
      ops: core[4],
      keywords: core[5],
      motif: core[6],
    });
  });
});

// The headline number on a card face at a given tide phase (its tide-form).
export function cardHeadline(card, phaseIdx, upgraded) {
  const mult = PHASES[phaseIdx].mult;
  for (const [kind, amount, hits] of card.ops) {
    if (kind === 'dmg' || kind === 'aoe') {
      const base = amount + (upgraded ? 3 : 0);
      return { label: (hits ? base * mult + 'x' + hits : base * mult) + ' DMG', kind };
    }
    if (kind === 'ward') return { label: 'WARD ' + (amount + (upgraded ? 3 : 0)) * mult, kind };
    if (kind === 'heal') return { label: 'HEAL ' + amount * mult, kind };
    if (kind === 'brine') return { label: 'BRINED ' + amount * mult, kind };
    if (kind === 'draw') return { label: 'DRAW ' + amount, kind };
    if (kind === 'current') return { label: 'CURRENT +' + amount, kind };
    if (kind === 'power') return { label: 'POWER', kind };
  }
  return { label: card.type.toUpperCase(), kind: card.type };
}

export function cardEffectText(card) {
  const parts = [];
  for (const [kind, amount, hits] of card.ops) {
    if (kind === 'dmg') parts.push(amount + (hits ? ' DMG x' + hits : ' DMG'));
    else if (kind === 'aoe') parts.push(amount + ' DMG to ALL foes');
    else if (kind === 'ward') parts.push('Gain ' + amount + ' WARD');
    else if (kind === 'draw') parts.push('Draw ' + amount);
    else if (kind === 'oil') parts.push('+' + amount + ' OIL');
    else if (kind === 'brine') parts.push(amount + ' BRINED');
    else if (kind === 'expose') parts.push(amount + ' EXPOSED');
    else if (kind === 'current') parts.push('+' + amount + ' CURRENT');
    else if (kind === 'heal') parts.push('Heal ' + amount);
    else if (kind === 'delay') parts.push('Delay strike +' + amount + ' phase');
    else if (kind === 'weaken') parts.push('Foe -' + amount + ' DMG');
    else if (kind === 'ebbBonus') parts.push('EBB: +' + amount + ' DMG');
    else if (kind === 'floodDraw') parts.push('FLOOD: draw ' + amount);
    else if (kind === 'power') parts.push(POWER_TEXT[amount]);
  }
  return parts.join('. ') + '.';
}

export { SCALING };

// ---------------------------------------------------------------------------
// Foes: 16 kinds x 3 acts = 48. Each act's version is a distinct named foe
// with its own HP and intent pattern. Intent: [kind, phase, amount] where
// kind is strike / ward / buff / brine / weaken / summon.
// ---------------------------------------------------------------------------

const FOE_KINDS = [
  // kind, act names [1,2,3], base HP per act, intent pattern builder key
  ['crab', ['Tidepool Crab', 'Armored Reef Crab', 'Cathedral Crab'], [26, 44, 66]],
  ['eel', ['Glass Eel', 'Storm Eel', 'Abyssal Eel'], [22, 38, 58]],
  ['jelly', ['Moon Jelly', 'Crown Jelly', 'Cathedral Jelly'], [24, 40, 62]],
  ['angler', ['Lantern Angler', 'Grave Angler', 'Starless Angler'], [28, 46, 70]],
  ['shark', ['Reef Shark', 'Grey Revenant', 'Dreadnought Shark'], [34, 56, 84]],
  ['drowned', ['Drowned Sailor', 'Drowned Bosun', 'Drowned Captain'], [30, 50, 76]],
  ['squid', ['Ink Squid', 'Kraken Spawn', 'Elder Kraken Spawn'], [27, 45, 68]],
  ['turtle', ['Barnacle Turtle', 'Ironback Turtle', 'Fortress Turtle'], [38, 62, 92]],
  ['ray', ['Stingray Shade', 'Manta Wraith', 'Eclipse Ray'], [25, 42, 64]],
  ['urchin', ['Spine Urchin', 'Crown Urchin', 'Throne Urchin'], [23, 39, 60]],
  ['hermit', ['Hermit of Shells', 'Hermit of Bells', 'Hermit of Wrecks'], [29, 48, 72]],
  ['siren', ['Shoal Siren', 'Storm Siren', 'Widow Siren'], [26, 44, 67]],
  ['barnacle', ['Barnacle Golem', 'Harbor Golem', 'Lighthouse Golem'], [40, 66, 98]],
  ['serpent', ['Shoal Serpent', 'Storm Serpent', 'World Serpent Pup'], [32, 54, 82]],
  ['gull', ['Corpse Gull', 'Storm Gull Flock', 'Albatross of Omens'], [21, 36, 55]],
  ['whale', ['Whale Shade', 'Drowned Whale', 'Leviathan Shade'], [42, 70, 104]],
];

// Intent patterns rotate by kind so foes feel different: some strike early
// (EBB, punishing greed), some late (FLOOD, racing your x3), some buff.
const PATTERNS = [
  [['strike', 0, 7], ['strike', 1, 9], ['ward', 0, 10]],
  [['strike', 1, 10], ['strike', 2, 13], ['buff', 0, 2]],
  [['strike', 2, 14], ['ward', 0, 12], ['strike', 1, 9]],
  [['brine', 1, 3], ['strike', 2, 11], ['strike', 0, 6]],
  [['strike', 1, 8], ['strike', 1, 8], ['weaken', 0, 2]],
  [['ward', 0, 14], ['strike', 2, 12], ['buff', 0, 2]],
];

export const FOES = [];
FOE_KINDS.forEach(([kind, names, hps], kindIdx) => {
  for (let act = 0; act < 3; act++) {
    const scale = 1 + act * 0.9;
    const pattern = PATTERNS[(kindIdx + act) % PATTERNS.length].map(
      ([k, phase, amount]) => [k, phase, Math.round(amount * scale)],
    );
    FOES.push({
      id: act * 16 + kindIdx,
      kind,
      act: act + 1,
      name: names[act].toUpperCase(),
      hp: hps[act],
      pattern,
      elite: kindIdx % 5 === 4,
    });
  }
});

// Bosses: 3 per act, each with a phase-II twist at half HP.
export const BOSSES = [
  { act: 1, kind: 'drowned', name: 'THE DROWNED BELLKEEPER', hp: 120, phase2: 'Strikes move one phase earlier.',
    pattern: [['strike', 1, 12], ['ward', 0, 16], ['strike', 2, 16], ['brine', 1, 3]] },
  { act: 1, kind: 'crab', name: 'MOTHER OF CRABS', hp: 135, phase2: 'Summons a crab each turn.',
    pattern: [['summon', 0, 0], ['strike', 2, 15], ['ward', 0, 14], ['strike', 1, 11]] },
  { act: 1, kind: 'angler', name: 'THE LANTERN EATER', hp: 115, phase2: 'Your OIL is halved each turn.',
    pattern: [['strike', 0, 9], ['strike', 1, 12], ['weaken', 0, 2], ['strike', 2, 15]] },
  { act: 2, kind: 'drowned', name: 'THE DROWNED KING', hp: 185, phase2: 'Phase II: strikes on FLOW and FLOOD.',
    pattern: [['strike', 1, 15], ['ward', 0, 20], ['strike', 2, 20], ['buff', 0, 3]] },
  { act: 2, kind: 'shark', name: 'ADMIRAL OF THE DEEP', hp: 175, phase2: 'Summons sharks; strikes earlier.',
    pattern: [['summon', 0, 0], ['strike', 1, 14], ['strike', 2, 19], ['ward', 0, 16]] },
  { act: 2, kind: 'serpent', name: 'THE NINTH WAVE', hp: 195, phase2: 'FLOOD strikes hit twice.',
    pattern: [['ward', 0, 18], ['strike', 2, 22], ['brine', 1, 4], ['strike', 1, 14]] },
  { act: 3, kind: 'whale', name: 'OLD MAN OF THE SEA', hp: 260, phase2: 'Ward 30 each turn.',
    pattern: [['ward', 0, 24], ['strike', 2, 26], ['strike', 1, 18], ['buff', 0, 3]] },
  { act: 3, kind: 'squid', name: 'THE FLOOD ITSELF', hp: 245, phase2: 'All strikes move to EBB.',
    pattern: [['strike', 2, 24], ['summon', 0, 0], ['strike', 1, 18], ['brine', 2, 5]] },
  { act: 3, kind: 'jelly', name: 'THE LAST TIDE', hp: 275, phase2: 'Heals 15 each turn.',
    pattern: [['strike', 1, 20], ['ward', 0, 26], ['strike', 2, 28], ['weaken', 0, 3]] },
];

// ---------------------------------------------------------------------------
// Tide-charms (relics): 16 families x 4 materials = 64. The interpreter in
// state.js fires them on their trigger with their scaled amount.
// ---------------------------------------------------------------------------

const CHARM_FAMILIES = [
  // [trigger, effect, base amount, text with {n}]
  ['turnStart', 'ward', 3, 'Turn start: +{n} WARD.'],
  ['turnStart', 'heal', 1, 'Turn start: heal {n}.'],
  ['floodResolve', 'aoe', 4, 'Your FLOOD card resolves: {n} DMG to ALL foes.'],
  ['kill', 'heal', 3, 'When a foe dies: heal {n}.'],
  ['kill', 'gold', 8, 'When a foe dies: +{n} gold.'],
  ['queueFlood', 'draw', 1, 'Queue a FLOOD card: draw {n}.'],
  ['hurt', 'brine', 2, 'When struck: attacker gains {n} BRINED.'],
  ['ebbCard', 'dmgBonus', 2, 'EBB attacks deal +{n} DMG.'],
  ['flowCard', 'wardBonus', 3, 'FLOW cards grant +{n} WARD.'],
  ['firstCard', 'dmgBonus', 3, 'First card each turn: +{n} DMG.'],
  ['lowHp', 'ward', 10, 'Below half HP at turn start: +{n} WARD.'],
  ['roomEnter', 'heal', 4, 'Enter a room: heal {n}.'],
  ['combatStart', 'current', 1, 'Combat start: +{n} CURRENT.'],
  ['combatStart', 'draw', 1, 'Combat start: draw {n} extra.'],
  ['brineTick', 'brineBonus', 1, 'BRINED ticks +{n} harder.'],
  ['bossKill', 'maxHp', 6, 'Slay a boss: +{n} max HP.'],
];
const CHARM_MATERIALS = [
  ['Brass', 1], ['Coral', 2], ['Pearl', 3], ['Stormglass', 4],
];
const CHARM_NOUNS = ['Bell', 'Hook', 'Compass', 'Shell', 'Key', 'Lantern', 'Anchor', 'Pearl',
  'Rope', 'Gull', 'Chart', 'Bottle', 'Crown', 'Net', 'Sail', 'Moon'];

export const CHARMS = [];
CHARM_FAMILIES.forEach(([trigger, effect, base, text], famIdx) => {
  CHARM_MATERIALS.forEach(([material, tier], matIdx) => {
    const amount = base * tier;
    CHARMS.push({
      id: famIdx * 4 + matIdx,
      name: (material + ' ' + CHARM_NOUNS[famIdx]).toUpperCase(),
      trigger, effect, amount,
      text: text.replace('{n}', amount),
      rarity: tier >= 4 ? 'r' : tier >= 2 ? 'u' : 'c',
    });
  });
});

// Bottled tides (potions): 8 effects x 3 strengths = 24.
const BOTTLE_EFFECTS = [
  ['heal', 'Mending Tide', 8, 'Heal {n}.'],
  ['ward', 'Breakwater Tide', 10, 'Gain {n} WARD.'],
  ['dmg', 'Harpoon Tide', 12, 'Deal {n} DMG.'],
  ['oil', 'Lamp Oil', 1, '+{n} OIL this turn.'],
  ['draw', 'Chart Tide', 2, 'Draw {n} cards.'],
  ['brineAll', 'Brine Tide', 4, 'ALL foes gain {n} BRINED.'],
  ['exposeAll', 'Flare Tide', 2, 'ALL foes gain {n} EXPOSED.'],
  ['current', 'Current Tide', 2, '+{n} CURRENT this combat.'],
];
export const BOTTLES = [];
BOTTLE_EFFECTS.forEach(([effect, name, base, text]) => {
  [['Small', 1], ['', 2], ['Great', 3]].forEach(([prefix, tier]) => {
    const amount = base * tier;
    BOTTLES.push({
      id: BOTTLES.length,
      name: ((prefix ? prefix + ' ' : '') + name).toUpperCase(),
      effect, amount,
      text: text.replace('{n}', amount),
    });
  });
});

// Events: 12 per act = 36. Outcome keys read by state.js.
const EVENT_ROWS = [
  ['The Sunken Chapel', 'Bells toll under the water. Something glints in the nave.',
    [['Dive for it', { gold: 60, hp: -8 }], ['Ring the bell', { relic: 1 }], ['Sail on', {}]]],
  ['A Drowned Merchant', 'His ledger is dry. His prices are not.',
    [['Buy a charm (75g)', { gold: -75, relic: 1 }], ['Buy a bottled tide (30g)', { gold: -30, bottle: 1 }], ['Leave him', {}]]],
  ['The Kelp Forest', 'Fronds tug at the hull like hands.',
    [['Cut through', { hp: -6, gold: 40 }], ['Drift and rest', { heal: 12 }]]],
  ['Wreck of the Albatross', 'A famous wreck. A famous curse, too.',
    [['Salvage the hold', { gold: 90, curse: 1 }], ['Take only the chart', { card: 1 }]]],
  ['The Tide Pools', 'Starfish spell something. Probably a warning.',
    [['Read them', { maxHp: 5 }], ['Eat the mussels', { heal: 15 }]]],
  ['A Gull With a Key', 'It wants your ration. It has a brass key.',
    [['Trade the ration', { relic: 1, hp: -4 }], ['Shoo it', {}]]],
  ['The Fog Bank', 'Shapes move in the fog. One of them waves.',
    [['Wave back', { card: 1 }], ['Ring the fog bell', { heal: 8 }], ['Row hard', { hp: -5, gold: 35 }]]],
  ['Abandoned Lighthouse', 'The lamp is cold. The logbook ends mid-sentence.',
    [['Light the lamp', { heal: 10, maxHp: 3 }], ['Take the lens', { gold: 70 }]]],
  ['The Brine Shrine', 'Salt statues of keepers who held for the flood.',
    [['Pray', { upgrade: 1 }], ['Scrape salt to sell', { gold: 45 }]]],
  ['A Singing Reef', 'The coral hums your name, slightly wrong.',
    [['Listen', { card: 1, hp: -5 }], ['Plug your ears', { heal: 6 }]]],
  ['The Drowned Library', 'Waterproof books. One is about you.',
    [['Read your chapter', { remove: 1 }], ['Take a tide chart', { card: 1 }]]],
  ['Storm Debris', 'A mast, a chest, a very patient crab.',
    [['Fight the crab for it', { gold: 65, hp: -7 }], ['Let it keep the chest', { heal: 5 }]]],
];
export const EVENTS = [];
for (let act = 0; act < 3; act++) {
  EVENT_ROWS.forEach(([name, text, choices], i) => {
    const scale = 1 + act * 0.5;
    EVENTS.push({
      id: act * 12 + i,
      act: act + 1,
      name: name.toUpperCase() + (act ? ' · ' + ['II', 'III'][act - 1] : ''),
      text,
      choices: choices.map(([label, outcome]) => ({
        label,
        outcome: Object.fromEntries(Object.entries(outcome).map(([k, v]) =>
          [k, (k === 'gold' || k === 'heal') ? Math.round(v * scale) : v])),
      })),
    });
  });
}

// Keepers (classes): starter decks by core index + suit, starting charm.
export const KEEPERS = [
  { id: 'wren', name: 'WREN, THE TIDEKEEPER', hp: 80, charm: 0,
    deck: [[0, 0], [0, 1], [0, 2], [22, 2], [32, 2], [32, 0], [33, 1], [48, 2], [4, 0], [53, 2]],
    blurb: 'Balanced. Holds for the flood.' },
  { id: 'tam', name: 'OLD TAM, THE HARBORMASTER', hp: 92, charm: 1,
    deck: [[32, 2], [32, 2], [34, 0], [46, 2], [0, 0], [0, 1], [12, 2], [56, 2], [48, 0], [53, 2]],
    blurb: 'Ward first. Outlasts the tide.' },
  { id: 'sella', name: 'SELLA STORMBORN', hp: 72, charm: 13,
    deck: [[0, 1], [7, 1], [11, 1], [32, 1], [48, 1], [49, 1], [17, 1], [63, 1], [4, 1], [53, 1]],
    blurb: 'Storm suit. Fast and fragile.' },
];

export const COUNTS = {
  cards: CARDS.length,
  forms: CARDS.length * 3,
  charms: CHARMS.length,
  foes: FOES.length,
  bosses: BOSSES.length,
  events: EVENTS.length,
  bottles: BOTTLES.length,
  keepers: KEEPERS.length,
  rooms: 48,
};

export const VOLUME_STRIP =
  '240 cards (720 tide-forms) · 64 tide-charms · 48 foes · 9 bosses · 36 events · 24 bottled tides · 3 keepers · 3 acts x 16 rooms';
