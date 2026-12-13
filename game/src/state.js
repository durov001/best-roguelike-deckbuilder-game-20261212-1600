// FLOODMARK engine: run state, branching map, and the tide-phase combat.
// Cards are data; one interpreter resolves every op. A turn: draw 5, queue
// up to one card into each tide phase (EBB x1, FLOW x2, FLOOD x3), then
// release the tide — phases resolve in order and foes strike on their
// marked phase, so ward must land before the strike and a x3 flood card
// may resolve too late. That timing puzzle is the game.

import { makeRng } from './random.js';
import {
  CARDS, PHASES, FOES, BOSSES, CHARMS, BOTTLES, EVENTS, KEEPERS, SCALING,
} from './data.js';

let uidCounter = 1;
export const cardInst = (cardId, upgraded = false) =>
  ({ uid: uidCounter++, cardId, upgraded });
export const cardOf = (inst) => CARDS[inst.cardId];

// ---------------------------------------------------------------- run setup

export function newRun(seed, keeperIdx = 0) {
  const rng = makeRng(seed);
  const keeper = KEEPERS[keeperIdx];
  const run = {
    seed, rng, keeperIdx, keeper,
    hp: keeper.hp, maxHp: keeper.hp, gold: 99,
    deck: keeper.deck.map(([core, suit]) => cardInst(core * 3 + suit)),
    charms: [CHARMS[keeper.charm]],
    bottles: [BOTTLES[3]], // Small Lamp Oil
    act: 1, room: 0, roomsCleared: 0,
    screen: 'map', combat: null, draft: null, event: null, shop: null,
    map: null, nodeId: null, visited: [],
    stats: {
      dmg: 0, peakFlood: 0, kills: 0, cardsQueued: 0, bosses: [], score: 0,
      fights: 0, taken: 0, floodQueued: 0, roomTypes: {}, cardStats: {},
    },
    over: null,
  };
  run.map = genMap(rng, 1);
  run.nodeId = run.map[0][0].id;
  return run;
}

// 17 rooms deep per act (a run sails 17 nodes, boss last), branching chart.
export function genMap(rng, act) {
  const widths = [1, 2, 3, 2, 3, 2, 3, 2, 3, 2, 3, 2, 3, 2, 2, 2, 1];
  const columns = [];
  let id = 0;
  widths.forEach((w, col) => {
    const nodes = [];
    for (let i = 0; i < w; i++) {
      let type = 'fight';
      if (col === 16) type = 'boss';
      else if (col === 0) type = 'fight';
      else if (col === 15) type = rng.pick(['rest', 'shop']);
      else type = rng.weighted([['fight', 46], ['elite', 14], ['event', 20], ['shop', 8], ['rest', 7], ['forge', 5]]);
      nodes.push({ id: id++, col, row: i, type, next: [] });
    }
    columns.push(nodes);
  });
  for (let col = 0; col < 16; col++) {
    for (const node of columns[col]) {
      const targets = columns[col + 1];
      const sorted = targets.slice().sort((a, b) =>
        Math.abs(a.row / Math.max(1, targets.length - 1) - node.row / Math.max(1, columns[col].length - 1)) -
        Math.abs(b.row / Math.max(1, targets.length - 1) - node.row / Math.max(1, columns[col].length - 1)));
      node.next = sorted.slice(0, Math.min(targets.length, rng.int(1, 2))).map((n) => n.id);
    }
    // every next-column node reachable
    for (const target of columns[col + 1]) {
      if (!columns[col].some((n) => n.next.includes(target.id))) {
        rng.pick(columns[col]).next.push(target.id);
      }
    }
  }
  return columns;
}

export const mapNode = (run, id) => run.map.flat().find((n) => n.id === id);

// ------------------------------------------------------------------- combat

function foeInst(def, isBoss = false) {
  return {
    def, isBoss, name: def.name, kind: def.kind,
    hp: def.hp, maxHp: def.hp, ward: 0,
    brine: 0, expose: 0, weaken: 0, current: 0,
    patternIdx: 0, delayShift: 0, phase2: false, intent: null,
  };
}

