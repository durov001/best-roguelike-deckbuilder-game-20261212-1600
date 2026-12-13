// FLOODMARK boot + game loop + actions. Mouse and keyboard both play:
// click a card, click a tide phase to queue it, [E] releases the tide,
// [H] holds the selected card one phase later, 1-5 select, Q/W/E queue.

import {
  newRun, enterNode, queueCard, unqueueCard, releaseTide, afterCombat,
  applyEventChoice, useBottle, cardOf, cardInst, heal,
} from './state.js';
import { CARDS } from './data.js';
import {
  W, H, regions, drawCombat, drawTitle, drawMap, drawDraft, drawEvent,
  drawShop, drawRestForge, drawLedger, drawCodex, CODEX_TABS, CODEX_FILTERS, codexList,
} from './render.js';
import { stageShot } from './shots.js';
import { sfx, setMuted, isMuted } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const shotName = params.get('shot');
const seed = Number(params.get('seed')) || Math.floor(Math.random() * 90000) + 10000;

let run;
let ui = {
  selected: -1, hover: -1, keeperIdx: 0, flying: null, floaters: [],
  codex: { tab: 'cards', page: 0, filter: 'ALL', selected: 0 },
  codexOpen: false, mapOverlay: false,
};
let screen = 'title';

if (shotName) {
  const staged = stageShot(shotName, seed);
  run = staged.run;
  ui = { ...ui, ...staged.ui };
  screen = run.screen === 'combat' ? 'combat' : run.screen;
  if (shotName === 'cover' || shotName === 'codex') screen = 'combat';
  draw(2.4); // one frozen frame for the screenshot
} else {
  run = newRun(seed, 0);
  requestAnimationFrame(loop);
}

function draw(t) {
  if (ui.codexOpen) { drawCodex(ctx, run, ui, t); return; }
  if (ui.mapOverlay) { drawMap(ctx, run, ui, t, true); return; }
  if (screen === 'title') drawTitle(ctx, run, ui, t);
  else if (screen === 'combat') drawCombat(ctx, run, ui, t);
  else if (screen === 'map') drawMap(ctx, run, ui, t);
  else if (screen === 'draft') drawDraft(ctx, run, ui, t);
  else if (screen === 'event') drawEvent(ctx, run, ui, t);
  else if (screen === 'shop') drawShop(ctx, run, ui, t);
  else if (screen === 'rest') drawRestForge(ctx, run, ui, t, false);
  else if (screen === 'forge') drawRestForge(ctx, run, ui, t, true);
  else if (screen === 'ledger') drawLedger(ctx, run, ui, t);
}

let lastTs = 0;
function loop(ts) {
  const t = ts / 1000;
  const dt = Math.min(0.05, t - lastTs);
  lastTs = t;
  for (const fl of ui.floaters) fl.age += dt;
  ui.floaters = ui.floaters.filter((fl) => fl.age < 1.4);
  if (ui.flying && ui.flying.anim) {
    ui.flying.age += dt;
    if (ui.flying.age > 0.85) ui.flying = null;
  }
  draw(t);
  requestAnimationFrame(loop);
}

function syncScreen() {
  screen = run.screen;
  ui.selected = -1;
  ui.hover = -1;
}

function foeScreenX(foe) {
  const c = run.combat;
  const alive = c.foes.filter((f) => f.hp > 0 || f === foe);
  const boss = alive.find((f) => f.isBoss);
  if (foe.isBoss) return 620;
  const others = alive.filter((f) => !f.isBoss);
  const idx = others.indexOf(foe);
  if (boss) return [905, 1125][idx] ?? 1125;
  if (others.length === 1) return 760;
  if (others.length === 2) return [640, 980][idx];
  return [620, 905, 1125][idx] ?? 1125;
}

function playFx(fx) {
  for (const event of fx) {
    if (event.type === 'hit' && event.dmg > 0) {
      ui.floaters.push({
        text: '-' + event.dmg, x: foeScreenX(event.foe), y: 330,
        color: event.dmg >= 40 ? '#ffd166' : '#fff', size: event.dmg >= 40 ? 44 : 30, age: 0,
      });
      sfx.hit(event.dmg >= 40);
    } else if (event.type === 'strike') {
      ui.floaters.push({
        text: event.dmg > 0 ? '-' + event.dmg + ' HP' : 'BLOCKED ' + event.blocked,
        x: 210, y: 300, color: event.dmg > 0 ? '#ff8a70' : '#9fe8d8', size: 30, age: 0,
      });
      if (event.dmg > 0) sfx.hurt(); else sfx.ward();
    } else if (event.type === 'kill') {
      ui.floaters.push({ text: 'FELLED!', x: foeScreenX(event.foe), y: 270, color: '#ffd166', size: 36, age: 0 });
      sfx.kill();
    } else if (event.type === 'ward') {
      ui.floaters.push({ text: 'WARD +' + event.amount, x: 210, y: 340, color: '#9fe8d8', size: 26, age: 0 });
      sfx.ward();
    } else if (event.type === 'phase2') {
      ui.floaters.push({ text: 'PHASE II!', x: foeScreenX(event.foe), y: 230, color: '#e4572e', size: 38, age: 0 });
    }
  }
}

