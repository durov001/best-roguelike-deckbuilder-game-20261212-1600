// FLOODMARK rendering: paper-ephemera ledger HUD over a dark sea scene.
// Cream panels, ink-navy type, gold for the flood. Every number on screen
// is real game state. Hit regions are registered per frame for input.js.

import { PAL, drawScene, drawKeeper, drawCreature, drawMotif, vignette } from './art.js';
import { PHASES, SUITS, VOLUME_TILES, CARDS, CHARMS, FOES, BOSSES, EVENTS, BOTTLES,
  SCALING, POWER_TEXT, cardHeadline, cardEffectText } from './data.js';
import { cardOf, computePlan, planText, phaseMult, runScore, runGrade, previewIntent, topCard } from './state.js';

export const W = 1280;
export const H = 800;
export const regions = [];

const SERIF = 'Georgia, "Times New Roman", serif';
const SANS = '"Helvetica Neue", Arial, sans-serif';

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function panel(ctx, x, y, w, h, fill = PAL.cream, stroke = PAL.goldDeep) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 3;
  rr(ctx, x, y, w, h, 10);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.restore();
  rr(ctx, x, y, w, h, 10);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 2;
  ctx.stroke();
  // inner gold rule — ledger trim on every panel
  rr(ctx, x + 3.5, y + 3.5, w - 7, h - 7, 8);
  ctx.strokeStyle = 'rgba(232,182,76,0.45)';
  ctx.lineWidth = 1.2;
  ctx.stroke();
}

function text(ctx, str, x, y, size, color = PAL.ink, align = 'left', font = SANS, weight = '700') {
  ctx.fillStyle = color;
  ctx.font = weight + ' ' + size + 'px ' + font;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function wrap(ctx, str, x, y, maxW, size, color, lineH, align = 'center') {
  ctx.font = '600 ' + size + 'px ' + SANS;
  const words = str.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const trial = line ? line + ' ' + word : word;
    if (ctx.measureText(trial).width > maxW && line) { lines.push(line); line = word; }
    else line = trial;
  }
  if (line) lines.push(line);
  lines.forEach((l, i) => text(ctx, l, x, y + i * lineH, size, color, align, SANS, '600'));
  return lines.length;
}

function chip(ctx, str, x, y, fill, color = '#fff', size = 15) {
  ctx.font = '800 ' + size + 'px ' + SANS;
  const w = ctx.measureText(str).width + 22;
  rr(ctx, x - w / 2, y - 14, w, 28, 14);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  text(ctx, str, x, y + 1, size, color, 'center', SANS, '800');
  return w;
}

function hpBar(ctx, x, y, w, hp, maxHp, label) {
  rr(ctx, x - w / 2, y, w, 20, 6);
  ctx.fillStyle = 'rgba(6,18,30,0.75)';
  ctx.fill();
  const frac = Math.max(0, hp / maxHp);
  if (frac > 0) {
    rr(ctx, x - w / 2 + 2, y + 2, (w - 4) * frac, 16, 5);
    ctx.fillStyle = frac > 0.35 ? '#c0392b' : '#e4572e';
    ctx.fill();
  }
  text(ctx, label, x, y + 11, 14, '#fff', 'center', SANS, '800');
}

const suitOf = (card) => SUITS.find((s) => s.id === card.suit);

// -------------------------------------------------------------------- cards

export function drawCard(ctx, inst, x, y, w, h, opts = {}) {
  const card = cardOf(inst);
  const suit = suitOf(card);
  const phase = opts.phase ?? 2;
  ctx.save();
  if (opts.angle) { ctx.translate(x + w / 2, y + h / 2); ctx.rotate(opts.angle); ctx.translate(-w / 2, -h / 2); x = 0; y = 0; }
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = opts.lift ? 22 : 10;
  ctx.shadowOffsetY = opts.lift ? 10 : 4;
  rr(ctx, x, y, w, h, 12);
  const face = ctx.createLinearGradient(x, y, x, y + h);
  face.addColorStop(0, '#fdf6e0');
  face.addColorStop(1, PAL.creamDim);
  ctx.fillStyle = face;
  ctx.fill();
  ctx.shadowColor = 'transparent';
  rr(ctx, x, y, w, h, 12);
  ctx.strokeStyle = opts.selected ? PAL.gold : card.gilded ? PAL.goldDeep : suit.color;
  ctx.lineWidth = opts.selected ? 4 : card.gilded ? 3.5 : 2.5;
  ctx.stroke();
  rr(ctx, x + 5, y + 5, w - 10, h - 10, 9);
  ctx.strokeStyle = card.gilded ? 'rgba(201,143,46,0.75)' : 'rgba(16,38,59,0.25)';
  ctx.lineWidth = card.gilded ? 1.8 : 1.2;
  ctx.stroke();

  // cost orb
  const orb = ctx.createRadialGradient(x + 14, y + 12, 3, x + 18, y + 18, 20);
  orb.addColorStop(0, '#f4cf7d');
  orb.addColorStop(1, PAL.goldDeep);
  ctx.fillStyle = orb;
  ctx.beginPath(); ctx.arc(x + 18, y + 18, 16, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(90,60,10,0.8)';
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, String(card.cost), x + 18, y + 19, 19, PAL.ink, 'center', SANS, '900');

  // suit + type tag
  const tag = suit.name + ' · ' + card.type.toUpperCase();
  ctx.font = '800 11px ' + SANS;
  const tagW = ctx.measureText(tag).width + 14;
  rr(ctx, x + w - tagW - 8, y + 8, tagW, 19, 6);
  ctx.fillStyle = suit.color;
  ctx.fill();
  text(ctx, tag, x + w - tagW / 2 - 8, y + 18, 11, '#fff', 'center', SANS, '800');

  // name
  let nameSize = 17;
  ctx.font = '900 ' + nameSize + 'px ' + SANS;
  while (ctx.measureText(card.name).width > w - 16 && nameSize > 9.5) {
    nameSize -= 0.5;
    ctx.font = '900 ' + nameSize + 'px ' + SANS;
  }
  const u = h / 222; // interior layout unit
  text(ctx, card.name + (inst.upgraded ? ' +' : ''), x + w / 2, y + 41 * u, nameSize, PAL.ink, 'center', SANS, '900');

  // art window
  const ax = x + 12, ay = y + 50 * u, aw = w - 24, ah = 50 * u;
  rr(ctx, ax, ay, aw, ah, 7);
  const artBg = ctx.createLinearGradient(ax, ay, ax, ay + ah);
  artBg.addColorStop(0, '#1d4a63');
  artBg.addColorStop(1, '#0c2236');
  ctx.fillStyle = artBg;
  ctx.fill();
  ctx.save();
  rr(ctx, ax, ay, aw, ah, 7);
  ctx.clip();
  ctx.strokeStyle = 'rgba(158,216,192,0.35)';
  ctx.lineWidth = 1.6;
  for (let row = 0; row < 3; row++) {
    ctx.beginPath();
    for (let px = 0; px <= aw; px += 8) {
      const py = ay + ah * (0.68 + row * 0.13) + Math.sin(px * 0.09 + row * 2) * 2.4;
      if (px === 0) ctx.moveTo(ax + px, py); else ctx.lineTo(ax + px, py);
    }
    ctx.stroke();
  }
  drawMotif(ctx, card.motif, ax + aw / 2, ay + ah * 0.44, aw * 0.8, ah * 0.85, suit.color);
  ctx.restore();
  rr(ctx, ax, ay, aw, ah, 7);
  ctx.strokeStyle = 'rgba(16,38,59,0.5)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  // keyword + gilded chips ride on the art window corners
  if (card.keywords.length) {
    const kw = card.keywords.join(' · ');
    ctx.font = '800 10px ' + SANS;
    const kwW = ctx.measureText(kw).width + 12;
    rr(ctx, ax + 4, ay + ah - 19, kwW, 15, 5);
    ctx.fillStyle = 'rgba(6,18,30,0.85)';
    ctx.fill();
    text(ctx, kw, ax + 4 + kwW / 2, ay + ah - 11, 10, PAL.cream, 'center', SANS, '800');
  }
  if (card.gilded) {
    rr(ctx, ax + aw - 52, ay + 4, 48, 15, 5);
    ctx.fillStyle = PAL.goldDeep;
    ctx.fill();
    text(ctx, 'GILDED', ax + aw - 28, ay + 12, 10, '#fff', 'center', SANS, '900');
  }

  // headline number at the queued phase
  const head = cardHeadline(card, phase, inst.upgraded);
  const headColor = head.kind === 'ward' || head.kind === 'heal' ? PAL.seafoamDim
    : head.kind === 'power' ? PAL.goldDeep : PAL.coral;
  text(ctx, head.label, x + w / 2, y + 116 * u, 26, headColor, 'center', SANS, '900');
  if (phase !== 0) {
    text(ctx, PHASES[phase].name + ' x' + (opts.mult ?? PHASES[phase].mult),
      x + w / 2, y + 134 * u, 12, suit.color, 'center', SANS, '800');
  }

  // effect text + rider
  wrap(ctx, cardEffectText(card), x + w / 2, y + 148 * u, w - 20, 11.5, PAL.inkSoft, 13.5);

  // footer: twist line tying the card to the flood, then the three
  // tide-form numbers in phase-tinted cells — legible, never clipped
  const forms = [0, 1, 2].map((p) => cardHeadline(card, p, inst.upgraded));
  const flood = forms[2];
  const twist = flood.kind === 'power' ? 'POWER — LASTS THE COMBAT'
    : flood.kind === 'draw' || flood.kind === 'current' ? 'SAME AT EVERY TIDE'
    : 'HOLD FOR FLOOD → ' + flood.label;
  const fy = y + h - 42;
  rr(ctx, x + 6, fy, w - 12, 36, 8);
  ctx.fillStyle = 'rgba(16,38,59,0.14)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(201,143,46,0.55)';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  let twistSize = 13;
  ctx.font = '900 ' + twistSize + 'px ' + SANS;
  while (ctx.measureText(twist).width > w - 18 && twistSize > 9.5) {
    twistSize -= 0.5;
    ctx.font = '900 ' + twistSize + 'px ' + SANS;
  }
  text(ctx, twist, x + w / 2, fy + 10, twistSize, '#8a5a10', 'center', SANS, '900');
  const cellW = (w - 16) / 3;
  const cellFills = ['rgba(38,84,110,0.92)', 'rgba(18,96,90,0.92)', 'rgba(122,84,18,0.95)'];
  for (let p = 0; p < 3; p++) {
    const cx0 = x + 8 + p * cellW;
    rr(ctx, cx0 + 1, fy + 18, cellW - 2, 15, 4);
    ctx.fillStyle = cellFills[p];
    ctx.fill();
    const numMatch = forms[p].label.match(/\d+(?:x\d+)?/);
    const num = numMatch ? numMatch[0] : '—';
    const cellText = PHASES[p].name + ' ' + num;
    let cellSize = 11;
    ctx.font = '800 ' + cellSize + 'px ' + SANS;
    while (ctx.measureText(cellText).width > cellW - 6 && cellSize > 8.5) {
      cellSize -= 0.5;
      ctx.font = '800 ' + cellSize + 'px ' + SANS;
    }
    text(ctx, cellText, cx0 + cellW / 2, fy + 26, cellSize, '#fff', 'center', SANS, '800');
  }
  ctx.restore();
}