export function rollIntent(run, foe) {
  const pattern = foe.def.pattern;
  const [kind, phase, amount] = pattern[foe.patternIdx % pattern.length];
  foe.patternIdx++;
  let strikePhase = phase;
  if (kind === 'strike') {
    strikePhase = Math.min(2, phase + foe.delayShift);
    if (foe.isBoss && foe.phase2 && foe.def.name.includes('DROWNED KING')) strikePhase = 1;
    if (foe.isBoss && foe.phase2 && foe.def.name.includes('FLOOD ITSELF')) strikePhase = 0;
    if (foe.isBoss && foe.phase2 && foe.def.name.includes('BELLKEEPER')) strikePhase = Math.max(0, strikePhase - 1);
  }
  foe.delayShift = 0;
  foe.intent = { kind, phase: strikePhase, amount: amount + (kind === 'strike' ? foe.current - foe.weaken : 0) };
  return foe.intent;
}

// What the foe will do NEXT turn, previewed from its pattern without
// mutating state — the NEXT/THEN line under every foe. Mirrors rollIntent's
// adjustments (delay shift, boss phase-II overrides, current/weaken).
export function previewIntent(foe) {
  const pattern = foe.def.pattern;
  const [kind, phase, amount] = pattern[foe.patternIdx % pattern.length];
  let strikePhase = phase;
  if (kind === 'strike') {
    strikePhase = Math.min(2, phase + foe.delayShift);
    if (foe.isBoss && foe.phase2 && foe.def.name.includes('DROWNED KING')) strikePhase = 1;
    if (foe.isBoss && foe.phase2 && foe.def.name.includes('FLOOD ITSELF')) strikePhase = 0;
    if (foe.isBoss && foe.phase2 && foe.def.name.includes('BELLKEEPER')) strikePhase = Math.max(0, strikePhase - 1);
  }
  return { kind, phase: strikePhase, amount: amount + (kind === 'strike' ? foe.current - foe.weaken : 0) };
}

export function startCombat(run, nodeType) {
  const rng = run.rng;
  run.stats.fights++;
  let foes;
  if (nodeType === 'boss') {
    const boss = rng.pick(BOSSES.filter((b) => b.act === run.act));
    foes = [foeInst(boss, true)];
    foes[0].hp = foes[0].maxHp = Math.round(boss.hp * 1.15);
    const minions = FOES.filter((f) => f.act === run.act);
    foes.push(foeInst(rng.pick(minions)), foeInst(rng.pick(minions)));
    foes[1].hp = foes[1].maxHp = Math.round(foes[1].hp * 0.7);
    foes[2].hp = foes[2].maxHp = Math.round(foes[2].hp * 0.7);
  } else if (nodeType === 'elite') {
    const pool = FOES.filter((f) => f.act === run.act && f.elite);
    foes = [foeInst(rng.pick(pool)), foeInst(rng.pick(FOES.filter((f) => f.act === run.act)))];
    foes[0].hp = foes[0].maxHp = Math.round(foes[0].hp * 1.5);
  } else {
    const pool = FOES.filter((f) => f.act === run.act);
    const count = rng.weighted([[1, 30], [2, 50], [3, 20]]);
    foes = Array.from({ length: count }, () => foeInst(rng.pick(pool)));
  }
  const combat = {
    foes, nodeType,
    drawPile: rng.shuffle(run.deck), hand: [], discard: [], exhaust: [],
    queue: [null, null, null],
    oil: 3, oilMax: 3, ward: 0, current: 0,
    powers: new Set(), turn: 0, targetIdx: 0,
    fx: [], over: false, won: false, firstCardPlayed: false,
  };
  run.combat = combat;
  run.screen = 'combat';
  for (const foe of foes) rollIntent(run, foe);
  fireCharms(run, 'combatStart');
  startTurn(run);
  return combat;
}

export function drawCards(run, n) {
  const c = run.combat;
  for (let i = 0; i < n; i++) {
    if (!c.drawPile.length) {
      if (!c.discard.length) return;
      c.drawPile = run.rng.shuffle(c.discard);
      c.discard = [];
    }
    if (c.hand.length < 10) c.hand.push(c.drawPile.pop());
  }
}