function doRelease() {
  const c = run.combat;
  if (!c || c.over) return;
  sfx.release();
  const fx = releaseTide(run);
  playFx(fx);
  ui.selected = -1;
  if (run.over) {
    syncScreen();
    if (run.over === 'won') sfx.win(); else sfx.lose();
  } else if (c.over && c.won) {
    afterCombat(run);
    syncScreen();
    sfx.draft();
  }
}

function doHold() {
  const c = run.combat;
  if (!c) return;
  // Move the selected hand card straight to FLOOD, or shift a queued card later.
  if (ui.selected >= 0 && !c.queue[2]) {
    if (queueCard(run, ui.selected, 2)) { sfx.queue(2); ui.selected = -1; }
    return;
  }
  for (let phase = 1; phase >= 0; phase--) {
    if (c.queue[phase] && !c.queue[phase + 1]) {
      c.queue[phase + 1] = c.queue[phase];
      c.queue[phase] = null;
      sfx.queue(phase + 1);
      return;
    }
  }
}

function act(action, data) {
  if (action === 'keeper') { ui.keeperIdx = data.idx; sfx.click(); }
  else if (action === 'start') {
    run = newRun(seed, ui.keeperIdx);
    screen = 'map';
    sfx.draft();
  } else if (action === 'node') {
    enterNode(run, data.idx);
    syncScreen();
    sfx.click();
  } else if (action === 'hand') {
    ui.selected = ui.selected === data.idx ? -1 : data.idx;
    sfx.click();
  } else if (action === 'slot') {
    const c = run.combat;
    if (ui.selected >= 0) {
      if (queueCard(run, ui.selected, data.phase)) {
        sfx.queue(data.phase);
        ui.selected = -1;
      }
    } else if (c.queue[data.phase]) {
      unqueueCard(run, data.phase);
      sfx.unqueue();
    }
  } else if (action === 'target') {
    run.combat.targetIdx = data.idx;
    sfx.click();
  } else if (action === 'release') doRelease();
  else if (action === 'hold') doHold();
  else if (action === 'bottle') {
    if (useBottle(run, data.idx)) {
      sfx.ward();
      if (run.combat.over && run.combat.won && !run.over) { afterCombat(run); syncScreen(); }
      if (run.over) syncScreen();
    }
  } else if (action === 'draft') {
    run.deck.push(cardInst(run.draft[data.idx].id));
    run.screen = 'map';
    syncScreen();
    sfx.draft();
  } else if (action === 'skipDraft') {
    run.gold += 15;
    run.screen = 'map';
    syncScreen();
    sfx.gold();
  } else if (action === 'eventChoice') {
    applyEventChoice(run, data.idx);
    syncScreen();
    sfx.click();
  } else if (action === 'buyCard') {
    const offer = run.shop.cards[data.idx];
    if (!offer.sold && run.gold >= offer.price) {
      run.gold -= offer.price;
      offer.sold = true;
      run.deck.push(cardInst(offer.card.id));
      sfx.gold();
    }
  } else if (action === 'buyCharm') {
    if (run.gold >= run.shop.charmPrice && !run.charms.includes(run.shop.charm)) {
      run.gold -= run.shop.charmPrice;
      run.charms.push(run.shop.charm);
      sfx.draft();
    }
  } else if (action === 'buyBottle') {
    if (run.gold >= run.shop.bottlePrice && run.bottles.length < 3) {
      run.gold -= run.shop.bottlePrice;
      run.bottles.push(run.shop.bottle);
      sfx.gold();
    }
  } else if (action === 'buyRemove') {
    if (run.gold >= run.shop.removePrice && run.deck.length > 5) {
      run.gold -= run.shop.removePrice;
      run.deck.splice(run.rng.int(0, run.deck.length - 1), 1);
      sfx.click();
    }
  } else if (action === 'leave') {
    run.roomsCleared++;
    run.screen = 'map';
    syncScreen();
  } else if (action === 'restHeal') {
    heal(run, Math.round(run.maxHp * 0.3));
    run.roomsCleared++;
    run.screen = 'map';
    syncScreen();
    sfx.ward();
  } else if (action === 'restUpgrade' || action === 'forgeUpgrade') {
    const plain = run.deck.filter((inst) => !inst.upgraded);
    if (plain.length) run.rng.pick(plain).upgraded = true;
    run.roomsCleared++;
    run.screen = 'map';
    syncScreen();
    sfx.draft();
  } else if (action === 'forgeMelt') {
    if (run.charms.length > 1) run.charms.splice(run.rng.int(0, run.charms.length - 1), 1);
    run.gold += 60;
    run.roomsCleared++;
    run.screen = 'map';
    syncScreen();
    sfx.gold();
  } else if (action === 'newRun') {
    run = newRun(Math.floor(Math.random() * 90000) + 10000, ui.keeperIdx);
    screen = 'map';
    sfx.draft();
  } else if (action === 'replay') {
    run = newRun(run.seed, ui.keeperIdx);
    screen = 'map';
    sfx.draft();
  } else if (action === 'openMap') {
    ui.mapOverlay = true;
    sfx.click();
  } else if (action === 'openCodex') {
    ui.codexOpen = true;
    sfx.click();
  } else if (action === 'codexTab') {
    ui.codex.tab = data.idx;
    ui.codex.page = 0;
    ui.codex.selected = 0;
    sfx.click();
  } else if (action === 'codexFilter') {
    ui.codex.filter = data.idx;
    ui.codex.page = 0;
    ui.codex.selected = 0;
    sfx.click();
  } else if (action === 'codexPick') {
    ui.codex.selected = data.idx;
    sfx.click();
  }
}