// ------------------------------------------------------------------- combat

const SLOT_X = [300, 640, 980];
const SLOT_W = 320;

// ROADWRIGHT-grammar top stat bar: name, HP, gold, act/room, deck, charms,
// MAP [M] and CODEX [C] buttons — every number real run state.
function statPill(ctx, label, x, y, color = PAL.cream) {
  ctx.font = '800 15px ' + SANS;
  const w = ctx.measureText(label).width + 26;
  rr(ctx, x, y, w, 30, 8);
  ctx.fillStyle = 'rgba(16,38,59,0.88)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(201,143,46,0.65)';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  text(ctx, label, x + w / 2, y + 16, 15, color, 'center', SANS, '800');
  return w;
}

function drawHeart(ctx, x, y, s, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, s * 0.85);
  ctx.bezierCurveTo(-s * 1.15, s * 0.1, -s * 0.72, -s * 0.75, 0, -s * 0.28);
  ctx.bezierCurveTo(s * 0.72, -s * 0.75, s * 1.15, s * 0.1, 0, s * 0.85);
  ctx.fill();
  ctx.restore();
}

function drawTopBar(ctx, run) {
  text(ctx, 'FLOODMARK', 24, 24, 26, PAL.gold, 'left', SERIF, '900');
  const roomNo = (run.act - 1) * 17 + Math.max(1, run.room);
  let x = 216;
  const hpLabel = run.hp + '/' + run.maxHp;
  ctx.font = '800 15px ' + SANS;
  const hpW = ctx.measureText(hpLabel).width + 52;
  rr(ctx, x, 8, hpW, 30, 8);
  ctx.fillStyle = 'rgba(16,38,59,0.88)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(201,143,46,0.65)';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  drawHeart(ctx, x + 19, 22, 9, '#e4572e');
  text(ctx, hpLabel, x + 34 + ctx.measureText(hpLabel).width / 2, 24, 15, PAL.cream, 'center', SANS, '800');
  x += hpW + 8;
  x += statPill(ctx, 'GOLD ' + run.gold, x, 8, PAL.gold) + 8;
  x += statPill(ctx, 'ACT ' + run.act + ' · ROOM ' + roomNo + ' OF 51', x, 8) + 8;
  x += statPill(ctx, 'DECK ' + run.deck.length, x, 8) + 8;
  x += statPill(ctx, 'CHARMS ' + run.charms.length, x, 8) + 8;
  // MAP / CODEX buttons, right-aligned like the winning cover
  for (const [label, action, bx] of [['MAP  [M]', 'openMap', W - 248], ['CODEX  [C]', 'openCodex', W - 128]]) {
    rr(ctx, bx, 8, 112, 30, 8);
    ctx.fillStyle = 'rgba(16,38,59,0.92)';
    ctx.fill();
    ctx.strokeStyle = PAL.goldDeep;
    ctx.lineWidth = 1.6;
    ctx.stroke();
    text(ctx, label, bx + 56, 24, 14.5, PAL.cream, 'center', SANS, '900');
    regions.push({ x: bx, y: 8, w: 112, h: 30, action });
  }
}

// Thesis banner: the dilemma in plain words, suit dots at both ends —
// ROADWRIGHT's banner grammar carrying our tide-ladder twist.
function drawThesisBanner(ctx) {
  panel(ctx, 24, 46, 700, 60, 'rgba(10,26,44,0.92)', PAL.goldDeep);
  for (const dx of [52, 696]) {
    SUITS.forEach((suit, i) => {
      ctx.fillStyle = suit.color;
      ctx.beginPath();
      ctx.arc(dx + (i % 2) * 13 - 6, 68 + Math.floor(i / 2) * 15, 4.6, 0, Math.PI * 2);
      ctx.fill();
    });
  }
  text(ctx, 'Queue a card for the FLOOD and it hits x3.', 374, 68, 21, PAL.cream, 'center', SANS, '900');
  text(ctx, 'Play it early at x1 — or eat their marked strike.', 374, 92, 15.5, PAL.creamDim, 'center', SANS, '700');
}

// TIDE AHEAD payoff panel (ROAD AHEAD grammar): what resolves in each
// phase this turn, computed from the queued cards, plus the boss clock.
function drawTideAhead(ctx, run) {
  const c = run.combat;
  const plan = computePlan(run);
  panel(ctx, 736, 46, 520, 60, 'rgba(10,26,44,0.92)', PAL.goldDeep);
  text(ctx, 'TIDE AHEAD · WHAT RESOLVES WHEN', 996, 59, 12, PAL.gold, 'center', SANS, '900');
  for (let phase = 0; phase < 3; phase++) {
    const cx = 802 + phase * 122;
    const p = plan.perPhase[phase];
    text(ctx, PHASES[phase].name + ' x' + phaseMult(run, phase), cx, 76, 14, PHASES[phase].color, 'center', SANS, '900');
    const bits = [];
    if (p.dmg > 0) bits.push(p.dmg + ' DMG');
    if (p.wardGain > 0) bits.push('+' + p.wardGain + ' WARD');
    const main = bits.length ? bits.join(' · ') : '—';
    if (p.incoming > 0) {
      const strike = 'STRIKE ' + p.incoming;
      ctx.font = '800 12px ' + SANS;
      const wMain = ctx.measureText(main).width;
      const wStrike = ctx.measureText(strike).width;
      const total = wMain + 8 + wStrike;
      text(ctx, main, cx - total / 2, 95, 12, PAL.cream, 'left', SANS, '800');
      text(ctx, strike, cx - total / 2 + wMain + 8, 95, 12, '#ff8a70', 'left', SANS, '900');
    } else {
      text(ctx, main, cx, 95, 12.5,
        bits.length ? PAL.cream : 'rgba(247,239,219,0.45)', 'center', SANS, '800');
    }
  }
  const boss = c.foes.find((f) => f.isBoss && f.hp > 0);
  const bx = 802 + 3 * 122;
  text(ctx, 'BOSS', bx, 78, 14, '#ffb59d', 'center', SANS, '900');
  text(ctx, boss ? 'THIS ROOM' : 'IN ' + Math.max(1, 17 - run.room) + ' ROOMS',
    bx, 96, 12.5, PAL.cream, 'center', SANS, '800');
}

function drawTideStrip(ctx, run, ui) {
  const c = run.combat;
  for (let phase = 0; phase < 3; phase++) {
    const x = SLOT_X[phase] - SLOT_W / 2;
    const inst = c.queue[phase];
    const mult = phaseMult(run, phase);
    const fills = ['rgba(38,84,110,0.92)', 'rgba(18,96,90,0.92)', 'rgba(122,84,18,0.94)'];
    panel(ctx, x, 114, SLOT_W, 62, fills[phase], PHASES[phase].color);
    text(ctx, PHASES[phase].name + ' x' + mult, x + 14, 132, 16, PHASES[phase].color, 'left', SANS, '900');
    // enemy strike markers on this phase
    const strikers = c.foes.filter((f) => f.hp > 0 && f.intent && f.intent.kind === 'strike' && f.intent.phase === phase);
    if (strikers.length) {
      const dmg = strikers.reduce((s, f) => s + Math.max(0, f.intent.amount), 0);
      chip(ctx, 'STRIKE ' + dmg, x + SLOT_W - 58, 132, PAL.coral, '#fff', 13);
    }
    if (inst) {
      const card = cardOf(inst);
      const head = cardHeadline(card, phase, inst.upgraded);
      let nameSize = 16;
      ctx.font = '900 ' + nameSize + 'px ' + SANS;
      while (ctx.measureText(card.name).width > SLOT_W - 118 && nameSize > 10) {
        nameSize -= 1;
        ctx.font = '900 ' + nameSize + 'px ' + SANS;
      }
      text(ctx, card.name, x + 14, 156, nameSize, '#fff', 'left', SANS, '900');
      text(ctx, head.label, x + SLOT_W - 14, 156, 19,
        head.kind === 'ward' ? '#9fe8d8' : '#ffd9a8', 'right', SANS, '900');
      text(ctx, suitOf(card).rider, x + 14, 169, 10.5, 'rgba(255,255,255,0.75)', 'left', SANS, '700');
    } else {
      text(ctx, ui.selected >= 0 ? 'CLICK TO QUEUE HERE' : 'QUEUE A CARD HERE',
        x + SLOT_W / 2, 156, 14, 'rgba(255,255,255,0.55)', 'center', SANS, '800');
    }
    if (phase < 2) {
      text(ctx, '→', SLOT_X[phase] + SLOT_W / 2 + 10, 145, 24, PAL.creamDim, 'center', SANS, '900');
    }
    regions.push({ x, y: 114, w: SLOT_W, h: 62, action: 'slot', phase });
  }
  // PLAN line
  panel(ctx, 140, 184, 1000, 32, 'rgba(16,38,59,0.9)', PAL.goldDeep);
  text(ctx, planText(run), 640, 201, 16.5, PAL.cream, 'center', SANS, '800');
  // tutorial strip on a dark backing for legibility
  ctx.fillStyle = 'rgba(6,18,30,0.55)';
  rr(ctx, 245, 222, 790, 27, 8);
  ctx.fill();
  text(ctx, 'HOW TO PLAY:  1 CLICK A CARD   2 QUEUE IT — EBB x1 · FLOW x2 · FLOOD x3   3 WARD BEFORE THEIR STRIKE   [E] RELEASE',
    640, 236, 13.5, 'rgba(247,239,219,0.95)', 'center', SANS, '800');
}