export function startTurn(run) {
  const c = run.combat;
  c.turn++;
  c.oil = c.oilMax + (c.powers.has('stormblood') ? 1 : 0);
  if (!c.powers.has('saltward')) c.ward = 0;
  c.queue = [null, null, null];
  c.firstCardPlayed = false;
  if (c.powers.has('lampheart')) heal(run, 2);
  if (c.powers.has('reefskin')) c.ward += 4;
  if (c.powers.has('oath')) c.ward += 6;
  fireCharms(run, 'turnStart');
  if (run.hp < run.maxHp / 2) fireCharms(run, 'lowHp');
  drawCards(run, 5 + (c.powers.has('deeplungs') ? 1 : 0) + (c.turn === 1 ? charmSum(run, 'combatStart', 'draw') : 0));
}

export function heal(run, n) {
  run.hp = Math.min(run.maxHp, run.hp + n);
}

// ------------------------------------------------------------------- charms

export function charmSum(run, trigger, effect) {
  return run.charms
    .filter((ch) => ch.trigger === trigger && ch.effect === effect)
    .reduce((sum, ch) => sum + ch.amount, 0);
}

function fireCharms(run, trigger, foe = null) {
  const c = run.combat;
  for (const ch of run.charms) {
    if (ch.trigger !== trigger) continue;
    if (ch.effect === 'ward' && c) c.ward += ch.amount;
    else if (ch.effect === 'heal') heal(run, ch.amount);
    else if (ch.effect === 'gold') run.gold += ch.amount;
    else if (ch.effect === 'aoe' && c) for (const f of c.foes) damageFoe(run, f, ch.amount, null);
    else if (ch.effect === 'draw' && c) drawCards(run, ch.amount);
    else if (ch.effect === 'brine' && foe) foe.brine += ch.amount;
    else if (ch.effect === 'current' && c) c.current += ch.amount;
    else if (ch.effect === 'maxHp') { run.maxHp += ch.amount; heal(run, ch.amount); }
  }
}

// ------------------------------------------------------------------- queue

export function queueCard(run, handIdx, phaseIdx) {
  const c = run.combat;
  const inst = c.hand[handIdx];
  if (!inst || c.queue[phaseIdx]) return false;
  const card = cardOf(inst);
  if (card.cost > c.oil) return false;
  c.oil -= card.cost;
  c.hand.splice(handIdx, 1);
  c.queue[phaseIdx] = inst;
  run.stats.cardsQueued++;
  if (phaseIdx === 2) run.stats.floodQueued++;
  if (phaseIdx === 2) {
    fireCharms(run, 'queueFlood');
    if (c.powers.has('moonbless')) heal(run, 3);
  }
  return true;
}

export function unqueueCard(run, phaseIdx) {
  const c = run.combat;
  const inst = c.queue[phaseIdx];
  if (!inst) return false;
  c.oil += cardOf(inst).cost;
  c.queue[phaseIdx] = null;
  c.hand.push(inst);
  return true;
}

export const floodMult = (run) => (run.combat.powers.has('floodcaller') ? 4 : 3);
export const phaseMult = (run, phaseIdx) =>
  phaseIdx === 2 ? floodMult(run) : PHASES[phaseIdx].mult;

// ------------------------------------------------------------- plan preview
// Simulate the queued turn without mutating: damage and ward per phase,
// incoming strikes after ward, kills. Feeds the PLAN line on the cover.