function canvasPos(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (W / rect.width),
    y: (event.clientY - rect.top) * (H / rect.height),
  };
}

canvas.addEventListener('click', (event) => {
  if (shotName) return;
  const { x, y } = canvasPos(event);
  // topmost region wins: search in reverse draw order
  for (let i = regions.length - 1; i >= 0; i--) {
    const r = regions[i];
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) {
      act(r.action, r);
      return;
    }
  }
});

canvas.addEventListener('mousemove', (event) => {
  if (shotName) return;
  const { x, y } = canvasPos(event);
  ui.hover = -1;
  for (let i = regions.length - 1; i >= 0; i--) {
    const r = regions[i];
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) {
      if (r.action === 'draft' || r.action === 'eventChoice') ui.hover = r.idx;
      break;
    }
  }
});

window.addEventListener('keydown', (event) => {
  if (shotName) return;
  const key = event.key.toLowerCase();
  if (key === 'u') { setMuted(!isMuted()); return; }
  if (key === 'escape') {
    if (ui.codexOpen) { ui.codexOpen = false; return; }
    if (ui.mapOverlay) { ui.mapOverlay = false; return; }
  }
  if (key === 'c') { ui.codexOpen = !ui.codexOpen; ui.mapOverlay = false; sfx.click(); return; }
  if (ui.codexOpen) {
    const list = codexList(ui);
    const pages = Math.max(1, Math.ceil(list.length / 10));
    if (key === 'arrowright') ui.codex.page = Math.min(pages - 1, ui.codex.page + 1);
    else if (key === 'arrowleft') ui.codex.page = Math.max(0, ui.codex.page - 1);
    else if (key === 'arrowdown' || key === 'arrowup') {
      const idx = CODEX_TABS.findIndex(([id]) => id === ui.codex.tab);
      const next = (idx + (key === 'arrowdown' ? 1 : CODEX_TABS.length - 1)) % CODEX_TABS.length;
      ui.codex.tab = CODEX_TABS[next][0];
      ui.codex.page = 0;
      ui.codex.selected = 0;
    } else if (key === 'f' && ui.codex.tab === 'cards') {
      const idx = CODEX_FILTERS.indexOf(ui.codex.filter);
      ui.codex.filter = CODEX_FILTERS[(idx + 1) % CODEX_FILTERS.length];
      ui.codex.page = 0;
      ui.codex.selected = 0;
    }
    sfx.click();
    return;
  }
  if (key === 'm' && screen !== 'title' && screen !== 'map') {
    ui.mapOverlay = !ui.mapOverlay;
    sfx.click();
    return;
  }
  if (ui.mapOverlay) return;
  if (screen === 'title' && (key === 'enter' || key === ' ')) { act('start', {}); return; }
  if (screen === 'ledger' && key === 'n') { act('newRun', {}); return; }
  if (screen === 'ledger' && key === 'r') { act('replay', {}); return; }
  if (screen === 'draft' && key === ' ') { act('skipDraft', {}); return; }
  if (screen === 'draft' && ['1', '2', '3'].includes(key)) { act('draft', { idx: Number(key) - 1 }); return; }
  if (screen === 'shop' && key === 'e') { act('leave', {}); return; }
  if (screen !== 'combat') return;
  const c = run.combat;
  if (['1', '2', '3', '4', '5'].includes(key)) {
    const idx = Number(key) - 1;
    if (idx < c.hand.length) { ui.selected = ui.selected === idx ? -1 : idx; sfx.click(); }
  } else if (key === 'q' || key === 'w') {
    const phase = key === 'q' ? 0 : 1;
    if (ui.selected >= 0 && queueCard(run, ui.selected, phase)) { sfx.queue(phase); ui.selected = -1; }
  } else if (key === 'e') {
    if (ui.selected >= 0 && !c.queue[2] && queueCard(run, ui.selected, 2)) {
      sfx.queue(2);
      ui.selected = -1;
    } else doRelease();
  } else if (key === 'h') doHold();
  else if (key === 'tab') {
    event.preventDefault();
    const alive = c.foes.map((f, i) => i).filter((i) => c.foes[i].hp > 0);
    const pos = alive.indexOf(c.targetIdx);
    c.targetIdx = alive[(pos + 1) % alive.length];
  }
});

// exposed for headless verification
window.__floodmark = { get run() { return run; }, get ui() { return ui; }, CARDS };