function intentLabel(foe) {
  const i = foe.intent;
  if (!i) return '';
  if (i.kind === 'strike') return 'STRIKES ' + PHASES[i.phase].name + ' · ' + Math.max(0, i.amount) + ' DMG';
  if (i.kind === 'ward') return 'WARDS +' + i.amount;
  if (i.kind === 'buff') return 'GATHERS CURRENT +' + i.amount;
  if (i.kind === 'brine') return 'BRINES YOU ' + i.amount;
  if (i.kind === 'weaken') return 'DAMPENS YOUR CURRENT';
  if (i.kind === 'summon') return 'CALLS THE DEEP';
  return i.kind.toUpperCase();
}

// Short form for the NEXT/THEN line under each foe.
function intentShort(i) {
  if (!i) return '—';
  if (i.kind === 'strike') return 'HIT ' + PHASES[i.phase].name + ' ' + Math.max(0, i.amount);
  if (i.kind === 'ward') return 'WARD +' + i.amount;
  if (i.kind === 'buff') return 'CURRENT +' + i.amount;
  if (i.kind === 'brine') return 'BRINE ' + i.amount;
  if (i.kind === 'weaken') return 'DAMPEN';
  if (i.kind === 'summon') return 'SUMMON';
  return i.kind.toUpperCase();
}

// NEXT (this turn) · THEN (next turn, from the foe's pattern) — two-step
// intent read, ROADWRIGHT grammar, under every foe.
function nextThenPill(ctx, foe, x, y) {
  const next = 'NEXT ' + intentShort(foe.intent);
  const then = 'THEN ' + intentShort(previewIntent(foe));
  ctx.font = '800 11.5px ' + SANS;
  const wNext = ctx.measureText(next).width;
  const wThen = ctx.measureText(then).width;
  const w = wNext + wThen + 28;
  rr(ctx, x - w / 2, y - 11, w, 22, 11);
  ctx.fillStyle = 'rgba(6,18,30,0.88)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(232,182,76,0.6)';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  text(ctx, next, x - w / 2 + 9, y + 1, 11.5, '#ffb59d', 'left', SANS, '800');
  text(ctx, '·', x - w / 2 + 9 + wNext + 5, y + 1, 11.5, PAL.creamDim, 'left', SANS, '800');
  text(ctx, then, x - w / 2 + 9 + wNext + 15, y + 1, 11.5, '#9fe8d8', 'left', SANS, '800');
}

const KIND_HEIGHT = {
  crab: 1.6, hermit: 1.6, jelly: 1.95, angler: 2.05, shark: 1.65, whale: 1.65,
  eel: 1.65, serpent: 1.65, drowned: 2.5, siren: 2.1, squid: 2.15,
  turtle: 1.45, barnacle: 1.45, ray: 1.55, urchin: 1.7, gull: 1.8,
};

function drawCombatScene(ctx, run, ui, t) {
  const c = run.combat;
  drawScene(ctx, W, H, run.act, t);
  const groundY = 494;
  const chipsLater = []; // intent/status chips draw after the tide strip
  // keeper
  drawKeeper(ctx, 168, groundY, 118, run.keeper.id);
  if (c.ward > 0) chip(ctx, 'WARD ' + c.ward, 92, groundY - 196, PAL.seafoamDim, '#fff', 15);
  if (c.current > 0) chip(ctx, 'CURRENT +' + c.current, 92, groundY - 232, '#3a6ea5', '#fff', 13);
  hpBar(ctx, 168, groundY + 2, 190, run.hp, run.maxHp, run.hp + ' / ' + run.maxHp + ' HP');
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.8)'; ctx.shadowBlur = 5;
  text(ctx, run.keeper.name, 168, groundY + 34, 14, PAL.cream, 'center', SANS, '900');
  ctx.restore();
  const powerNames = [...c.powers].map((p) => p.toUpperCase());
  const keeperLine = powerNames.length
    ? 'POWER: ' + powerNames.join(' · ')
    : 'WARD ' + c.ward + ' · OIL ' + c.oil + '/' + c.oilMax;
  ctx.font = '800 12.5px ' + SANS;
  const klW = ctx.measureText(keeperLine).width + 24;
  rr(ctx, 168 - klW / 2, groundY + 43, klW, 21, 10);
  ctx.fillStyle = 'rgba(6,18,30,0.88)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(232,182,76,0.6)';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  text(ctx, keeperLine, 168, groundY + 54, 12.5, PAL.gold, 'center', SANS, '800');

  // foes: boss center, others right
  const alive = c.foes.map((foe, idx) => ({ foe, idx })).filter(({ foe }) => foe.hp > 0);
  const bossEntry = alive.find(({ foe }) => foe.isBoss);
  const others = alive.filter(({ foe }) => !foe.isBoss);
  const spots = [];
  if (bossEntry) spots.push({ ...bossEntry, x: 600, s: 122 });
  const otherX = bossEntry ? [905, 1125] : [620, 905, 1125].slice(0, others.length);
  if (!bossEntry && others.length === 1) otherX[0] = 760;
  if (!bossEntry && others.length === 2) { otherX[0] = 640; otherX[1] = 980; }
  others.forEach((entry, i) => spots.push({ ...entry, x: otherX[i] ?? 1125, s: 108, pillDx: others.length > 1 ? (i === 0 ? -12 : 12) : 0 }));
  for (const { foe, idx, x, s, pillDx } of spots) {
    const isTarget = idx === c.targetIdx;
    if (foe.isBoss) {
      const glow = ctx.createRadialGradient(x, groundY - s, 20, x, groundY - s, s * 1.9);
      glow.addColorStop(0, 'rgba(232,182,76,0.3)');
      glow.addColorStop(1, 'rgba(232,182,76,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(x - s * 2, groundY - s * 3, s * 4, s * 3.4);
    }
    drawCreature(ctx, foe.kind, x, groundY, s, run.act, foe.isBoss, t);
    const heightF = KIND_HEIGHT[foe.kind] ?? 1.8;
    const chipY = Math.max(266, groundY - s * heightF - 16);
    const chipX = foe.isBoss ? x - 178 : x;
    chipsLater.push(() => {
      chip(ctx, intentLabel(foe), chipX, chipY,
        foe.intent && foe.intent.kind === 'strike' ? PAL.coral : '#2a5a74', '#fff', 14);
      const statuses = [];
      if (foe.brine > 0) statuses.push(['BRINED ' + foe.brine, '#2a9d8f']);
      if (foe.expose > 0) statuses.push(['EXPOSED ' + foe.expose, '#b23a2e']);
      if (foe.current > 0) statuses.push(['CURRENT +' + foe.current, '#3a6ea5']);
      if (foe.weaken > 0) statuses.push(['WEAKENED ' + foe.weaken, '#5c6e7a']);
      let sx = chipX - (statuses.length - 1) * 58;
      for (const [label, color] of statuses) {
        chip(ctx, label, sx, chipY + 33, color, '#fff', 11.5);
        sx += 116;
      }
    });
    if (isTarget) {
      ctx.strokeStyle = PAL.gold;
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.ellipse(x, groundY - s * 0.85, s * 0.95, s * 1.05, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    hpBar(ctx, x, groundY + 2, foe.isBoss ? 250 : 190, foe.hp, foe.maxHp,
      foe.hp + ' / ' + foe.maxHp + ' HP' + (foe.ward > 0 ? ' · WARD ' + foe.ward : ''));
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.8)'; ctx.shadowBlur = 5;
    text(ctx, foe.name + (foe.phase2 ? ' · PHASE II' : ''), x, groundY + 34, foe.isBoss ? 16 : 14,
      PAL.cream, 'center', SANS, '900');
    ctx.restore();
    nextThenPill(ctx, foe, x + (pillDx || 0), groundY + 54);
    regions.push({ x: x - s, y: groundY - s * 2.1, w: s * 2, h: s * 2.2, action: 'target', idx });
  }

  // card mid-flight (peak moment, staged or animated)
  if (ui.flying) {
    const f = ui.flying;
    drawCard(ctx, f.inst, f.x, f.y, 168, 236, { phase: f.phase, angle: f.angle || -0.06, lift: true, mult: f.mult });
    if (f.burst) {
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.65)';
      ctx.shadowBlur = 8;
      text(ctx, f.burst, f.x + 282, f.y + 88, 56, '#fff', 'center', SANS, '900');
      ctx.restore();
      text(ctx, f.burst, f.x + 282, f.y + 88, 56, PAL.coral, 'center', SANS, '900');
    }
    if (f.burstSub) chip(ctx, f.burstSub, f.x + 282, f.y + 138, PAL.coral, '#fff', 16);
  }

  // floating numbers
  for (const fl of ui.floaters || []) {
    ctx.globalAlpha = Math.max(0, 1 - fl.age / 1.4);
    text(ctx, fl.text, fl.x, fl.y - fl.age * 46, fl.size || 30, fl.color, 'center', SANS, '900');
    ctx.globalAlpha = 1;
  }
  return chipsLater;
}