export function computePlan(run) {
  const c = run.combat;
  const target = c.foes[c.targetIdx] && c.foes[c.targetIdx].hp > 0
    ? c.foes[c.targetIdx] : c.foes.find((f) => f.hp > 0);
  let ward = c.ward;
  let targetHp = target ? target.hp + target.ward : 0;
  let totalDmg = 0, totalTaken = 0;
  const perPhase = [];
  for (let phase = 0; phase < 3; phase++) {
    const inst = c.queue[phase];
    let dmg = 0, wardGain = 0;
    if (inst) {
      const card = cardOf(inst);
      const mult = phaseMult(run, phase);
      for (const [kind, amount, hits] of card.ops) {
        if (kind === 'dmg') dmg += (amount + (inst.upgraded ? 3 : 0) + c.current) * mult * (hits || 1);
        if (kind === 'aoe') dmg += (amount + c.current) * mult;
        if (kind === 'ward') wardGain += (amount + (inst.upgraded ? 3 : 0)) * mult;
      }
      if (card.suit === 'lantern') wardGain += 3;
    }
    ward += wardGain;
    targetHp -= dmg;
    totalDmg += dmg;
    let incoming = 0;
    for (const foe of c.foes) {
      if (foe.hp <= 0 || !foe.intent || foe.intent.kind !== 'strike') continue;
      if (foe.intent.phase !== phase) continue;
      if (foe === target && targetHp <= 0) continue; // felled before it strikes
      incoming += Math.max(0, foe.intent.amount);
    }
    const blocked = Math.min(ward, incoming);
    ward -= blocked;
    const taken = incoming - blocked;
    totalTaken += taken;
    perPhase.push({ dmg, wardGain, incoming, taken });
  }
  return {
    perPhase, totalDmg, totalTaken,
    fellsTarget: !!target && targetHp <= 0,
    targetName: target ? target.name : '',
  };
}

export function planText(run) {
  const plan = computePlan(run);
  const names = ['EBB', 'FLOW', 'FLOOD'];
  const parts = [];
  const laterStrike = plan.perPhase.some((p) => p.incoming > 0);
  let wardSaid = false;
  plan.perPhase.forEach((p, i) => {
    if (p.wardGain > 0 && !wardSaid) {
      wardSaid = true;
      if (laterStrike && plan.totalTaken === 0) {
        const strikePhase = plan.perPhase.findIndex((q) => q.incoming > 0);
        parts.push('WARD ' + p.wardGain + ' BLOCKS ' + names[strikePhase] + ' STRIKE');
      } else if (p.incoming > 0) {
        parts.push('WARD ' + p.wardGain + ' BLOCKS ' + names[i] + ' STRIKE');
      } else parts.push('WARD +' + p.wardGain);
    }
    if (p.dmg > 0) parts.push(names[i] + ' = ' + p.dmg + ' DMG');
  });
  if (!parts.length) parts.push('QUEUE CARDS INTO THE TIDE');
  parts.push('TAKE ' + plan.totalTaken + ' HP');
  if (plan.fellsTarget) parts.push('FELLS ' + plan.targetName.replace(/^THE /, '') + '!');
  return 'PLAN: ' + parts.join(' · ');
}

// ------------------------------------------------------------------ resolve

function damageFoe(run, foe, amount, fx) {
  if (foe.hp <= 0 || amount <= 0) return 0;
  let dmg = amount;
  if (foe.expose > 0) dmg = Math.round(dmg * 1.5);
  const blocked = Math.min(foe.ward, dmg);
  foe.ward -= blocked;
  dmg -= blocked;
  foe.hp -= dmg;
  run.stats.dmg += dmg;
  if (fx) fx.push({ type: 'hit', foe, dmg, blocked });
  if (foe.hp <= 0 && !foe.counted) {
    foe.counted = true;
    run.stats.kills++;
    fireCharms(run, 'kill', foe);
    if (foe.isBoss) {
      run.stats.bosses.push(foe.name);
      fireCharms(run, 'bossKill', foe);
    }
    if (fx) fx.push({ type: 'kill', foe });
  }
  if (foe.isBoss && !foe.phase2 && foe.hp > 0 && foe.hp <= foe.maxHp / 2) {
    foe.phase2 = true;
    if (fx) fx.push({ type: 'phase2', foe });
  }
  return dmg;
}

