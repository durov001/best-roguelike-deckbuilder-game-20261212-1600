// FLOODMARK rendering: paper-ephemera ledger HUD over a dark sea scene.
// Cream panels, ink-navy type, gold for the flood. Every number on screen
// is real game state. Hit regions are registered per frame for input.js.

import { PAL, drawScene, drawKeeper, drawCreature, drawMotif, vignette } from './art.js';
import { PHASES, SUITS, VOLUME_TILES, cardHeadline, cardEffectText } from './data.js';
import { cardOf, computePlan, planText, phaseMult, runScore, runGrade, previewIntent } from './state.js';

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
  while (ctx.measureText(card.name).width > w - 30 && nameSize > 11) {
    nameSize -= 1;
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

const SLOT_X = [384, 664, 944];
const SLOT_W = 264;

function drawTopBar(ctx, run) {
  text(ctx, 'FLOODMARK', 24, 27, 31, PAL.gold, 'left', SERIF, '900');
  const roomNo = (run.act - 1) * 17 + run.room;
  text(ctx, 'ACT ' + run.act + '/3 · ROOM ' + roomNo + '/51', 26, 56, 16, PAL.cream, 'left', SANS, '800');
  chip(ctx, run.gold + ' GOLD', 70, 86, 'rgba(16,38,59,0.85)', PAL.gold, 13.5);
  chip(ctx, run.charms.length + '/160 CHARMS', 186, 86, 'rgba(16,38,59,0.85)', PAL.cream, 13.5);
  const boss = run.combat.foes.find((f) => f.isBoss);
  if (boss) {
    panel(ctx, W - 188, 12, 176, 64, 'rgba(16,38,59,0.88)', PAL.coral);
    text(ctx, 'ACT ' + run.act + ' BOSS · ROOM ' + roomNo, W - 100, 31, 12, PAL.creamDim, 'center', SANS, '800');
    let nameSize = 15;
    ctx.font = '900 ' + nameSize + 'px ' + SANS;
    while (ctx.measureText(boss.name).width > 164 && nameSize > 10) {
      nameSize -= 1;
      ctx.font = '900 ' + nameSize + 'px ' + SANS;
    }
    text(ctx, boss.name, W - 100, 55, nameSize, '#ffb59d', 'center', SANS, '900');
  }
}

function drawTideStrip(ctx, run, ui) {
  const c = run.combat;
  text(ctx, 'Each tide phase multiplies your card (x1 → x2 → x3) — foes strike on their marked phase.',
    664, 27, 17.5, PAL.cream, 'center', SERIF, '700');
  for (let phase = 0; phase < 3; phase++) {
    const x = SLOT_X[phase] - SLOT_W / 2;
    const inst = c.queue[phase];
    const mult = phaseMult(run, phase);
    const fills = ['rgba(38,84,110,0.92)', 'rgba(18,96,90,0.92)', 'rgba(122,84,18,0.94)'];
    panel(ctx, x, 42, SLOT_W, 74, fills[phase], PHASES[phase].color);
    text(ctx, PHASES[phase].name + ' x' + mult, x + 14, 60, 17, PHASES[phase].color, 'left', SANS, '900');
    // enemy strike markers on this phase
    const strikers = c.foes.filter((f) => f.hp > 0 && f.intent && f.intent.kind === 'strike' && f.intent.phase === phase);
    if (strikers.length) {
      const dmg = strikers.reduce((s, f) => s + Math.max(0, f.intent.amount), 0);
      chip(ctx, 'STRIKE ' + dmg, x + SLOT_W - 58, 60, PAL.coral, '#fff', 13);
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
      text(ctx, card.name, x + 14, 88, nameSize, '#fff', 'left', SANS, '900');
      text(ctx, head.label, x + SLOT_W - 14, 88, 19,
        head.kind === 'ward' ? '#9fe8d8' : '#ffd9a8', 'right', SANS, '900');
      text(ctx, suitOf(card).rider, x + 14, 106, 11.5, 'rgba(255,255,255,0.75)', 'left', SANS, '700');
    } else {
      text(ctx, ui.selected >= 0 ? 'CLICK TO QUEUE HERE' : 'QUEUE A CARD HERE',
        x + SLOT_W / 2, 92, 14, 'rgba(255,255,255,0.55)', 'center', SANS, '800');
    }
    if (phase < 2) {
      text(ctx, '→', SLOT_X[phase] + SLOT_W / 2 + 9, 79, 24, PAL.creamDim, 'center', SANS, '900');
    }
    regions.push({ x, y: 42, w: SLOT_W, h: 74, action: 'slot', phase });
  }
  // PLAN line
  panel(ctx, 204, 124, 920, 34, 'rgba(16,38,59,0.9)', PAL.goldDeep);
  text(ctx, planText(run), 664, 142, 16.5, PAL.cream, 'center', SANS, '800');
  // tutorial strip on a dark backing for legibility
  ctx.fillStyle = 'rgba(6,18,30,0.55)';
  rr(ctx, 150, 162, 1028, 28, 8);
  ctx.fill();
  text(ctx, 'HOW TO PLAY:  1 CLICK A CARD   2 QUEUE IT — EBB x1 · FLOW x2 · FLOOD x3   3 WARD BEFORE THEIR STRIKE   [E] RELEASE THE TIDE',
    664, 177, 14.5, 'rgba(247,239,219,0.95)', 'center', SANS, '800');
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
  if (c.ward > 0) chip(ctx, 'WARD ' + c.ward, 168, groundY - 268, PAL.seafoamDim, '#fff', 15);
  if (c.current > 0) chip(ctx, 'CURRENT +' + c.current, 168, groundY - 302, '#3a6ea5', '#fff', 13);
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
  if (bossEntry) spots.push({ ...bossEntry, x: 600, s: 130 });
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
    const chipY = Math.max(206, groundY - s * heightF - 16);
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
  fight: ['FIGHT', '#3a6ea5'], elite: ['ELITE', '#b23a2e'], event: ['?', '#2a9d8f'],
  shop: ['SHOP', '#8a6d1f'], rest: ['REST', '#2e7d6b'], forge: ['FORGE', '#7a4a21'],
  boss: ['BOSS', '#8c1f1f'],
};

export function drawMap(ctx, run, ui, t) {
  regions.length = 0;
  screenBg(ctx, run, t);
  text(ctx, 'ACT ' + run.act + ' OF 3 · 51 ROOMS · CHART YOUR COURSE', 40, 52, 31, PAL.gold, 'left', SERIF, '900');
  text(ctx, 'HP ' + run.hp + '/' + run.maxHp + ' · ' + run.gold + ' GOLD · DECK ' + run.deck.length +
    ' · CHARMS ' + run.charms.length + '/160', W - 40, 52, 17, PAL.cream, 'right', SANS, '800');
  panel(ctx, 60, 92, W - 120, 540, 'rgba(247,239,219,0.96)', PAL.goldDeep);
  // chart grid + compass rose
  ctx.strokeStyle = 'rgba(16,38,59,0.12)';
  ctx.lineWidth = 1;
  for (let gx = 100; gx < W - 80; gx += 56) { ctx.beginPath(); ctx.moveTo(gx, 100); ctx.lineTo(gx, 624); ctx.stroke(); }
  for (let gy = 120; gy < 624; gy += 56) { ctx.beginPath(); ctx.moveTo(68, gy); ctx.lineTo(W - 68, gy); ctx.stroke(); }
  drawMotif(ctx, 'compass', 640, 585, 80, 80, 'rgba(16,38,59,0.35)');
  text(ctx, ['THE SHALLOWS', 'THE DROWNED COAST', 'THE FLOOD ITSELF'][run.act - 1],
    110, 130, 22, PAL.inkSoft, 'left', SERIF, '700');

  const colX = (col) => 104 + col * 66;
  const rowY = (node) => {
    const colNodes = run.map[node.col];
    return 372 + (node.row - (colNodes.length - 1) / 2) * 152;
  };
  const byId = (id) => run.map.flat().find((n) => n.id === id);
  const reachable = new Set(run.visited.length === 0 ? [run.nodeId] : byId(run.nodeId).next);
  // edges
  for (const node of run.map.flat()) {
    for (const nextId of node.next) {
      const target = byId(nextId);
      const sailed = run.visited.includes(node.id) && run.visited.includes(nextId);
      ctx.strokeStyle = sailed ? PAL.coral : 'rgba(16,38,59,0.45)';
      ctx.lineWidth = sailed ? 4 : 2.5;
      ctx.setLineDash(sailed ? [] : [7, 7]);
      ctx.beginPath();
      ctx.moveTo(colX(node.col), rowY(node));
      ctx.lineTo(colX(target.col), rowY(target));
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }
  for (const node of run.map.flat()) {
    const x = colX(node.col), y = rowY(node);
    const [label, color] = NODE_STYLE[node.type];
    const isHere = node.id === run.nodeId && run.visited.length > 0;
    const isVisited = run.visited.includes(node.id);
    const canSail = reachable.has(node.id) && !isVisited;
    const r = node.type === 'boss' ? 42 : 26;
    if (canSail) {
      ctx.fillStyle = 'rgba(232,182,76,0.4)';
      ctx.beginPath(); ctx.arc(x, y, r + 12 + Math.sin(t * 3) * 3, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = isVisited && !isHere ? '#8a7a5a' : color;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = isHere ? PAL.gold : PAL.cream;
    ctx.lineWidth = isHere ? 5 : 3;
    ctx.stroke();
    text(ctx, isHere ? 'YOU' : isVisited ? '✓' : label, x, y + 1, node.type === 'boss' ? 17 : 13,
      '#fff', 'center', SANS, '900');
    if (node.type === 'boss') {
      text(ctx, 'ENDS THE ACT', x - r - 12, y + 1, 12.5, PAL.ink, 'right', SANS, '800');
    }
    if (canSail) regions.push({ x: x - r - 8, y: y - r - 8, w: (r + 8) * 2, h: (r + 8) * 2, action: 'node', idx: node.id });
  }
  // route summary buttons
  const options = [...reachable].filter((id) => !run.visited.includes(id));
  options.slice(0, 3).forEach((id, i) => {
    const node = byId(id);
    const x = 90 + i * 380, y = 656;
    panel(ctx, x, y, 360, 58, NODE_STYLE[node.type][1], PAL.cream);
    text(ctx, 'SAIL TO: ' + NODE_STYLE[node.type][0] +
      (node.type === 'elite' ? ' — CHARM + GOLD' : node.type === 'boss' ? ' — ENDS THE ACT' :
       node.type === 'rest' ? ' — HEAL OR UPGRADE' : node.type === 'shop' ? ' — SPEND ' + run.gold + ' GOLD' : ''),
      x + 180, y + 30, 17, '#fff', 'center', SANS, '900');
    regions.push({ x, y, w: 360, h: 58, action: 'node', idx: id });
  });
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

export function drawLedger(ctx, run, ui, t) {
  regions.length = 0;
  screenBg(ctx, run, t);
  const won = run.over === 'won';
  text(ctx, won ? 'RUN WON — GRADE ' + runGrade(run) : 'THE TIDE TAKES THE LAMP',
    W / 2, 84, 52, PAL.gold, 'center', SERIF, '900');
  text(ctx, won ? 'THE LIGHT HOLDS · ALL 3 ACTS & 51 ROOMS CLEARED'
    : 'ACT ' + run.act + ' · ROOM ' + ((run.act - 1) * 17 + run.room) + ' OF 51 · THE SEA KEEPS THE REST',
    W / 2, 130, 19, PAL.cream, 'center', SANS, '800');
  // bosses beaten
  panel(ctx, 70, 170, 340, 430, 'rgba(16,38,59,0.92)', PAL.goldDeep);
  text(ctx, 'BOSSES BEATEN (' + run.stats.bosses.length + ' / 3 ACTS)', 240, 204, 17, PAL.gold, 'center', SANS, '900');
  run.stats.bosses.forEach((name, i) => {
    panel(ctx, 92, 232 + i * 86, 296, 72, 'rgba(247,239,219,0.1)', PAL.seafoamDim);
    text(ctx, 'ACT ' + (i + 1) + ': ' + name.replace('THE ', ''), 240, 258 + i * 86, 16, PAL.cream, 'center', SANS, '900');
    text(ctx, 'CLEARED · 17 ROOMS', 240, 284 + i * 86, 13, PAL.seafoam, 'center', SANS, '800');
  });
  text(ctx, run.keeper.name, 240, 566, 15, PAL.creamDim, 'center', SANS, '800');
  // run ledger
  panel(ctx, 440, 170, 400, 430, 'rgba(16,38,59,0.92)', PAL.goldDeep);
  text(ctx, 'RUN LEDGER', 640, 204, 19, PAL.gold, 'center', SANS, '900');
  const rows = [
    ['ROOMS CLEARED', run.roomsCleared + ' / 51'],
    ['PEAK FLOOD x3', run.stats.peakFlood + ' DMG'],
    ['CARDS QUEUED', String(run.stats.cardsQueued)],
    ['TIDE-CHARMS HELD', run.charms.length + ' / 160'],
    ['FOES FELLED', String(run.stats.kills)],
    ['TOTAL DAMAGE DEALT', run.stats.dmg.toLocaleString('en-US')],
  ];
  rows.forEach(([label, value], i) => {
    const y = 248 + i * 42;
    text(ctx, label, 472, y, 16, PAL.creamDim, 'left', SANS, '800');
    text(ctx, value, 808, y, 19, PAL.cream, 'right', SANS, '900');
    ctx.strokeStyle = 'rgba(247,239,219,0.18)';
    ctx.beginPath(); ctx.moveTo(472, y + 20); ctx.lineTo(808, y + 20); ctx.stroke();
  });
  panel(ctx, 500, 508, 280, 58, 'rgba(232,182,76,0.16)', PAL.gold);
  text(ctx, 'RUN SCORE  ' + runScore(run).toLocaleString('en-US') + ' PTS', 640, 538, 21, PAL.gold, 'center', SANS, '900');
  // final deck
  panel(ctx, 870, 170, 340, 430, 'rgba(16,38,59,0.92)', PAL.goldDeep);
  text(ctx, 'FINAL DECK (' + run.deck.length + ') · ' + run.charms.length + ' / 160 CHARMS',
    1040, 204, 16, PAL.gold, 'center', SANS, '900');
  const shown = run.deck.slice(0, 12);
  shown.forEach((inst, i) => {
    const card = cardOf(inst);
    const x = 892 + (i % 4) * 76, y = 232 + Math.floor(i / 4) * 74;
    rr(ctx, x, y, 68, 64, 7);
    ctx.fillStyle = suitOf(card).color;
    ctx.globalAlpha = 0.88;
    ctx.fill();
    ctx.globalAlpha = 1;
    wrap(ctx, card.name, x + 34, y + 20, 60, 9.5, '#fff', 11.5);
  });
  if (run.deck.length > 12) {
    text(ctx, '+' + (run.deck.length - 12) + ' MORE CARDS', 1040, 470, 15, PAL.creamDim, 'center', SANS, '800');
  }
  text(ctx, 'EXACT SEED #' + run.seed + ' · REPLAY READY', 1040, 566, 14, PAL.seafoam, 'center', SANS, '800');
  panel(ctx, W / 2 - 330, 640, 300, 60, PAL.gold, PAL.goldDeep);
  text(ctx, 'NEW RUN [N]', W / 2 - 180, 671, 22, PAL.ink, 'center', SANS, '900');
  regions.push({ x: W / 2 - 330, y: 640, w: 300, h: 60, action: 'newRun' });
  panel(ctx, W / 2 + 30, 640, 300, 60, 'rgba(16,38,59,0.92)', PAL.gold);
  text(ctx, 'REPLAY SEED #' + run.seed + ' [R]', W / 2 + 180, 671, 19, PAL.gold, 'center', SANS, '900');
  regions.push({ x: W / 2 + 30, y: 640, w: 300, h: 60, action: 'replay' });
  vignette(ctx, W, H);
  volumeStrip(ctx);
}