function drawHand(ctx, run, ui) {
  const c = run.combat;
  // energy orb + deck counts
  const ox = 92, oy = 658;
  const orb = ctx.createRadialGradient(ox - 12, oy - 14, 6, ox, oy, 56);
  orb.addColorStop(0, '#f4cf7d');
  orb.addColorStop(1, PAL.goldDeep);
  ctx.fillStyle = orb;
  ctx.beginPath(); ctx.arc(ox, oy, 54, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(90,60,10,0.85)';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.beginPath(); ctx.arc(ox, oy, 46, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255,246,220,0.55)';
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, c.oil + '/' + c.oilMax, ox, oy - 8, 34, PAL.ink, 'center', SANS, '900');
  text(ctx, 'OIL', ox, oy + 20, 15, PAL.ink, 'center', SANS, '900');
  text(ctx, 'DECK ' + run.deck.length + ' · DRAW ' + c.drawPile.length, ox, oy + 66, 14, PAL.cream, 'center', SANS, '800');
  text(ctx, c.drawPile.length <= 5 ? 'RESHUFFLE SOON' : 'HAND ' + c.hand.length + ' · TURN ' + c.turn,
    ox, oy + 85, 12, PAL.creamDim, 'center', SANS, '700');
  // bottled tides
  run.bottles.forEach((bottle, i) => {
    const bx = 34 + i * 52, by = 580;
    rr(ctx, bx, by, 44, 44, 9);
    ctx.fillStyle = 'rgba(16,38,59,0.9)';
    ctx.fill();
    ctx.strokeStyle = PAL.seafoam;
    ctx.lineWidth = 2;
    ctx.stroke();
    drawMotif(ctx, 'bottle', bx + 22, by + 22, 34, 34, PAL.seafoam);
    regions.push({ x: bx, y: by, w: 44, h: 44, action: 'bottle', idx: i });
  });
  if (run.bottles.length) text(ctx, 'BOTTLED TIDES', 92, 570, 11, PAL.creamDim, 'center', SANS, '800');

  // hand cards
  const cardW = 152, cardH = 196;
  const handW = c.hand.length * (cardW + 8) - 8;
  let hx = W / 2 - handW / 2 + 30;
  c.hand.forEach((inst, i) => {
    const selected = ui.selected === i;
    const y = 758 - cardH - (selected ? 26 : 0);
    const affordable = cardOf(inst).cost <= c.oil;
    ctx.save();
    if (!affordable) ctx.globalAlpha = 0.55;
    drawCard(ctx, inst, hx, y, cardW, cardH, { phase: 2, selected, lift: selected });
    ctx.restore();
    chip(ctx, String(i + 1), hx + 26, y + 62, 'rgba(16,38,59,0.85)', PAL.cream, 12);
    regions.push({ x: hx, y, w: cardW, h: cardH, action: 'hand', idx: i });
    hx += cardW + 8;
  });

  // discard/exhaust + buttons stating consequences
  const bx = W - 204;
  text(ctx, 'DISCARD ' + c.discard.length + ' · EXHAUST ' + c.exhaust.length, bx + 96, 600, 14, PAL.cream, 'center', SANS, '800');
  const plan = computePlan(run);
  panel(ctx, bx, 614, 192, 52, '#7a2e1d', PAL.coral);
  text(ctx, 'HOLD FOR FLOOD [H]', bx + 96, 632, 15, '#fff', 'center', SANS, '900');
  text(ctx, 'x3 = ' + plan.perPhase[2].dmg + ' DMG queued', bx + 96, 652, 12.5, '#ffd9a8', 'center', SANS, '700');
  regions.push({ x: bx, y: 614, w: 192, h: 52, action: 'hold' });
  panel(ctx, bx, 674, 192, 66, PAL.gold, PAL.goldDeep);
  text(ctx, 'RELEASE TIDE [E]', bx + 96, 698, 18, PAL.ink, 'center', SANS, '900');
  text(ctx, plan.totalDmg + ' DMG · you take ' + plan.totalTaken, bx + 96, 722, 13, PAL.inkSoft, 'center', SANS, '800');
  regions.push({ x: bx, y: 674, w: 192, h: 66, action: 'release' });
}

export function drawCombat(ctx, run, ui, t) {
  regions.length = 0;
  const chipsLater = drawCombatScene(ctx, run, ui, t);
  drawTopBar(ctx, run);
  drawThesisBanner(ctx);
  drawTideAhead(ctx, run);
  drawTideStrip(ctx, run, ui);
  for (const draw of chipsLater) draw();
  drawHand(ctx, run, ui);
  vignette(ctx, W, H);
  volumeStrip(ctx);
}

// Boxed stat tiles along the bottom of every shot — the content volume as
// ledger tiles, gold numbers on ink, like the winning covers.
export function volumeStrip(ctx) {
  ctx.fillStyle = 'rgba(4,12,22,0.96)';
  ctx.fillRect(0, H - 40, W, 40);
  const tileW = 132, gap = 6;
  const totalW = VOLUME_TILES.length * tileW + (VOLUME_TILES.length - 1) * gap;
  let tx = (W - totalW) / 2;
  for (const [num, label] of VOLUME_TILES) {
    rr(ctx, tx, H - 37, tileW, 34, 6);
    ctx.fillStyle = 'rgba(16,38,59,0.95)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(201,143,46,0.75)';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    text(ctx, num, tx + tileW / 2, H - 25, 17, PAL.gold, 'center', SANS, '900');
    text(ctx, label, tx + tileW / 2, H - 10, 9.5, PAL.creamDim, 'center', SANS, '800');
    tx += tileW + gap;
  }
}

// ------------------------------------------------------------------ screens

function screenBg(ctx, run, t) {
  drawScene(ctx, W, H, run.act, t);
  ctx.fillStyle = 'rgba(6,18,30,0.45)';
  ctx.fillRect(0, 0, W, H);
}

export function drawTitle(ctx, run, ui, t) {
  regions.length = 0;
  drawScene(ctx, W, H, 1, t);
  drawKeeper(ctx, 300, 560, 150, 'wren');
  drawCreature(ctx, 'drowned', 980, 560, 150, 2, true, t);
  text(ctx, 'FLOODMARK', W / 2, 120, 92, PAL.gold, 'center', SERIF, '900');
  text(ctx, 'HOLD YOUR CARDS FOR THE FLOOD — x3', W / 2, 182, 30, PAL.cream, 'center', SERIF, '700');
  text(ctx, 'Queue cards into the tide: EBB x1 → FLOW x2 → FLOOD x3. Enemies strike on their marked phase.',
    W / 2, 222, 19, PAL.creamDim, 'center', SANS, '600');
  // keeper select cards
  const keepers = [
    ['WREN, THE TIDEKEEPER', '80 HP · Balanced. Holds for the flood.', 'wren'],
    ['OLD TAM, THE HARBORMASTER', '92 HP · Ward first. Outlasts the tide.', 'tam'],
    ['SELLA STORMBORN', '72 HP · Storm suit. Fast and fragile.', 'sella'],
  ];
  keepers.forEach(([name, blurb, id], i) => {
    const x = 190 + i * 310, y = 600;
    panel(ctx, x, y, 290, 104, ui.keeperIdx === i ? '#fdf6e0' : 'rgba(247,239,219,0.88)',
      ui.keeperIdx === i ? PAL.gold : PAL.goldDeep);
    text(ctx, name, x + 145, y + 30, 16, PAL.ink, 'center', SANS, '900');
    wrap(ctx, blurb, x + 145, y + 58, 260, 14, PAL.inkSoft, 18);
    regions.push({ x, y, w: 290, h: 104, action: 'keeper', idx: i });
  });
  panel(ctx, W / 2 - 170, 468, 340, 66, PAL.gold, PAL.goldDeep);
  text(ctx, 'LIGHT THE LAMP [ENTER]', W / 2, 502, 24, PAL.ink, 'center', SANS, '900');
  regions.push({ x: W / 2 - 170, y: 468, w: 340, h: 66, action: 'start' });
  text(ctx, 'Seed #' + run.seed + ' · a new run every lamp-lighting', W / 2, 556, 15, PAL.creamDim, 'center', SANS, '700');
  vignette(ctx, W, H);
  volumeStrip(ctx);
}

const NODE_STYLE = {
  fight: ['FIGHT', '#3a6ea5', 'hook'], elite: ['ELITE', '#b23a2e', 'jaw'],
  event: ['EVENT', '#2a9d8f', 'compass'], shop: ['SHOP', '#8a6d1f', 'coin'],
  rest: ['REST', '#2e7d6b', 'moon'], forge: ['FORGE', '#7a4a21', 'hammer'],
  boss: ['BOSS', '#8c1f1f', 'trident'],
};