function resolveCard(run, inst, phaseIdx, fx) {
  const c = run.combat;
  const card = cardOf(inst);
  const mult = phaseMult(run, phaseIdx);
  const target = c.foes[c.targetIdx] && c.foes[c.targetIdx].hp > 0
    ? c.foes[c.targetIdx] : c.foes.find((f) => f.hp > 0);
  let headlineDmg = 0;
  fx.push({ type: 'card', inst, phase: phaseIdx });
  for (const [kind, amount, hits] of card.ops) {
    const scaled = SCALING.has(kind) ? amount * mult : amount;
    if (kind === 'dmg' && target) {
      let per = amount + (inst.upgraded ? 3 : 0) + c.current;
      if (c.powers.has('galeforce')) per += 2;
      if (phaseIdx === 0 && c.powers.has('ebbwalker')) per += 3;
      if (phaseIdx === 0) per += charmSum(run, 'ebbCard', 'dmgBonus');
      if (!c.firstCardPlayed) per += charmSum(run, 'firstCard', 'dmgBonus');
      for (let h = 0; h < (hits || 1); h++) headlineDmg += damageFoe(run, target, per * mult, fx);
    } else if (kind === 'aoe') {
      for (const foe of c.foes) headlineDmg += damageFoe(run, foe, (amount + c.current) * mult, fx);
    } else if (kind === 'ward') {
      let gain = (amount + (inst.upgraded ? 3 : 0)) * mult;
      if (phaseIdx === 1) gain += charmSum(run, 'flowCard', 'wardBonus');
      c.ward += gain;
      fx.push({ type: 'ward', amount: gain });
    } else if (kind === 'draw') drawCards(run, amount);
    else if (kind === 'oil') c.oil += amount;
    else if (kind === 'brine' && target) target.brine += scaled;
    else if (kind === 'expose' && target) target.expose += amount;
    else if (kind === 'current') c.current += amount;
    else if (kind === 'heal') heal(run, scaled);
    else if (kind === 'delay' && target) target.delayShift += amount;
    else if (kind === 'weaken' && target) target.weaken += amount;
    else if (kind === 'ebbBonus' && target && phaseIdx === 0) headlineDmg += damageFoe(run, target, amount, fx);
    else if (kind === 'floodDraw' && phaseIdx === 2) drawCards(run, amount);
    else if (kind === 'power') {
      c.powers.add(amount);
      if (amount === 'oath') c.current += 2;
      fx.push({ type: 'power', name: card.name });
    }
  }
  // suit rider
  if (card.suit === 'salt' && target) target.brine += 2;
  if (card.suit === 'storm' && target) target.expose += 1;
  if (card.suit === 'lantern') c.ward += 3;
  c.firstCardPlayed = true;
  if (phaseIdx === 2) {
    run.stats.peakFlood = Math.max(run.stats.peakFlood, headlineDmg);
    fireCharms(run, 'floodResolve');
    if (c.powers.has('rising')) c.current += 1;
  }
  const exhausted = card.keywords.includes('EXHAUST') || card.type === 'power';
  (exhausted ? c.exhaust : c.discard).push(inst);
  // per-card ledger for the run-won TOP CARD panel
  const cs = run.stats.cardStats[card.id] || (run.stats.cardStats[card.id] = { played: 0, dmg: 0 });
  cs.played++;
  cs.dmg += headlineDmg;
  return headlineDmg;
}

function foeAct(run, foe, fx) {
  const c = run.combat;
  const intent = foe.intent;
  if (!intent || foe.hp <= 0) return;
  if (intent.kind === 'strike') {
    const incoming = Math.max(0, intent.amount);
    const blocked = Math.min(c.ward, incoming);
    c.ward -= blocked;
    const taken = incoming - blocked;
    run.hp -= taken;
    run.stats.taken += taken;
    fx.push({ type: 'strike', foe, dmg: taken, blocked, phase: intent.phase });
    if (taken > 0) {
      fireCharms(run, 'hurt', foe);
      if (c.powers.has('brineheart')) foe.brine += 2;
    }
  } else if (intent.kind === 'ward') {
    foe.ward += intent.amount;
    fx.push({ type: 'foeWard', foe, amount: intent.amount });
  } else if (intent.kind === 'buff') {
    foe.current += intent.amount;
    fx.push({ type: 'foeBuff', foe, amount: intent.amount });
  } else if (intent.kind === 'brine') {
    run.hp -= intent.amount;
    run.stats.taken += intent.amount;
    fx.push({ type: 'brined', foe, dmg: intent.amount });
  } else if (intent.kind === 'weaken') {
    c.current = Math.max(0, c.current - intent.amount);
    fx.push({ type: 'weaken', foe, amount: intent.amount });
  } else if (intent.kind === 'summon' && c.foes.filter((f) => f.hp > 0).length < 3) {
    const pool = FOES.filter((f) => f.act === run.act);
    const minion = foeInst(run.rng.pick(pool));
    minion.hp = minion.maxHp = Math.round(minion.hp * 0.6);
    rollIntent(run, minion);
    c.foes.push(minion);
    fx.push({ type: 'summon', foe: minion });
  }
}

