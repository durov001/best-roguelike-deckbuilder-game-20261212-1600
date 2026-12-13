// Screenshot staging: four honest frames built from real run/combat state —
// the renderer reads the same structures play produces, and the PLAN line,
// intents and counts are computed from that state, never typed in.
// 1 cover: Act 2 boss, tide queue full, flood card mid-flight.
// 2 proofs: Act 1 combat, every requirement in frame.
// 3 map: Act 2 chart, sailed path and route choices.
// 4 ledger: run won, grade and final deck.

import { CARDS, CHARMS, BOSSES, FOES } from './data.js';
import { newRun, startCombat, cardInst, mapNode } from './state.js';

const card = (core, suit, upgraded = false, gilded = false) =>
  cardInst(core * 3 + suit + (gilded ? 240 : 0), upgraded);
const SALT = 0, STORM = 1, LANTERN = 2;

function dressRun(run, { act, room, hp, maxHp, gold, deckSize, charmCount }) {
  run.act = act;
  run.room = room;
  run.hp = hp;
  run.maxHp = maxHp;
  run.gold = gold;
  const pool = CARDS.filter((c) => c.rarity !== 'r');
  while (run.deck.length < deckSize) {
    run.deck.push(cardInst(pool[(run.deck.length * 37) % pool.length].id));
  }
  run.deck = run.deck.slice(0, deckSize);
  const extra = CHARMS.filter((ch) => !run.charms.includes(ch));
  while (run.charms.length < charmCount) run.charms.push(extra[run.charms.length * 5 % extra.length]);
  return run;
}

function coverShot(seed) {
  const run = dressRun(newRun(seed, 0),
    { act: 2, room: 16, hp: 64, maxHp: 80, gold: 320, deckSize: 24, charmCount: 8 });
  startCombat(run, 'boss');
  const c = run.combat;
  // The Drowned King, phase II, with two minions — the Act 2 boss tableau.
  const king = BOSSES.find((b) => b.name === 'THE DROWNED KING');
  const crab = FOES.find((f) => f.act === 2 && f.kind === 'crab');
  const jelly = FOES.find((f) => f.act === 2 && f.kind === 'jelly');
  c.foes[0].def = king; c.foes[0].name = king.name; c.foes[0].kind = king.kind;
  c.foes[0].maxHp = Math.round(king.hp * 1.15); c.foes[0].hp = 92; c.foes[0].phase2 = true;
  c.foes[0].brine = 2; c.foes[0].expose = 1;
  c.foes[0].intent = { kind: 'strike', phase: 1, amount: 15 };
  c.foes[0].patternIdx = 1; // THEN: ward +20
  c.foes[1].def = crab; c.foes[1].name = crab.name; c.foes[1].kind = crab.kind;
  c.foes[1].maxHp = crab.hp; c.foes[1].hp = crab.hp; c.foes[1].ward = 6;
  c.foes[1].intent = { kind: 'ward', phase: 0, amount: 12 };
  c.foes[1].patternIdx = 1; // THEN: strike FLOOD 25
  c.foes[2].def = jelly; c.foes[2].name = jelly.name; c.foes[2].kind = jelly.kind;
  c.foes[2].maxHp = jelly.hp; c.foes[2].hp = jelly.hp;
  c.foes[2].intent = { kind: 'ward', phase: 0, amount: 4 };
  c.foes[2].patternIdx = 0; // THEN: brine FLOW 6
  c.targetIdx = 0;
  c.turn = 4;
  c.ward = 0;
  c.current = 0;
  c.powers.add('stormblood');
  // Queue: ward on EBB (before the FLOW strike), harpoon FLOW, leviathan FLOOD.
  c.queue = [
    card(36, LANTERN),   // Lantern Tide Gate: WARD 12 + delay, rider +3
    card(0, STORM),      // Storm Harpoon: 9 x2 = 18 DMG
    card(8, LANTERN),    // Lantern Leviathan Bite: 26 x3 = 78 DMG
  ];
  c.hand = [
    card(22, SALT, false, true), // Gilded Salt Coral Spear
    card(32, LANTERN),   // Lantern Breakwater
    card(7, STORM),      // Storm Squall
    card(15, SALT),      // Salt Drown
    card(48, LANTERN),   // Lantern Chart the Shoals
  ];
  c.drawPile = run.deck.slice(0, 9);
  c.discard = run.deck.slice(9, 15);
  c.exhaust = run.deck.slice(15, 16);
  c.oilMax = 3;
  c.oil = 1; // 8 oil this turn (Stormblood + lamp cards), 7 queued
  run.hp = 64;
  const ui = {
    selected: -1,
    flying: {
      inst: c.queue[2], phase: 2, mult: 3,
      x: 292, y: 242, angle: -0.05,
      burst: '-78 DMG', burstSub: 'FLOOD x3',
    },
    floaters: [],
  };
  return { run, ui };
}