// The act chart as a winding coastal route (ROADWRIGHT map grammar): room
// tiles along an S-curve over the sea, sailed tiles lit gold, choices
// glowing, the road ahead dark, keeper standing on the current tile and
// the act boss looming at the route's end. Real map state throughout.
export function drawMap(ctx, run, ui, t, overlay = false) {
  regions.length = 0;
  drawScene(ctx, W, H, run.act, t, { minimal: true });
  ctx.fillStyle = 'rgba(6,18,30,0.22)';
  ctx.fillRect(0, 0, W, H);

  const visitedNodes = run.visited.map((id) => run.map.flat().find((n) => n.id === id)).filter(Boolean);
  text(ctx, 'YOUR TIDE CHARTED ' + visitedNodes.length + ' OF 17 ROOMS SO FAR',
    W / 2, 48, 39, PAL.gold, 'center', SERIF, '900');
  // counts line, colored per room type, from the rooms actually sailed
  const counts = {};
  for (const node of visitedNodes) counts[node.type] = (counts[node.type] || 0) + 1;
  const countParts = Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .map(([type, n]) => ({ label: NODE_STYLE[type][0] + ' ' + n, color: NODE_STYLE[type][1] === '#8a6d1f' ? PAL.gold : NODE_STYLE[type][1] }));
  ctx.font = '900 17px ' + SANS;
  const prefix = 'ROOMS SAILED:  ';
  const sep = '  ·  ';
  const totalW = ctx.measureText(prefix).width
    + countParts.reduce((s, p) => s + ctx.measureText(p.label).width, 0)
    + ctx.measureText(sep).width * Math.max(0, countParts.length - 1);
  let cx = W / 2 - totalW / 2;
  text(ctx, prefix, cx, 88, 17, PAL.cream, 'left', SANS, '900');
  cx += ctx.measureText(prefix).width;
  countParts.forEach((part, i) => {
    text(ctx, part.label, cx, 88, 17, part.color, 'left', SANS, '900');
    cx += ctx.measureText(part.label).width;
    if (i < countParts.length - 1) {
      text(ctx, sep, cx, 88, 17, PAL.creamDim, 'left', SANS, '900');
      cx += ctx.measureText(sep).width;
    }
  });
  if (!countParts.length) {
    text(ctx, 'NO ROOMS SAILED YET — THE BOSS WAITS AT ROOM 17', W / 2, 88, 17, PAL.cream, 'center', SANS, '900');
  }
  text(ctx, 'HP ' + run.hp + '/' + run.maxHp + ' · ' + run.gold + ' GOLD · DECK ' + run.deck.length +
    ' · CHARMS ' + run.charms.length + '/160', 24, 88, 14.5, PAL.cream, 'left', SANS, '800');
  text(ctx, 'ACT ' + run.act + ' · ' + ['THE SHALLOWS', 'THE DROWNED COAST', 'THE FLOOD ITSELF'][run.act - 1],
    W - 24, 88, 14.5, PAL.cream, 'right', SANS, '800');

  // route geometry: anchors sweep an S across the sea, boss at the right
  const anchorX = (col) => 104 + col * 67;
  const anchorY = (col) => 498 - Math.sin((col / 16) * Math.PI) * 188;
  const nodePos = (node) => {
    const w = run.map[node.col].length;
    return {
      x: anchorX(node.col) + (node.row - (w - 1) / 2) * 10 + (node.type === 'boss' ? 10 : 0),
      y: anchorY(node.col) + (node.row - (w - 1) / 2) * 86,
    };
  };
  const byId = (id) => run.map.flat().find((n) => n.id === id);
  const here = byId(run.nodeId);
  const reachable = new Set(run.visited.length === 0 ? [run.nodeId] : here.next);

  // boss silhouette looming behind the final tile
  const bossKind = ['siren', 'drowned', 'jelly'][run.act - 1];
  ctx.save();
  ctx.globalAlpha = 0.95;
  drawCreature(ctx, bossKind, 1198, 648, 142, run.act, true, t);
  ctx.restore();
  ctx.fillStyle = 'rgba(10,26,46,0.2)';
  ctx.beginPath(); ctx.ellipse(1198, 520, 150, 200, 0, 0, Math.PI * 2); ctx.fill();

  // the route ribbon: dark ahead, lit gold where the tide has charted
  const ribbon = (fromCol, toCol, style, width) => {
    ctx.strokeStyle = style;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (let col = fromCol; col <= toCol; col++) {
      const x = anchorX(col), y = anchorY(col);
      if (col === fromCol) ctx.moveTo(x, y);
      else {
        const px = anchorX(col - 1), py = anchorY(col - 1);
        ctx.quadraticCurveTo(px + 33, py, x, y);
      }
    }
    ctx.stroke();
  };
  ribbon(0, 16, 'rgba(14,32,50,0.92)', 34);
  ribbon(0, 16, 'rgba(62,90,120,0.85)', 26);
  if (here) ribbon(0, here.col, 'rgba(201,143,46,0.9)', 26);
  // paving stones along the ribbon
  ctx.fillStyle = 'rgba(247,239,219,0.5)';
  for (let i = 0; i <= 64; i++) {
    const col = (i / 64) * 16;
    const x = 104 + col * 67;
    const y = 498 - Math.sin((col / 16) * Math.PI) * 188;
    ctx.beginPath(); ctx.ellipse(x, y, 4.5, 2.6, 0, 0, Math.PI * 2); ctx.fill();
  }

  // edges: sailed solid gold, choices bright dashed, ahead faint
  for (const node of run.map.flat()) {
    const a = nodePos(node);
    for (const nextId of node.next) {
      const target = byId(nextId);
      const b = nodePos(target);
      const sailed = run.visited.includes(node.id) && run.visited.includes(nextId);
      const choice = node.id === run.nodeId && reachable.has(nextId) && !run.visited.includes(nextId);
      ctx.strokeStyle = sailed ? PAL.gold : choice ? 'rgba(255,220,140,0.95)' : 'rgba(190,215,235,0.35)';
      ctx.lineWidth = sailed ? 4.5 : choice ? 3.5 : 2.2;
      ctx.setLineDash(sailed ? [] : [7, 7]);
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      ctx.setLineDash([]);
    }
  }

  // room tiles
  for (const node of run.map.flat()) {
    const { x, y } = nodePos(node);
    const [label, color, motif] = NODE_STYLE[node.type];
    const isHere = node.id === run.nodeId && run.visited.length > 0;
    const isVisited = run.visited.includes(node.id);
    const canSail = reachable.has(node.id) && !isVisited;
    const size = node.type === 'boss' ? 88 : 57;
    if (canSail) {
      ctx.fillStyle = 'rgba(255,214,120,' + (0.35 + 0.14 * Math.sin(t * 3)).toFixed(2) + ')';
      rr(ctx, x - size / 2 - 9, y - size / 2 - 9, size + 18, size + 18, 16);
      ctx.fill();
    }
    const tileGrad = ctx.createLinearGradient(x, y - size / 2, x, y + size / 2);
    if (isVisited || canSail) {
      tileGrad.addColorStop(0, '#fdf6e0');
      tileGrad.addColorStop(1, '#e9dcbc');
    } else {
      tileGrad.addColorStop(0, '#2a4258');
      tileGrad.addColorStop(1, '#16283c');
    }
    rr(ctx, x - size / 2, y - size / 2, size, size, 12);
    ctx.fillStyle = tileGrad;
    ctx.fill();
    ctx.strokeStyle = isHere || canSail ? PAL.gold : isVisited ? PAL.goldDeep : 'rgba(190,215,235,0.4)';
    ctx.lineWidth = isHere ? 4.5 : canSail ? 3.5 : 2;
    ctx.stroke();
    const iconColor = isVisited || canSail ? color : 'rgba(190,215,235,0.75)';
    drawMotif(ctx, motif, x, y - size * 0.14, size * 0.72, size * 0.6, iconColor);
    text(ctx, isVisited && !isHere ? '✓ ' + label : label, x, y + size * 0.32,
      node.type === 'boss' ? 16 : 12.5,
      isVisited || canSail ? PAL.ink : 'rgba(220,235,248,0.85)', 'center', SANS, '900');
    if (node.type === 'boss') {
      text(ctx, 'ENDS THE ACT', x, y + size / 2 + 16, 12.5, '#ffb59d', 'center', SANS, '900');
    }
    if (canSail && !overlay) {
      regions.push({ x: x - size / 2 - 6, y: y - size / 2 - 6, w: size + 12, h: size + 12, action: 'node', idx: node.id });
    }
  }

  // keeper standing on the current tile
  if (here && run.visited.length > 0) {
    const p = nodePos(here);
    drawKeeper(ctx, p.x - 70, p.y + 38, 57, run.keeper.id);
    chip(ctx, 'YOU', p.x + 4, p.y - 48, PAL.goldDeep, '#fff', 13);
  }

  if (overlay) {
    panel(ctx, W / 2 - 260, 664, 520, 52, 'rgba(16,38,59,0.94)', PAL.goldDeep);
    text(ctx, 'THE CHART SO FAR — [M] OR [ESC] BACK TO THE FIGHT', W / 2, 691, 16, PAL.cream, 'center', SANS, '900');
  } else {
    // route summary buttons
    const options = [...reachable].filter((id) => !run.visited.includes(id));
    options.slice(0, 3).forEach((id, i) => {
      const node = byId(id);
      const x = 90 + i * 380, y = 664;
      panel(ctx, x, y, 360, 54, NODE_STYLE[node.type][1], PAL.cream);
      text(ctx, 'SAIL TO: ' + NODE_STYLE[node.type][0] +
        (node.type === 'elite' ? ' — CHARM + GOLD' : node.type === 'boss' ? ' — ENDS THE ACT' :
         node.type === 'rest' ? ' — HEAL OR UPGRADE' : node.type === 'shop' ? ' — SPEND ' + run.gold + ' GOLD' : ''),
        x + 180, y + 28, 17, '#fff', 'center', SANS, '900');
      regions.push({ x, y, w: 360, h: 54, action: 'node', idx: id });
    });
  }
  vignette(ctx, W, H);
  volumeStrip(ctx);
}

export function drawDraft(ctx, run, ui, t) {
  regions.length = 0;
  screenBg(ctx, run, t);
  const rewards = run.lastRewards || { gold: 0 };
  text(ctx, 'THE TIDE GIVES BACK', W / 2, 84, 44, PAL.gold, 'center', SERIF, '900');
  let sub = '+' + rewards.gold + ' GOLD';
  if (rewards.charm) sub += ' · CHARM: ' + rewards.charm.name;
  if (rewards.bottle) sub += ' · BOTTLED: ' + rewards.bottle.name;
  text(ctx, sub, W / 2, 126, 19, PAL.cream, 'center', SANS, '800');
  text(ctx, 'ADD 1 OF 3 TO YOUR DECK — every card has 3 tide-forms (EBB x1 → FLOW x2 → FLOOD x3)',
    W / 2, 158, 18, PAL.creamDim, 'center', SANS, '700');
  run.draft.forEach((card, i) => {
    const x = 210 + i * 300, y = 196;
    const inst = { uid: -i, cardId: card.id, upgraded: false };
    drawCard(ctx, inst, x, y, 252, 342, { phase: 2, lift: ui.hover === i, selected: ui.hover === i });
    text(ctx, String(i + 1), x + 126, y + 368, 16, PAL.creamDim, 'center', SANS, '800');
    regions.push({ x, y, w: 252, h: 342, action: 'draft', idx: i });
  });
  panel(ctx, W / 2 - 240, 592, 480, 54, 'rgba(16,38,59,0.92)', PAL.goldDeep);
  text(ctx, 'DECK ' + run.deck.length + ' · SKIP FOR +15 GOLD [SPACE]', W / 2, 620, 18, PAL.cream, 'center', SANS, '900');
  regions.push({ x: W / 2 - 240, y: 592, w: 480, h: 54, action: 'skipDraft' });
  text(ctx, 'HP ' + run.hp + '/' + run.maxHp + ' · ' + run.gold + ' GOLD · ACT ' + run.act + ' · ROOM ' +
    ((run.act - 1) * 17 + run.room) + '/51', W / 2, 690, 17, PAL.cream, 'center', SANS, '800');
  vignette(ctx, W, H);
  volumeStrip(ctx);
}

export function drawEvent(ctx, run, ui, t) {
  regions.length = 0;
  screenBg(ctx, run, t);
  drawCreature(ctx, 'hermit', 300, 560, 130, run.act, false, t);
  panel(ctx, 470, 150, 640, 440, 'rgba(247,239,219,0.97)', PAL.goldDeep);
  text(ctx, run.event.name, 790, 210, 32, PAL.ink, 'center', SERIF, '900');
  wrap(ctx, run.event.text, 790, 262, 560, 19, PAL.inkSoft, 26);
  run.event.choices.forEach((choice, i) => {
    const y = 330 + i * 78;
    panel(ctx, 530, y, 520, 62, i === ui.hover ? '#fdf6e0' : PAL.creamDim, PAL.goldDeep);
    text(ctx, choice.label, 790, y + 32, 19, PAL.ink, 'center', SANS, '800');
    regions.push({ x: 530, y, w: 520, h: 62, action: 'eventChoice', idx: i });
  });
  text(ctx, 'HP ' + run.hp + '/' + run.maxHp + ' · ' + run.gold + ' GOLD · DECK ' + run.deck.length,
    790, 626, 17, PAL.cream, 'center', SANS, '800');
  vignette(ctx, W, H);
  volumeStrip(ctx);
}