export function releaseTide(run) {
  const c = run.combat;
  const fx = [];
  for (let phase = 0; phase < 3; phase++) {
    const inst = c.queue[phase];
    if (inst) resolveCard(run, inst, phase, fx);
    c.queue[phase] = null;
    for (const foe of c.foes) {
      if (foe.intent && foe.intent.phase === phase) foeAct(run, foe, fx);
    }
    if (checkCombatEnd(run)) break;
  }
  // brine ticks at end of turn
  for (const foe of c.foes) {
    if (foe.hp > 0 && foe.brine > 0) {
      const tick = foe.brine + charmSum(run, 'brineTick', 'brineBonus');
      foe.brine = Math.max(0, foe.brine - 1);
      damageFoe(run, foe, tick, fx);
      fx.push({ type: 'brineTick', foe, dmg: tick });
    }
    if (foe.expose > 0) foe.expose--;
  }
  c.discard.push(...c.hand);
  c.hand = [];
  c.fx = fx;
  if (!checkCombatEnd(run)) {
    for (const foe of c.foes) if (foe.hp > 0) rollIntent(run, foe);
    startTurn(run);
  }
  return fx;
}

export function checkCombatEnd(run) {
  const c = run.combat;
  if (!c || c.over) return true;
  if (run.hp <= 0) {
    c.over = true; c.won = false;
    run.over = 'lost';
    run.screen = 'ledger';
    return true;
  }
  if (c.foes.every((f) => f.hp <= 0)) {
    c.over = true; c.won = true;
    return true;
  }
  return false;
}

// ------------------------------------------------------------------ rewards

export function draftChoices(run) {
  const rng = run.rng;
  const pool = CARDS.filter((card) => card.rarity !== 'r' || rng.next() < 0.35);
  const picks = [];
  while (picks.length < 3) {
    const card = rng.weighted(pool.map((card) => [card,
      card.rarity === 'r' ? 1 : card.rarity === 'u' ? 4 : 10]));
    if (!picks.includes(card)) picks.push(card);
  }
  return picks;
}

export function combatRewards(run) {
  const c = run.combat;
  const gold = c.nodeType === 'boss' ? run.rng.int(90, 130)
    : c.nodeType === 'elite' ? run.rng.int(45, 70) : run.rng.int(18, 38);
  run.gold += gold;
  const rewards = { gold, charm: null, bottle: null };
  if (c.nodeType === 'elite' || c.nodeType === 'boss') {
    const unowned = CHARMS.filter((ch) => !run.charms.includes(ch));
    if (unowned.length) {
      rewards.charm = run.rng.pick(unowned);
      run.charms.push(rewards.charm);
    }
  }
  if (run.rng.next() < 0.35 && run.bottles.length < 3) {
    rewards.bottle = run.rng.pick(BOTTLES);
    run.bottles.push(rewards.bottle);
  }
  return rewards;
}

export function useBottle(run, idx) {
  const bottle = run.bottles[idx];
  const c = run.combat;
  if (!bottle || !c) return false;
  run.bottles.splice(idx, 1);
  const target = c.foes[c.targetIdx] && c.foes[c.targetIdx].hp > 0
    ? c.foes[c.targetIdx] : c.foes.find((f) => f.hp > 0);
  if (bottle.effect === 'heal') heal(run, bottle.amount);
  else if (bottle.effect === 'ward') c.ward += bottle.amount;
  else if (bottle.effect === 'dmg' && target) damageFoe(run, target, bottle.amount, c.fx);
  else if (bottle.effect === 'oil') c.oil += bottle.amount;
  else if (bottle.effect === 'draw') drawCards(run, bottle.amount);
  else if (bottle.effect === 'brineAll') for (const f of c.foes) f.brine += bottle.amount;
  else if (bottle.effect === 'exposeAll') for (const f of c.foes) f.expose += bottle.amount;
  else if (bottle.effect === 'current') c.current += bottle.amount;
  else if (bottle.effect === 'delayAll') for (const f of c.foes) if (f.hp > 0) f.delayShift += bottle.amount;
  else if (bottle.effect === 'weakenAll') for (const f of c.foes) if (f.hp > 0) f.weaken += bottle.amount;
  else if (bottle.effect === 'gold') run.gold += bottle.amount;
  else if (bottle.effect === 'brine' && target) target.brine += bottle.amount;
  checkCombatEnd(run);
  return true;
}