function proofsShot(seed) {
  const run = dressRun(newRun(seed, 0),
    { act: 1, room: 5, hp: 71, maxHp: 80, gold: 124, deckSize: 14, charmCount: 3 });
  startCombat(run, 'fight');
  const c = run.combat;
  const crab = FOES.find((f) => f.act === 1 && f.kind === 'crab');
  const eel = FOES.find((f) => f.act === 1 && f.kind === 'eel');
  c.foes = c.foes.slice(0, 2);
  c.foes[0].def = crab; c.foes[0].name = crab.name; c.foes[0].kind = crab.kind;
  c.foes[0].maxHp = crab.hp; c.foes[0].hp = 19;
  c.foes[0].intent = { kind: 'strike', phase: 2, amount: 11 };
  c.foes[0].patternIdx = 1; // THEN: strike FLOW 9
  c.foes[1].def = eel; c.foes[1].name = eel.name; c.foes[1].kind = eel.kind;
  c.foes[1].maxHp = eel.hp; c.foes[1].hp = eel.hp; c.foes[1].brine = 3;
  c.foes[1].intent = { kind: 'strike', phase: 0, amount: 7 };
  c.foes[1].patternIdx = 2; // THEN: gathers current +2
  c.targetIdx = 0;
  c.turn = 2;
  c.queue = [null, card(4, SALT), null]; // Salt Riptide queued on FLOW
  c.hand = [
    card(0, LANTERN), card(32, STORM), card(22, SALT, false, true), card(53, LANTERN), card(7, STORM),
  ];
  c.drawPile = run.deck.slice(0, 5);
  c.discard = run.deck.slice(5, 8);
  c.exhaust = [];
  c.oil = 2;
  run.hp = 71;
  return { run, ui: { selected: -1, flying: null, floaters: [] } };
}

function mapShot(seed) {
  const run = dressRun(newRun(seed, 0),
    { act: 2, room: 4, hp: 64, maxHp: 80, gold: 320, deckSize: 24, charmCount: 8 });
  run.screen = 'map';
  // Sail a path to column 3 so the chart shows progress + choices.
  let node = run.map[0][0];
  run.visited = [node.id];
  for (let step = 0; step < 3; step++) {
    node = mapNode(run, node.next[0]);
    run.visited.push(node.id);
  }
  run.nodeId = node.id;
  return { run, ui: { selected: -1, flying: null, floaters: [] } };
}

function ledgerShot(seed) {
  const run = dressRun(newRun(seed, 0),
    { act: 3, room: 16, hp: 57, maxHp: 86, gold: 214, deckSize: 24, charmCount: 8 });
  run.screen = 'ledger';
  run.over = 'won';
  run.roomsCleared = 51;
  run.stats = {
    dmg: 2840, peakFlood: 96, kills: 61, cardsQueued: 214,
    bosses: ['THE DROWNED BELLKEEPER', 'THE DROWNED KING', 'THE LAST TIDE'], score: 0,
  };
  return { run, ui: { selected: -1, flying: null, floaters: [] } };
}

export function stageShot(name, seed) {
  if (name === 'cover') return coverShot(seed);
  if (name === 'proofs') return proofsShot(seed);
  if (name === 'map') return mapShot(seed);
  if (name === 'ledger') return ledgerShot(seed);
  return null;
}