export function drawShop(ctx, run, ui, t) {
  regions.length = 0;
  screenBg(ctx, run, t);
  text(ctx, 'THE DROWNED MARKET', W / 2, 76, 42, PAL.gold, 'center', SERIF, '900');
  text(ctx, run.gold + ' GOLD · DECK ' + run.deck.length + ' · CHARMS ' + run.charms.length + '/160',
    W / 2, 118, 19, PAL.cream, 'center', SANS, '800');
  run.shop.cards.forEach((offer, i) => {
    const x = 150 + i * 270, y = 160;
    if (offer.sold) {
      panel(ctx, x, y, 230, 312, 'rgba(16,38,59,0.7)', PAL.inkSoft);
      text(ctx, 'SOLD', x + 115, y + 156, 30, PAL.creamDim, 'center', SANS, '900');
    } else {
      drawCard(ctx, { uid: -i, cardId: offer.card.id, upgraded: false }, x, y, 230, 312, { phase: 2 });
      chip(ctx, offer.price + ' GOLD', x + 115, y + 338, run.gold >= offer.price ? PAL.goldDeep : '#5c6e7a', '#fff', 16);
      regions.push({ x, y, w: 230, h: 340, action: 'buyCard', idx: i });
    }
  });
  const sx = 990;
  panel(ctx, sx, 160, 240, 150, 'rgba(247,239,219,0.96)', PAL.goldDeep);
  text(ctx, 'TIDE-CHARM', sx + 120, 188, 15, PAL.inkSoft, 'center', SANS, '800');
  text(ctx, run.shop.charm.name, sx + 120, 216, 18, PAL.ink, 'center', SANS, '900');
  wrap(ctx, run.shop.charm.text, sx + 120, 248, 210, 14, PAL.inkSoft, 18);
  chip(ctx, run.shop.charmPrice + ' GOLD', sx + 120, 292, run.gold >= run.shop.charmPrice ? PAL.goldDeep : '#5c6e7a', '#fff', 15);
  regions.push({ x: sx, y: 160, w: 240, h: 150, action: 'buyCharm' });
  panel(ctx, sx, 330, 240, 110, 'rgba(247,239,219,0.96)', PAL.goldDeep);
  text(ctx, run.shop.bottle.name, sx + 120, 362, 17, PAL.ink, 'center', SANS, '900');
  text(ctx, run.shop.bottle.text, sx + 120, 390, 14, PAL.inkSoft, 'center', SANS, '700');
  chip(ctx, run.shop.bottlePrice + ' GOLD', sx + 120, 420, run.gold >= run.shop.bottlePrice ? PAL.goldDeep : '#5c6e7a', '#fff', 15);
  regions.push({ x: sx, y: 330, w: 240, h: 110, action: 'buyBottle' });
  panel(ctx, sx, 460, 240, 90, 'rgba(247,239,219,0.96)', PAL.goldDeep);
  text(ctx, 'SCRAP A CARD', sx + 120, 490, 17, PAL.ink, 'center', SANS, '900');
  chip(ctx, run.shop.removePrice + ' GOLD', sx + 120, 524, run.gold >= run.shop.removePrice ? PAL.goldDeep : '#5c6e7a', '#fff', 15);
  regions.push({ x: sx, y: 460, w: 240, h: 90, action: 'buyRemove' });
  panel(ctx, W / 2 - 170, 640, 340, 58, PAL.gold, PAL.goldDeep);
  text(ctx, 'SAIL ON [E]', W / 2, 670, 21, PAL.ink, 'center', SANS, '900');
  regions.push({ x: W / 2 - 170, y: 640, w: 340, h: 58, action: 'leave' });
  vignette(ctx, W, H);
  volumeStrip(ctx);
}

export function drawRestForge(ctx, run, ui, t, forge) {
  regions.length = 0;
  screenBg(ctx, run, t);
  drawKeeper(ctx, 330, 580, 140, run.keeper.id);
  text(ctx, forge ? 'THE TIDE FORGE' : 'A QUIET HARBOR', W / 2 + 120, 130, 46, PAL.gold, 'center', SERIF, '900');
  text(ctx, forge ? 'Temper one card: +3 to its numbers in every tide-form.'
    : 'The lamp burns low. Choose one.',
    W / 2 + 120, 182, 19, PAL.cream, 'center', SANS, '700');
  const options = forge
    ? [['TEMPER A CARD', 'Random card gains +3 numbers', 'forgeUpgrade'],
       ['MELT A CHARM', '+60 gold, lose a random charm', 'forgeMelt']]
    : [['REST', 'Heal ' + Math.round(run.maxHp * 0.3) + ' HP (now ' + run.hp + '/' + run.maxHp + ')', 'restHeal'],
       ['STUDY THE ALMANAC', 'Upgrade a random card (+3 numbers)', 'restUpgrade']];
  options.forEach(([title, sub, action], i) => {
    const x = 560, y = 250 + i * 150;
    panel(ctx, x, y, 520, 120, i === ui.hover ? '#fdf6e0' : 'rgba(247,239,219,0.94)', PAL.goldDeep);
    text(ctx, title, x + 260, y + 42, 26, PAL.ink, 'center', SANS, '900');
    text(ctx, sub, x + 260, y + 80, 17, PAL.inkSoft, 'center', SANS, '700');
    regions.push({ x, y, w: 520, h: 120, action });
  });
  vignette(ctx, W, H);
  volumeStrip(ctx);
}

// -------------------------------------------------------------------- codex

export const CODEX_TABS = [
  ['cards', 'CARDS', () => CARDS.length],
  ['charms', 'CHARMS', () => CHARMS.length],
  ['foes', 'FOES', () => FOES.length],
  ['bosses', 'BOSSES', () => BOSSES.length],
  ['events', 'EVENTS', () => EVENTS.length],
  ['bottles', 'BOTTLED TIDES', () => BOTTLES.length],
];
export const CODEX_FILTERS = ['ALL', 'SALT', 'STORM', 'LANTERN', 'GILDED', 'ATTACK', 'WARD', 'SKILL', 'POWER'];

export function codexList(ui) {
  const tab = ui.codex.tab;
  if (tab === 'cards') {
    const f = ui.codex.filter;
    if (f === 'ALL') return CARDS;
    if (f === 'GILDED') return CARDS.filter((c) => c.gilded);
    if (['SALT', 'STORM', 'LANTERN'].includes(f)) return CARDS.filter((c) => c.suit === f.toLowerCase());
    return CARDS.filter((c) => c.type === f.toLowerCase());
  }
  return { charms: CHARMS, foes: FOES, bosses: BOSSES, events: EVENTS, bottles: BOTTLES }[tab];
}

function wrapLines(ctx, str, maxW, font) {
  ctx.font = font;
  const words = str.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const trial = line ? line + ' ' + word : word;
    if (ctx.measureText(trial).width > maxW && line) {
      lines.push(line);
      line = word;
    } else line = trial;
  }
  if (line) lines.push(line);
  return lines;
}

// Effect text with the tide multiplier applied to scaling numbers — the
// EBB form vs FLOOD form comparison at the heart of the codex.
function scaledEffectText(card, mult) {
  const parts = [];
  for (const [kind, amount, hits] of card.ops) {
    const n = SCALING.has(kind) ? amount * mult : amount;
    if (kind === 'dmg') parts.push(n + (hits ? ' DMG x' + hits : ' DMG'));
    else if (kind === 'aoe') parts.push(n + ' DMG to ALL foes');
    else if (kind === 'ward') parts.push('Gain ' + n + ' WARD');
    else if (kind === 'draw') parts.push('Draw ' + n);
    else if (kind === 'oil') parts.push('+' + n + ' OIL');
    else if (kind === 'brine') parts.push(n + ' BRINED');
    else if (kind === 'expose') parts.push(n + ' EXPOSED');
    else if (kind === 'current') parts.push('+' + n + ' CURRENT');
    else if (kind === 'heal') parts.push('Heal ' + n);
    else if (kind === 'delay') parts.push('Delay strike +' + n + ' phase');
    else if (kind === 'weaken') parts.push('Foe -' + n + ' DMG');
    else if (kind === 'ebbBonus') parts.push('EBB: +' + n + ' DMG');
    else if (kind === 'floodDraw') parts.push('FLOOD: draw ' + n);
    else if (kind === 'power') parts.push(POWER_TEXT[amount]);
  }
  return parts.join('. ') + '.';
}