// --------------------------------------------------------------- room flow

export function enterNode(run, nodeId) {
  const node = mapNode(run, nodeId);
  run.nodeId = nodeId;
  run.visited.push(nodeId);
  run.room++;
  run.stats.roomTypes[node.type] = (run.stats.roomTypes[node.type] || 0) + 1;
  fireCharms(run, 'roomEnter');
  if (node.type === 'fight' || node.type === 'elite' || node.type === 'boss') {
    startCombat(run, node.type);
  } else if (node.type === 'event') {
    const pool = EVENTS.filter((e) => e.act === run.act);
    run.event = run.rng.pick(pool);
    run.screen = 'event';
  } else if (node.type === 'shop') {
    run.shop = {
      cards: draftChoices(run).map((card) => ({ card, price: card.rarity === 'r' ? 150 : card.rarity === 'u' ? 90 : 55 })),
      charm: run.rng.pick(CHARMS.filter((ch) => !run.charms.includes(ch))),
      charmPrice: 160, bottle: run.rng.pick(BOTTLES), bottlePrice: 45, removePrice: 75,
    };
    run.screen = 'shop';
  } else if (node.type === 'rest') {
    run.screen = 'rest';
  } else if (node.type === 'forge') {
    run.screen = 'forge';
  }
  return node;
}

export function afterCombat(run) {
  const c = run.combat;
  run.roomsCleared++;
  const rewards = combatRewards(run);
  if (c.nodeType === 'boss') {
    if (run.act >= 3) {
      run.over = 'won';
      run.screen = 'ledger';
      return rewards;
    }
    run.act++;
    run.room = 0;
    run.map = genMap(run.rng, run.act);
    run.nodeId = run.map[0][0].id;
    run.visited = [];
    heal(run, Math.round(run.maxHp * 0.3));
  }
  run.draft = draftChoices(run);
  run.lastRewards = rewards;
  run.screen = 'draft';
  return rewards;
}

export function applyEventChoice(run, choiceIdx) {
  const choice = run.event.choices[choiceIdx];
  const o = choice.outcome;
  if (o.gold) run.gold = Math.max(0, run.gold + o.gold);
  if (o.hp) run.hp += o.hp;
  if (o.heal) heal(run, o.heal);
  if (o.maxHp) { run.maxHp += o.maxHp; heal(run, o.maxHp); }
  if (o.relic) {
    const unowned = CHARMS.filter((ch) => !run.charms.includes(ch));
    if (unowned.length) run.charms.push(run.rng.pick(unowned));
  }
  if (o.bottle && run.bottles.length < 3) run.bottles.push(run.rng.pick(BOTTLES));
  if (o.card) run.deck.push(cardInst(run.rng.pick(draftChoices(run)).id));
  if (o.remove && run.deck.length > 5) run.deck.splice(run.rng.int(0, run.deck.length - 1), 1);
  if (o.upgrade) {
    const plain = run.deck.filter((inst) => !inst.upgraded);
    if (plain.length) run.rng.pick(plain).upgraded = true;
  }
  if (o.curse) run.deck.push(cardInst(run.rng.pick(CARDS.filter((c) => c.rarity === 'c')).id));
  run.roomsCleared++;
  if (run.hp <= 0) { run.over = 'lost'; run.screen = 'ledger'; }
  else run.screen = 'map';
}