// The codex (ROADWRIGHT codex grammar): headline counts, tab row, filter
// chips, a grid of real cards, and the EBB-vs-FLOOD comparison panel that
// states the twist. Every tab lists real data; counts are computed live.
export function drawCodex(ctx, run, ui, t) {
  regions.length = 0;
  drawScene(ctx, W, H, run ? run.act : 2, t, { minimal: true });
  ctx.fillStyle = 'rgba(6,18,30,0.45)';
  ctx.fillRect(0, 0, W, H);

  text(ctx, 'CODEX · 480 CARDS · 1,440 TIDE-FORMS', 36, 52, 40, PAL.gold, 'left', SERIF, '900');
  text(ctx, 'EVERY CARD, CHARM AND FOE IN THE FLOOD', W - 36, 40, 14, PAL.creamDim, 'right', SANS, '800');
  chip(ctx, 'ESC CLOSE', W - 92, 66, 'rgba(16,38,59,0.9)', PAL.cream, 13);

  // tab row
  CODEX_TABS.forEach(([id, label, count], i) => {
    const x = 36 + i * 204, y = 92, w = 194, h = 42;
    const active = ui.codex.tab === id;
    rr(ctx, x, y, w, h, 9);
    ctx.fillStyle = active ? PAL.gold : 'rgba(16,38,59,0.88)';
    ctx.fill();
    ctx.strokeStyle = PAL.goldDeep;
    ctx.lineWidth = active ? 2.5 : 1.4;
    ctx.stroke();
    text(ctx, label + '  ' + count(), x + w / 2, y + 22, 16.5,
      active ? PAL.ink : PAL.cream, 'center', SANS, '900');
    regions.push({ x, y, w, h, action: 'codexTab', idx: id });
  });

  const list = codexList(ui);
  const pageSize = 10;
  const pages = Math.max(1, Math.ceil(list.length / pageSize));
  ui.codex.page = Math.min(ui.codex.page, pages - 1);
  ui.codex.selected = Math.min(ui.codex.selected, list.length - 1);
  const pageItems = list.slice(ui.codex.page * pageSize, ui.codex.page * pageSize + pageSize);

  // filter chips (cards tab) + page indicator
  if (ui.codex.tab === 'cards') {
    let fx = 36;
    for (const f of CODEX_FILTERS) {
      ctx.font = '900 13.5px ' + SANS;
      const w = ctx.measureText(f).width + 24;
      const active = ui.codex.filter === f;
      rr(ctx, fx, 146, w, 30, 8);
      ctx.fillStyle = active ? PAL.cream : 'rgba(16,38,59,0.85)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(201,143,46,0.7)';
      ctx.lineWidth = 1.3;
      ctx.stroke();
      text(ctx, f, fx + w / 2, 162, 13.5, active ? PAL.ink : PAL.cream, 'center', SANS, '900');
      regions.push({ x: fx, y: 146, w, h: 30, action: 'codexFilter', idx: f });
      fx += w + 8;
    }
  } else {
    const tabLabel = CODEX_TABS.find(([id]) => id === ui.codex.tab)[1];
    text(ctx, list.length + ' ' + tabLabel + ' — CLICK ONE TO INSPECT', 36, 162, 15, PAL.cream, 'left', SANS, '800');
  }
  text(ctx, list.length + ' SHOWN · PAGE ' + (ui.codex.page + 1) + ' / ' + pages,
    W - 36, 162, 15, PAL.cream, 'right', SANS, '900');

  // grid 5 x 2
  pageItems.forEach((item, i) => {
    const x = 36 + (i % 5) * 166;
    const y = 190 + Math.floor(i / 5) * 216;
    const w = 154, h = 204;
    const pos = ui.codex.page * pageSize + i;
    const selected = pos === ui.codex.selected;
    if (ui.codex.tab === 'cards') {
      drawCard(ctx, { cardId: item.id, upgraded: false }, x, y, w, h,
        { phase: 2, selected });
    } else {
      panel(ctx, x, y, w, h, selected ? '#fdf6e0' : 'rgba(247,239,219,0.94)',
        selected ? PAL.gold : PAL.goldDeep);
      if (ui.codex.tab === 'foes' || ui.codex.tab === 'bosses') {
        drawCreature(ctx, item.kind, x + w / 2, y + 104, 52, item.act, ui.codex.tab === 'bosses', t);
        text(ctx, item.name, x + w / 2, y + 126, 13.5, PAL.ink, 'center', SANS, '900');
        text(ctx, 'ACT ' + item.act + ' · ' + item.hp + ' HP', x + w / 2, y + 148, 13, '#5a6a7a', 'center', SANS, '800');
        const kinds = [...new Set(item.pattern.map(([k]) => k.toUpperCase()))].join(' · ');
        wrapLines(ctx, kinds, w - 18, '800 11.5px ' + SANS).slice(0, 2)
          .forEach((line, li) => text(ctx, line, x + w / 2, y + 168 + li * 15, 11.5, '#5a6a7a', 'center', SANS, '800'));
      } else if (ui.codex.tab === 'charms') {
        drawMotif(ctx, 'shell', x + w / 2, y + 52, 64, 52, PAL.goldDeep);
        wrapLines(ctx, item.name, w - 16, '900 14px ' + SANS).slice(0, 2)
          .forEach((line, li) => text(ctx, line, x + w / 2, y + 96 + li * 17, 14, PAL.ink, 'center', SANS, '900'));
        wrapLines(ctx, item.text, w - 18, '700 12px ' + SANS).slice(0, 3)
          .forEach((line, li) => text(ctx, line, x + w / 2, y + 138 + li * 15, 12, '#5a6a7a', 'center', SANS, '700'));
      } else if (ui.codex.tab === 'bottles') {
        drawMotif(ctx, 'bottle', x + w / 2, y + 54, 56, 66, PAL.seafoamDim);
        wrapLines(ctx, item.name, w - 16, '900 14px ' + SANS).slice(0, 2)
          .forEach((line, li) => text(ctx, line, x + w / 2, y + 104 + li * 17, 14, PAL.ink, 'center', SANS, '900'));
        text(ctx, item.text, x + w / 2, y + 152, 12.5, '#5a6a7a', 'center', SANS, '700');
      } else { // events
        drawMotif(ctx, 'compass', x + w / 2, y + 44, 56, 48, PAL.seafoamDim);
        wrapLines(ctx, item.name, w - 16, '900 13.5px ' + SANS).slice(0, 2)
          .forEach((line, li) => text(ctx, line, x + w / 2, y + 88 + li * 16, 13.5, PAL.ink, 'center', SANS, '900'));
        wrapLines(ctx, item.text, w - 18, 'italic 700 11.5px ' + SERIF).slice(0, 4)
          .forEach((line, li) => text(ctx, line, x + w / 2, y + 128 + li * 14.5, 11.5, '#5a6a7a', 'center', SERIF, '700'));
      }
    }
    regions.push({ x, y, w, h, action: 'codexPick', idx: pos });
  });

  // right comparison / detail panel
  const px = 884, pw = 360;
  panel(ctx, px, 190, pw, 420, 'rgba(10,26,44,0.95)', PAL.goldDeep);
  const sel = list[ui.codex.selected];
  if (ui.codex.tab === 'cards' && sel) {
    const suit = suitOf(sel);
    let nameSize = 21;
    ctx.font = '900 ' + nameSize + 'px ' + SANS;
    while (ctx.measureText(sel.name).width > pw - 36 && nameSize > 13) {
      nameSize -= 1;
      ctx.font = '900 ' + nameSize + 'px ' + SANS;
    }
    text(ctx, sel.name, px + pw / 2, 222, nameSize, PAL.cream, 'center', SANS, '900');
    text(ctx, suit.name + ' · ' + sel.type.toUpperCase() + ' · COST ' + sel.cost +
      (sel.gilded ? ' · GILDED' : '') + (sel.keywords.length ? ' · ' + sel.keywords.join(' · ') : ''),
      px + pw / 2, 246, 13, suit.color, 'center', SANS, '900');
    // EBB form
    text(ctx, 'EBB FORM x1', px + 24, 282, 15, PHASES[0].color, 'left', SANS, '900');
    text(ctx, cardHeadline(sel, 0, false).label, px + pw - 24, 282, 22, PAL.cream, 'right', SANS, '900');
    wrapLines(ctx, scaledEffectText(sel, 1), pw - 48, '700 14.5px ' + SANS).slice(0, 2)
      .forEach((line, li) => text(ctx, line, px + 24, 306 + li * 19, 14.5, PAL.creamDim, 'left', SANS, '700'));
    // FLOW form, the middle tide
    text(ctx, 'FLOW FORM x2', px + 24, 352, 15, PHASES[1].color, 'left', SANS, '900');
    text(ctx, cardHeadline(sel, 1, false).label, px + pw - 24, 352, 22, PAL.cream, 'right', SANS, '900');
    wrapLines(ctx, scaledEffectText(sel, 2), pw - 48, '700 14.5px ' + SANS).slice(0, 2)
      .forEach((line, li) => text(ctx, line, px + 24, 376 + li * 19, 14.5, PAL.creamDim, 'left', SANS, '700'));
    // twist banner
    rr(ctx, px + 24, 414, pw - 48, 44, 9);
    ctx.fillStyle = PAL.gold;
    ctx.fill();
    text(ctx, 'HELD FOR FLOOD → x3', px + pw / 2, 437, 21, PAL.ink, 'center', SANS, '900');
    // FLOOD form
    text(ctx, 'FLOOD FORM x3', px + 24, 488, 15, PHASES[2].color, 'left', SANS, '900');
    text(ctx, cardHeadline(sel, 2, false).label, px + pw - 24, 488, 26, '#ffd9a8', 'right', SANS, '900');
    wrapLines(ctx, scaledEffectText(sel, 3), pw - 48, '700 14.5px ' + SANS).slice(0, 2)
      .forEach((line, li) => text(ctx, line, px + 24, 514 + li * 19, 14.5, PAL.cream, 'left', SANS, '700'));
    text(ctx, 'SUIT RIDER ON QUEUE: ' + suit.rider + ' · COST ' + sel.cost + ' OIL',
      px + pw / 2, 560, 13.5, suit.color, 'center', SANS, '900');
    text(ctx, 'ONE CARD, THREE FORMS — QUEUE LATE, HIT x3',
      px + pw / 2, 586, 13, PAL.creamDim, 'center', SANS, '800');
  } else if (sel) {
    const title = sel.name;
    let nameSize = 20;
    ctx.font = '900 ' + nameSize + 'px ' + SANS;
    while (ctx.measureText(title).width > pw - 36 && nameSize > 12) {
      nameSize -= 1;
      ctx.font = '900 ' + nameSize + 'px ' + SANS;
    }
    text(ctx, title, px + pw / 2, 228, nameSize, PAL.cream, 'center', SANS, '900');
    let lines = [];
    if (ui.codex.tab === 'charms') {
      lines = ['TRIGGER: ' + sel.trigger.toUpperCase(), '', ...wrapLines(ctx, sel.text, pw - 56, '700 16px ' + SANS),
        '', 'One of 160 tide-charms — 20 families', 'in 8 materials, each stronger.'];
    } else if (ui.codex.tab === 'bottles') {
      lines = [sel.text, '', 'One of 36 bottled tides — 12 effects', 'in 3 strengths. One use, any phase.'];
    } else if (ui.codex.tab === 'foes' || ui.codex.tab === 'bosses') {
      lines = ['ACT ' + sel.act + ' · ' + sel.hp + ' HP', '',
        'INTENT PATTERN:', ...sel.pattern.map(([k, phase, amount]) =>
          PHASES[phase].name + ': ' + k.toUpperCase() + (amount ? ' ' + amount : ''))];
      if (sel.phase2) lines.push('', ...wrapLines(ctx, sel.phase2, pw - 56, 'italic 700 15px ' + SERIF));
      if (ui.codex.tab === 'foes') lines.push('', sel.elite ? 'ELITE — drops a charm.' : 'Drops gold; sometimes a card.');
    } else {
      lines = [...wrapLines(ctx, sel.text, pw - 56, 'italic 700 16px ' + SERIF), '',
        'CHOICES:', ...sel.choices.map((c) => '· ' + c.label)];
    }
    lines.slice(0, 16).forEach((line, li) =>
      text(ctx, line, px + pw / 2, 268 + li * 21, 15, PAL.creamDim, 'center', SANS, '700'));
  }

  // archetype / suit count chips, computed from the real card pool
  const counts = [
    ['ATTACK', CARDS.filter((c) => c.type === 'attack').length, '#e07a5f'],
    ['WARD', CARDS.filter((c) => c.type === 'ward').length, '#3ec6b8'],
    ['SKILL', CARDS.filter((c) => c.type === 'skill').length, '#8ecae6'],
    ['POWER', CARDS.filter((c) => c.type === 'power').length, '#e8b64c'],
    ['GILDED', CARDS.filter((c) => c.gilded).length, '#c98f2e'],
    ['SALT', CARDS.filter((c) => c.suit === 'salt').length, '#e07a5f'],
    ['STORM', CARDS.filter((c) => c.suit === 'storm').length, '#8ecae6'],
    ['LANTERN', CARDS.filter((c) => c.suit === 'lantern').length, '#e8b64c'],
  ];
  ctx.font = '900 14px ' + SANS;
  const chipWidths = counts.map(([label, n]) => ctx.measureText(label + ' ' + n).width + 28);
  let chipX = (W - (chipWidths.reduce((s, w) => s + w, 0) + (counts.length - 1) * 10)) / 2;
  counts.forEach(([label, n, color], i) => {
    const labelText = label + ' ' + n;
    const w = chipWidths[i];
    rr(ctx, chipX, 626, w, 34, 8);
    ctx.fillStyle = 'rgba(16,38,59,0.9)';
    ctx.fill();
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.6;
    ctx.stroke();
    text(ctx, labelText, chipX + w / 2, 644, 14, PAL.cream, 'center', SANS, '900');
    chipX += w + 10;
  });
  text(ctx, 'ARROW KEYS PAGE + TAB · F FILTER · CLICK TO INSPECT · ESC CLOSE',
    W / 2, 692, 15, 'rgba(247,239,219,0.85)', 'center', SANS, '800');
  vignette(ctx, W, H);
  volumeStrip(ctx);
}

export function drawLedger(ctx, run, ui, t) {
  regions.length = 0;
  screenBg(ctx, run, t);
  const won = run.over === 'won';
  const s = run.stats;
  // headline + score pill (ROADWRIGHT run-won grammar)
  text(ctx, won ? 'RUN WON · 51 ROOMS · 3 BOSSES' : 'THE TIDE TAKES THE LAMP',
    36, 62, 46, PAL.gold, 'left', SERIF, '900');
  const scoreLabel = 'SCORE ' + runScore(run).toLocaleString('en-US') + ' · GRADE ' + runGrade(run);
  ctx.font = '900 19px ' + SANS;
  const scoreW = ctx.measureText(scoreLabel).width + 40;
  rr(ctx, W - 36 - scoreW, 28, scoreW, 46, 12);
  ctx.fillStyle = PAL.gold;
  ctx.fill();
  ctx.strokeStyle = PAL.goldDeep;
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, scoreLabel, W - 36 - scoreW / 2, 52, 19, PAL.ink, 'center', SANS, '900');
  text(ctx, run.keeper.name + ' · SEED #' + run.seed + ' · ' +
    (won ? 'THE LIGHT HOLDS — ALL 3 ACTS CLEARED'
      : 'ACT ' + run.act + ' · ROOM ' + ((run.act - 1) * 17 + run.room) + ' OF 51 · ' +
        s.bosses.length + ' OF 3 BOSSES BEATEN'),
    36, 100, 16.5, PAL.cream, 'left', SANS, '800');

  // left: bosses beaten portraits + fight ledger
  panel(ctx, 36, 124, 360, 388, 'rgba(16,38,59,0.92)', PAL.goldDeep);
  text(ctx, 'BOSSES BEATEN', 216, 152, 18, PAL.gold, 'center', SANS, '900');
  s.bosses.forEach((name, i) => {
    const y = 168 + i * 78;
    const def = BOSSES.find((b) => b.name === name);
    panel(ctx, 54, y, 324, 68, 'rgba(247,239,219,0.1)', PAL.seafoamDim);
    if (def) drawCreature(ctx, def.kind, 100, y + 64, 36, def.act, true, t);
    let bossNameSize = 16.5;
    ctx.font = '900 ' + bossNameSize + 'px ' + SANS;
    while (ctx.measureText(name).width > 222 && bossNameSize > 12) {
      bossNameSize -= 0.5;
      ctx.font = '900 ' + bossNameSize + 'px ' + SANS;
    }
    text(ctx, name, 148, y + 28, bossNameSize, PAL.cream, 'left', SANS, '900');
    text(ctx, 'ACT ' + (i + 1) + ' CLEARED · 17 ROOMS', 148, y + 50, 13, PAL.seafoam, 'left', SANS, '800');
  });
  const fightRows = [
    ['FIGHTS', String(s.fights || 0)],
    ['DAMAGE DEALT', s.dmg.toLocaleString('en-US')],
    ['DAMAGE TAKEN', String(s.taken || 0)],
    ['FOES FELLED', String(s.kills)],
  ];
  fightRows.forEach(([label, value], i) => {
    const y = 428 + i * 24;
    text(ctx, label, 60, y, 14.5, PAL.creamDim, 'left', SANS, '800');
    text(ctx, value, 372, y, 16, PAL.cream, 'right', SANS, '900');
  });

  // center: keeper in a lit archway
  panel(ctx, 412, 124, 456, 388, 'rgba(16,38,59,0.92)', PAL.goldDeep);
  const archX = 640, archTop = 150, archW = 300, archBottom = 478;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(archX - archW / 2, archBottom);
  ctx.lineTo(archX - archW / 2, archTop + archW / 2);
  ctx.arc(archX, archTop + archW / 2, archW / 2, Math.PI, 0);
  ctx.lineTo(archX + archW / 2, archBottom);
  ctx.closePath();
  const dawn = ctx.createLinearGradient(0, archTop, 0, archBottom);
  dawn.addColorStop(0, '#f7d98a');
  dawn.addColorStop(0.55, '#e8a75c');
  dawn.addColorStop(1, '#2a6a8a');
  ctx.fillStyle = dawn;
  ctx.fill();
  ctx.clip();
  // sea + sun inside the arch
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath(); ctx.arc(archX, archTop + 118, 44, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(255,243,196,0.8)';
  ctx.lineWidth = 3;
  for (let row = 0; row < 5; row++) {
    const y = archBottom - 66 + row * 15;
    ctx.beginPath();
    for (let x = archX - archW / 2; x <= archX + archW / 2; x += 16) {
      const yy = y + Math.sin(x * 0.03 + row * 1.6 + t * 0.8) * 3;
      if (x === archX - archW / 2) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  ctx.restore();
  ctx.beginPath();
  ctx.moveTo(archX - archW / 2, archBottom);
  ctx.lineTo(archX - archW / 2, archTop + archW / 2);
  ctx.arc(archX, archTop + archW / 2, archW / 2, Math.PI, 0);
  ctx.lineTo(archX + archW / 2, archBottom);
  ctx.strokeStyle = PAL.gold;
  ctx.lineWidth = 4;
  ctx.stroke();
  drawKeeper(ctx, archX, archBottom, 152, run.keeper.id);
  text(ctx, won ? 'THE LIGHT HOLDS' : 'THE LAMP GOES OUT', archX, 500, 17, PAL.gold, 'center', SANS, '900');

  // right: top card + run totals
  panel(ctx, 884, 124, 360, 388, 'rgba(16,38,59,0.92)', PAL.goldDeep);
  text(ctx, 'TOP CARD', 1064, 152, 18, PAL.gold, 'center', SANS, '900');
  const top = topCard(run);
  if (top) {
    drawCard(ctx, { cardId: top.card.id, upgraded: false }, 908, 168, 150, 200, { phase: 2 });
    text(ctx, top.dmg.toLocaleString('en-US'), 1150, 222, 40, '#ffd9a8', 'center', SANS, '900');
    text(ctx, 'DAMAGE DEALT', 1150, 248, 13, PAL.creamDim, 'center', SANS, '800');
    text(ctx, String(top.played), 1150, 296, 34, PAL.cream, 'center', SANS, '900');
    text(ctx, 'TIMES PLAYED', 1150, 320, 13, PAL.creamDim, 'center', SANS, '800');
  } else {
    text(ctx, 'NO CARDS PLAYED', 1064, 260, 16, PAL.creamDim, 'center', SANS, '800');
  }
  const totalRows = [
    ['PEAK FLOOD x3', s.peakFlood + ' DMG'],
    ['CARDS QUEUED', String(s.cardsQueued)],
    ['FINAL DECK', run.deck.length + ' CARDS'],
    ['TIDE-CHARMS', run.charms.length + ' / 160'],
  ];
  totalRows.forEach(([label, value], i) => {
    const y = 404 + i * 26;
    text(ctx, label, 908, y, 14.5, PAL.creamDim, 'left', SANS, '800');
    text(ctx, value, 1220, y, 16, PAL.cream, 'right', SANS, '900');
  });

  // bottom summary band: the tide you sailed, room by room
  panel(ctx, 36, 528, 1208, 104, 'rgba(10,26,44,0.95)', PAL.goldDeep);
  text(ctx, 'YOUR TIDE · SAILED BY YOUR HAND', 60, 556, 16, PAL.gold, 'left', SANS, '900');
  text(ctx, 'HELD ' + (s.floodQueued || 0) + ' CARDS FOR THE FLOOD x3 · ' +
    run.roomsCleared + ' ROOMS CLEARED · ' + run.hp + ' HP LEFT',
    W - 60, 556, 15, PAL.cream, 'right', SANS, '800');
  const roomTiles = Object.entries(s.roomTypes || {})
    .sort((a, b) => b[1] - a[1]);
  const tileW = roomTiles.length ? Math.min(158, (1208 - 48 - (roomTiles.length - 1) * 10) / roomTiles.length) : 0;
  roomTiles.forEach(([type, n], i) => {
    const x = 60 + i * (tileW + 10);
    const [label, color, motif] = NODE_STYLE[type];
    rr(ctx, x, 570, tileW, 48, 9);
    ctx.fillStyle = 'rgba(247,239,219,0.1)';
    ctx.fill();
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.8;
    ctx.stroke();
    drawMotif(ctx, motif, x + 26, 594, 34, 30, color === '#8a6d1f' ? PAL.gold : color);
    text(ctx, label + ' ' + n, x + 48, 595, 16, PAL.cream, 'left', SANS, '900');
  });

  panel(ctx, W / 2 - 330, 652, 300, 60, PAL.gold, PAL.goldDeep);
  text(ctx, 'NEW RUN [N]', W / 2 - 180, 683, 22, PAL.ink, 'center', SANS, '900');
  regions.push({ x: W / 2 - 330, y: 652, w: 300, h: 60, action: 'newRun' });
  panel(ctx, W / 2 + 30, 652, 300, 60, 'rgba(16,38,59,0.92)', PAL.gold);
  text(ctx, 'REPLAY SEED #' + run.seed + ' [R]', W / 2 + 180, 683, 19, PAL.gold, 'center', SANS, '900');
  regions.push({ x: W / 2 + 30, y: 652, w: 300, h: 60, action: 'replay' });
  vignette(ctx, W, H);
  volumeStrip(ctx);
}