// The run's hardest-working card, for the run-won TOP CARD panel.
export function topCard(run) {
  let best = null;
  for (const [id, cs] of Object.entries(run.stats.cardStats || {})) {
    if (!best || cs.dmg > best.dmg || (cs.dmg === best.dmg && cs.played > best.played)) {
      best = { card: CARDS[Number(id)], played: cs.played, dmg: cs.dmg };
    }
  }
  return best;
}

export function runScore(run) {
  const s = run.stats;
  return run.roomsCleared * 40 + s.kills * 15 + s.bosses.length * 300 +
    Math.round(s.dmg / 4) + (run.over === 'won' ? 1000 : 0) + run.hp * 2;
}

export function runGrade(run) {
  const score = runScore(run);
  if (run.over !== 'won') return score > 1800 ? 'B' : score > 1100 ? 'C' : 'D';
  return score > 3200 ? 'S' : score > 2600 ? 'A' : 'B';
}

// ---------------------------------------------------------------------- bot
// Greedy bot for simulation checks: ward before the earliest strike phase,
// biggest attack to FLOOD, fill remaining slots by value.

export function botTurn(run) {
  const c = run.combat;
  const strikes = c.foes.filter((f) => f.hp > 0 && f.intent && f.intent.kind === 'strike');
  const earliestStrike = strikes.length ? Math.min(...strikes.map((f) => f.intent.phase)) : 3;
  const incoming = strikes.reduce((sum, f) => sum + Math.max(0, f.intent.amount), 0);
  const value = (inst, phase) => {
    const card = cardOf(inst);
    let v = 0;
    for (const [kind, amount] of card.ops) {
      if (kind === 'dmg' || kind === 'aoe') v += amount * phaseMult(run, phase);
      if (kind === 'ward') v += amount * phaseMult(run, phase) * (incoming > c.ward ? 1.2 : 0.4);
      if (kind === 'draw') v += amount * 4;
      if (kind === 'current') v += amount * 6;
      if (kind === 'heal') v += amount * (run.hp < run.maxHp * 0.6 ? 1 : 0.3);
      if (kind === 'power') v += 14;
    }
    return v / (card.cost + 0.6);
  };
  for (let phase = 2; phase >= 0; phase--) {
    let best = -1, bestValue = 0;
    c.hand.forEach((inst, i) => {
      const card = cardOf(inst);
      if (card.cost > c.oil) return;
      let v = value(inst, phase);
      if (card.type === 'ward' && phase > earliestStrike) v *= 0.25;
      if (v > bestValue) { bestValue = v; best = i; }
    });
    if (best >= 0 && bestValue > 2) queueCard(run, best, phase);
  }
  // target the weakest foe
  let weakest = -1, weakestHp = Infinity;
  c.foes.forEach((f, i) => { if (f.hp > 0 && f.hp < weakestHp) { weakestHp = f.hp; weakest = i; } });
  if (weakest >= 0) c.targetIdx = weakest;
  return releaseTide(run);
}

export function simulateRun(seed, keeperIdx = 0) {
  const run = newRun(seed, keeperIdx);
  let guard = 0;
  while (!run.over && guard++ < 400) {
    if (run.screen === 'map') {
      const node = mapNode(run, run.nodeId);
      const options = run.visited.length === 0 ? [run.nodeId] : node.next;
      if (!options.length) break;
      enterNode(run, run.rng.pick(options));
    } else if (run.screen === 'combat') {
      let turns = 0;
      while (!run.combat.over && turns++ < 60) botTurn(run);
      if (run.over) break;
      afterCombat(run);
    } else if (run.screen === 'draft') {
      const pick = run.draft[0];
      if (pick) run.deck.push(cardInst(pick.id));
      run.screen = 'map';
    } else if (run.screen === 'event') {
      applyEventChoice(run, 0);
    } else if (run.screen === 'rest') {
      heal(run, Math.round(run.maxHp * 0.3));
      run.roomsCleared++;
      run.screen = 'map';
    } else if (run.screen === 'forge') {
      const plain = run.deck.filter((inst) => !inst.upgraded);
      if (plain.length) run.rng.pick(plain).upgraded = true;
      run.roomsCleared++;
      run.screen = 'map';
    } else if (run.screen === 'shop') {
      run.roomsCleared++;
      run.screen = 'map';
    } else break;
  }
  return run;
}
