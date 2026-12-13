// FLOODMARK art: every creature, the keeper and the coast are drawn in code
// as curved silhouettes with gradient shading and soft shadows — nautical
// almanac illustration, no flat boxes. One limited palette: deep teal sea,
// ink-navy, cream ledger paper, lantern gold, coral, seafoam.

export const PAL = {
  ink: '#10263b',
  inkSoft: '#1d3a52',
  cream: '#f7efdb',
  creamDim: '#e9dcbc',
  gold: '#e8b64c',
  goldDeep: '#c98f2e',
  coral: '#e4572e',
  seafoam: '#3ec6b8',
  seafoamDim: '#2a9d8f',
  skyTop: '#0a1a2e',
  skyMid: '#12344d',
  sea: '#0e2f42',
  seaLight: '#1b4a63',
  rock: '#243447',
  rockLight: '#33465e',
};

const ACT_TINTS = [
  { body: '#3fae8c', belly: '#c4efdd', dark: '#256b54', accent: '#e8b64c' },
  { body: '#6495c9', belly: '#d3e4f7', dark: '#3a5c86', accent: '#e4572e' },
  { body: '#9a6bb5', belly: '#e6d2f2', dark: '#5d3d78', accent: '#3ec6b8' },
];
export const actTint = (act) => ACT_TINTS[Math.min(2, Math.max(0, act - 1))];

function grad(ctx, x, y, r, inner, outer) {
  const g = ctx.createRadialGradient(x, y, r * 0.1, x, y, r);
  g.addColorStop(0, inner);
  g.addColorStop(1, outer);
  return g;
}

function rr2(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function shadow(ctx, x, y, w) {
  ctx.save();
  // warm light pool on the rock, then the contact shadow
  const pool = ctx.createRadialGradient(x, y, 4, x, y, w * 1.5);
  pool.addColorStop(0, 'rgba(255,214,140,0.2)');
  pool.addColorStop(1, 'rgba(255,214,140,0)');
  ctx.fillStyle = pool;
  ctx.beginPath();
  ctx.ellipse(x, y, w * 1.5, w * 0.3, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.42)';
  ctx.beginPath();
  ctx.ellipse(x, y, w, w * 0.16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function eye(ctx, x, y, r, glow) {
  ctx.save();
  if (glow) {
    ctx.fillStyle = 'rgba(232,182,76,0.35)';
    ctx.beginPath(); ctx.arc(x, y, r * 2.4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#fdf6e0';
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#10263b';
  ctx.beginPath(); ctx.arc(x + r * 0.25, y, r * 0.55, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(x + r * 0.45, y - r * 0.3, r * 0.2, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// ------------------------------------------------------------------- scene

export function drawScene(ctx, W, H, act, t, opts = {}) {
  const minimal = opts.minimal; // sea + sky only, for map/codex screens
  // sky: deep navy to teal, warm dusk band at the horizon
  const sky = ctx.createLinearGradient(0, 0, 0, H * 0.66);
  sky.addColorStop(0, '#081426');
  sky.addColorStop(0.45, PAL.skyMid);
  sky.addColorStop(0.8, '#27506e');
  sky.addColorStop(1, '#7a5a44');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  // stars, varied size, a few bright
  for (let i = 0; i < 130; i++) {
    const sx = ((i * 173 + 41) % W), sy = ((i * 97 + 13) % (H * 0.42));
    const tw = 0.35 + 0.4 * Math.abs(Math.sin(i * 1.7 + t * 0.8));
    ctx.fillStyle = 'rgba(247,239,219,' + tw.toFixed(2) + ')';
    const r = i % 11 === 0 ? 2.2 : 1.3;
    ctx.beginPath(); ctx.arc(sx, sy, r, 0, Math.PI * 2); ctx.fill();
  }
  // cloud bands with moonlit rims
  for (const [cx, cy, cw] of [[300, 120, 340], [760, 84, 420], [1080, 170, 300], [140, 210, 260]]) {
    ctx.fillStyle = 'rgba(10,26,46,0.55)';
    ctx.beginPath(); ctx.ellipse(cx, cy, cw / 2, 22, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx - cw * 0.22, cy - 14, cw * 0.3, 18, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(247,239,219,0.16)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(cx, cy - 4, cw / 2, 22, 0, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
  }

  // moon + halo + craters
  const mx = W * 0.885, my = H * 0.15;
  ctx.fillStyle = grad(ctx, mx, my, 190, 'rgba(247,239,219,0.5)', 'rgba(247,239,219,0)');
  ctx.fillRect(mx - 200, my - 200, 400, 400);
  const moonG = ctx.createRadialGradient(mx - 12, my - 12, 6, mx, my, 40);
  moonG.addColorStop(0, '#fff8e2');
  moonG.addColorStop(1, '#e3d3a8');
  ctx.fillStyle = moonG;
  ctx.beginPath(); ctx.arc(mx, my, 36, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(16,38,59,0.15)';
  for (const [dx, dy, r] of [[-12, -8, 7], [10, 12, 5], [14, -14, 4], [-4, 16, 4]]) {
    ctx.beginPath(); ctx.arc(mx + dx, my + dy, r, 0, Math.PI * 2); ctx.fill();
  }

  if (!minimal) {
  // far coast ridge across the whole frame
  ctx.fillStyle = '#12283e';
  ctx.beginPath();
  ctx.moveTo(0, H * 0.64);
  ctx.bezierCurveTo(W * 0.12, H * 0.55, W * 0.2, H * 0.58, W * 0.3, H * 0.615);
  ctx.bezierCurveTo(W * 0.45, H * 0.565, W * 0.55, H * 0.6, W * 0.68, H * 0.615);
  ctx.bezierCurveTo(W * 0.82, H * 0.575, W * 0.92, H * 0.6, W, H * 0.625);
  ctx.lineTo(W, H * 0.7); ctx.lineTo(0, H * 0.7);
  ctx.closePath(); ctx.fill();

  // harbor village on the ridge: house silhouettes, lit windows, a spire
  const villageY = H * 0.615;
  ctx.fillStyle = '#0b1e30';
  const houses = [[392, 26, 20], [424, 34, 26], [464, 24, 18], [494, 40, 30], [540, 28, 22],
    [574, 36, 26], [616, 24, 18], [646, 32, 24], [884, 28, 20], [918, 36, 26], [960, 24, 18]];
  for (const [hx, hw, hh] of houses) {
    ctx.fillRect(hx, villageY - hh, hw, hh);
    ctx.beginPath();
    ctx.moveTo(hx - 3, villageY - hh);
    ctx.lineTo(hx + hw / 2, villageY - hh - 11);
    ctx.lineTo(hx + hw + 3, villageY - hh);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillRect(512, villageY - 62, 12, 62); // church tower
  ctx.beginPath();
  ctx.moveTo(506, villageY - 62); ctx.lineTo(518, villageY - 92); ctx.lineTo(530, villageY - 62);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,205,110,0.95)';
  for (let i = 0; i < 46; i++) {
    const [hx, hw, hh] = houses[i % houses.length];
    const wx = hx + 4 + ((i * 37) % Math.max(6, hw - 9));
    const wy = villageY - hh + 5 + ((i * 23) % Math.max(5, hh - 11));
    ctx.fillRect(wx, wy, 3.4, 4.6);
  }
  ctx.fillRect(515, villageY - 52, 6, 9);

  // lighthouse on the left headland, striped, beam sweeping the sea
  const lx = W * 0.062, ly = H * 0.635;
  ctx.fillStyle = '#0b1e30';
  ctx.beginPath();
  ctx.moveTo(0, H * 0.7);
  ctx.bezierCurveTo(W * 0.02, H * 0.6, W * 0.07, H * 0.585, W * 0.13, H * 0.63);
  ctx.lineTo(W * 0.16, H * 0.7);
  ctx.closePath(); ctx.fill();
  const beam = ctx.createLinearGradient(lx, ly - 150, W * 0.66, H * 0.3);
  beam.addColorStop(0, 'rgba(255,220,140,0.32)');
  beam.addColorStop(1, 'rgba(255,220,140,0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(lx + 8, ly - 158);
  ctx.lineTo(W * 0.68, H * 0.2);
  ctx.lineTo(W * 0.68, H * 0.42);
  ctx.lineTo(lx + 8, ly - 140);
  ctx.closePath(); ctx.fill();
  for (let i = 0; i < 5; i++) {
    const segY = ly - i * 27;
    const wBot = 17 - i * 1.6, wTop = 17 - (i + 1) * 1.6;
    ctx.fillStyle = i % 2 ? '#c8b490' : '#8c3b2e';
    ctx.beginPath();
    ctx.moveTo(lx - wBot, segY); ctx.lineTo(lx - wTop, segY - 27);
    ctx.lineTo(lx + wTop, segY - 27); ctx.lineTo(lx + wBot, segY);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#22303f';
  ctx.fillRect(lx - 12, ly - 152, 24, 17);
  ctx.fillStyle = '#ffe08a';
  ctx.fillRect(lx - 8, ly - 149, 16, 11);
  ctx.fillStyle = '#22303f';
  ctx.beginPath();
  ctx.moveTo(lx - 15, ly - 152); ctx.lineTo(lx, ly - 172); ctx.lineTo(lx + 15, ly - 152);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = grad(ctx, lx, ly - 143, 44, 'rgba(255,224,138,0.9)', 'rgba(255,224,138,0)');
  ctx.fillRect(lx - 46, ly - 189, 92, 92);

  // ship silhouette right, lanterns lit, sails furled
  const shx = W * 0.705, shy = H * 0.63;
  ctx.fillStyle = '#0a1c2e';
  ctx.beginPath();
  ctx.moveTo(shx - 74, shy); ctx.lineTo(shx + 84, shy);
  ctx.lineTo(shx + 58, shy + 20); ctx.lineTo(shx - 48, shy + 20);
  ctx.closePath(); ctx.fill();
  ctx.fillRect(shx - 34, shy - 96, 5, 96);
  ctx.fillRect(shx + 26, shy - 78, 5, 78);
  ctx.beginPath();
  ctx.moveTo(shx - 32, shy - 94); ctx.lineTo(shx + 24, shy - 10); ctx.lineTo(shx - 32, shy - 10);
  ctx.closePath();
  ctx.fillStyle = 'rgba(200,180,144,0.5)'; ctx.fill();
  ctx.fillStyle = '#ffcd6e';
  for (const [dx, dy] of [[-32, -100], [28, -82], [70, -8], [-62, -6]]) {
    ctx.beginPath(); ctx.arc(shx + dx, shy + dy, 3.2, 0, Math.PI * 2); ctx.fill();
  }
  }

  // sea with layered foam-crested wave bands (rises to fill the chart
  // screens, where the route sails over open water)
  const seaTop = minimal ? H * 0.24 : H * 0.635;
  const sea = ctx.createLinearGradient(0, seaTop, 0, H);
  sea.addColorStop(0, '#1d5675');
  sea.addColorStop(0.5, PAL.seaLight);
  sea.addColorStop(1, PAL.sea);
  ctx.fillStyle = sea;
  ctx.fillRect(0, seaTop, W, H - seaTop);
  if (minimal) {
    // darken the sea's top edge into the sky so no hard horizon band shows
    const blend = ctx.createLinearGradient(0, seaTop - 30, 0, seaTop + 90);
    blend.addColorStop(0, 'rgba(10,26,44,0.92)');
    blend.addColorStop(1, 'rgba(10,26,44,0)');
    ctx.fillStyle = blend;
    ctx.fillRect(0, seaTop - 30, W, 120);
    // distant islets with harbor lights, low in the frame
    for (const [ix, iy, iw] of [[210, H * 0.86, 190], [560, H * 0.9, 260], [930, H * 0.855, 170]]) {
      ctx.fillStyle = 'rgba(10,24,40,0.85)';
      ctx.beginPath();
      ctx.moveTo(ix - iw / 2, iy);
      ctx.quadraticCurveTo(ix - iw * 0.2, iy - 26, ix, iy - 20);
      ctx.quadraticCurveTo(ix + iw * 0.25, iy - 30, ix + iw / 2, iy);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,205,110,0.9)';
      for (let li = 0; li < 4; li++) {
        ctx.fillRect(ix - iw * 0.3 + li * iw * 0.18, iy - 14 - (li % 2) * 5, 3.4, 4.4);
      }
    }
  }
  const waveRows = minimal ? 14 : 9;
  for (let row = 0; row < waveRows; row++) {
    const y = seaTop + 12 + row * ((H - seaTop - 30) / waveRows);
    ctx.strokeStyle = 'rgba(158,216,192,' + (0.5 - row * 0.04).toFixed(2) + ')';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    for (let x = 0; x <= W; x += 14) {
      const yy = y + Math.sin(x * 0.018 + row * 1.7 + t * 0.7) * 3.4;
      if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
    }
    ctx.stroke();
    ctx.fillStyle = 'rgba(247,239,219,0.5)';
    for (let i = 0; i < 12; i++) {
      const fx = ((i * 263 + row * 97) % W);
      ctx.beginPath();
      ctx.ellipse(fx, y + Math.sin(fx * 0.018 + row * 1.7 + t * 0.7) * 3.4, 7, 1.8, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // moon glitter path
  ctx.fillStyle = 'rgba(247,239,219,0.32)';
  for (let i = 0; i < 30; i++) {
    const gy = seaTop + 8 + i * ((H - seaTop - 20) / 30);
    const gw = 9 + (i % 5) * 8;
    ctx.fillRect(mx - gw / 2 + Math.sin(i * 2.3 + t) * 18, gy, gw, 2.6);
  }

  if (!minimal) {
  // rocky shore platform the fight stands on: top edge at the fighters' feet
  const rock = ctx.createLinearGradient(0, H * 0.6, 0, H * 0.88);
  rock.addColorStop(0, '#3d5875');
  rock.addColorStop(0.35, PAL.rockLight);
  rock.addColorStop(1, '#1a2a3c');
  ctx.fillStyle = rock;
  ctx.beginPath();
  ctx.moveTo(W * 0.015, H * 0.88);
  ctx.bezierCurveTo(W * 0.03, H * 0.68, W * 0.1, H * 0.625, W * 0.24, H * 0.62);
  ctx.bezierCurveTo(W * 0.45, H * 0.612, W * 0.7, H * 0.612, W * 0.86, H * 0.63);
  ctx.bezierCurveTo(W * 0.94, H * 0.645, W * 0.98, H * 0.72, W * 0.985, H * 0.88);
  ctx.closePath(); ctx.fill();
  // rock texture: cracks, strata, tide pools
  ctx.strokeStyle = 'rgba(10,24,40,0.5)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 14; i++) {
    const cx0 = W * 0.06 + ((i * 197) % (W * 0.88));
    const cy0 = H * 0.66 + ((i * 61) % 110);
    ctx.beginPath();
    ctx.moveTo(cx0, cy0);
    ctx.lineTo(cx0 + 26 + (i % 3) * 14, cy0 + 8);
    ctx.lineTo(cx0 + 44 + (i % 4) * 10, cy0 + 2);
    ctx.stroke();
  }
  for (const [px, py, pw] of [[300, 0.7, 74], [700, 0.72, 96], [1010, 0.69, 64]]) {
    const pool = ctx.createRadialGradient(px, H * py, 4, px, H * py, pw);
    pool.addColorStop(0, 'rgba(140,220,230,0.5)');
    pool.addColorStop(1, 'rgba(140,220,230,0.05)');
    ctx.fillStyle = pool;
    ctx.beginPath(); ctx.ellipse(px, H * py, pw, pw * 0.2, 0, 0, Math.PI * 2); ctx.fill();
  }
  // foam collar where sea meets rock
  ctx.strokeStyle = 'rgba(247,239,219,0.75)';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(W * 0.015, H * 0.88);
  ctx.bezierCurveTo(W * 0.03, H * 0.68, W * 0.1, H * 0.625, W * 0.24, H * 0.62);
  ctx.bezierCurveTo(W * 0.45, H * 0.612, W * 0.7, H * 0.612, W * 0.86, H * 0.63);
  ctx.bezierCurveTo(W * 0.94, H * 0.645, W * 0.98, H * 0.72, W * 0.985, H * 0.88);
  ctx.stroke();
  ctx.fillStyle = 'rgba(247,239,219,0.65)';
  for (let i = 0; i < 36; i++) {
    const fx = W * 0.04 + ((i * 211) % (W * 0.92));
    const fy = H * 0.63 + ((i * 53) % 46);
    ctx.beginPath(); ctx.ellipse(fx, fy, 5 + (i % 4) * 3, 2, 0, 0, Math.PI * 2); ctx.fill();
  }

  // foreground props: crates + barrel + rope coil left, bell buoy right
  const propY = H * 0.648;
  ctx.fillStyle = '#5c452c';
  ctx.fillRect(38, propY - 34, 40, 34);
  ctx.fillRect(48, propY - 62, 32, 28);
  ctx.strokeStyle = 'rgba(20,12,4,0.7)';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(38, propY - 34, 40, 34);
  ctx.strokeRect(48, propY - 62, 32, 28);
  ctx.beginPath(); ctx.moveTo(38, propY - 34); ctx.lineTo(78, propY); ctx.stroke();
  ctx.fillStyle = '#6e5133';
  ctx.beginPath(); ctx.ellipse(102, propY - 20, 17, 21, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#3d2c18';
  ctx.beginPath(); ctx.ellipse(102, propY - 20, 17, 21, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(85, propY - 28); ctx.lineTo(119, propY - 28); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(85, propY - 12); ctx.lineTo(119, propY - 12); ctx.stroke();
  ctx.strokeStyle = '#c8b490';
  ctx.lineWidth = 4;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.ellipse(268, propY - 4 - i * 5, 22 - i * 4, 6, 0, 0, Math.PI * 2); ctx.stroke();
  }
  // bell buoy
  const bx = W * 0.955, by = H * 0.665;
  ctx.fillStyle = '#8c3b2e';
  ctx.beginPath();
  ctx.moveTo(bx - 20, by); ctx.lineTo(bx - 11, by - 30); ctx.lineTo(bx + 11, by - 30); ctx.lineTo(bx + 20, by);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e8b64c';
  ctx.beginPath(); ctx.arc(bx, by - 40, 9, Math.PI, 0); ctx.fill();
  ctx.fillRect(bx - 10, by - 41, 20, 4);
  ctx.fillStyle = grad(ctx, bx, by - 40, 30, 'rgba(255,214,120,0.55)', 'rgba(255,214,120,0)');
  ctx.fillRect(bx - 32, by - 72, 64, 64);
  }

  // foreground reeds framing the edges
  ctx.strokeStyle = 'rgba(8,22,36,0.9)';
  ctx.lineCap = 'round';
  for (let i = 0; i < 16; i++) {
    const rx = i < 8 ? 6 + i * 13 : W - 6 - (i - 8) * 13;
    const rh = 90 + ((i * 47) % 80);
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(rx, H * 0.86);
    ctx.quadraticCurveTo(rx + (i % 2 ? 9 : -9), H * 0.86 - rh * 0.6, rx + (i % 3 - 1) * 14, H * 0.86 - rh);
    ctx.stroke();
    ctx.fillStyle = 'rgba(8,22,36,0.9)';
    ctx.beginPath(); ctx.ellipse(rx + (i % 3 - 1) * 14, H * 0.86 - rh - 8, 4, 12, 0.2, 0, Math.PI * 2); ctx.fill();
  }

  if (!minimal) {
  // lantern posts framing the fight, warm pools of light
  for (const px of [26, W - 26]) {
    ctx.fillStyle = grad(ctx, px, H * 0.42, 120, 'rgba(255,205,110,0.34)', 'rgba(255,205,110,0)');
    ctx.fillRect(px - 125, H * 0.42 - 125, 250, 250);
    ctx.strokeStyle = '#16283c';
    ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(px, H * 0.68); ctx.lineTo(px, H * 0.4); ctx.stroke();
    ctx.fillStyle = '#22303f';
    ctx.fillRect(px - 11, H * 0.4 - 26, 22, 28);
    ctx.fillStyle = '#ffe08a';
    ctx.fillRect(px - 7, H * 0.4 - 22, 14, 20);
    ctx.fillStyle = '#16283c';
    ctx.beginPath();
    ctx.moveTo(px - 14, H * 0.4 - 26); ctx.lineTo(px, H * 0.4 - 40); ctx.lineTo(px + 14, H * 0.4 - 26);
    ctx.closePath(); ctx.fill();
  }
  }

  // gulls riding the dusk wind, dark silhouettes with pale bellies
  ctx.lineCap = 'round';
  for (const [gx, gy, gs, flap] of [[210, 150, 15, 0.4], [330, 118, 11, 1.2], [905, 96, 13, 2.1],
    [1010, 140, 10, 0.9], [560, 88, 9, 1.7], [720, 130, 12, 2.8]]) {
    const lift = Math.sin(t * 2.2 + flap * 3) * gs * 0.22;
    ctx.strokeStyle = 'rgba(10,24,40,0.85)';
    ctx.lineWidth = gs * 0.22;
    ctx.beginPath();
    ctx.moveTo(gx - gs, gy - lift);
    ctx.quadraticCurveTo(gx - gs * 0.4, gy - gs * 0.42 - lift, gx, gy);
    ctx.quadraticCurveTo(gx + gs * 0.4, gy - gs * 0.42 - lift, gx + gs, gy - lift);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(247,239,219,0.5)';
    ctx.lineWidth = gs * 0.1;
    ctx.beginPath();
    ctx.moveTo(gx - gs * 0.7, gy - lift + gs * 0.12);
    ctx.quadraticCurveTo(gx, gy - gs * 0.28 - lift, gx + gs * 0.7, gy - lift + gs * 0.12);
    ctx.stroke();
  }

  if (!minimal) {
  // glowing tide channels winding across the rock platform — the flood
  // writes its route in seafoam light, brighter toward the sea edge
  for (let ch = 0; ch < 4; ch++) {
    const yBase = H * (0.665 + ch * 0.045);
    ctx.strokeStyle = 'rgba(62,198,184,' + (0.34 - ch * 0.05).toFixed(2) + ')';
    ctx.lineWidth = 5.5 - ch * 0.8;
    ctx.beginPath();
    for (let x = W * 0.05; x <= W * 0.97; x += 22) {
      const yy = yBase + Math.sin(x * 0.008 + ch * 2.4 + t * 0.5) * 7
        + Math.sin(x * 0.021 - ch) * 3;
      if (x === W * 0.05) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
    }
    ctx.stroke();
    ctx.strokeStyle = 'rgba(220,255,248,0.4)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
  }
  // foam lace along the platform's sea edge
  ctx.fillStyle = 'rgba(247,239,219,0.55)';
  for (let i = 0; i < 42; i++) {
    const fx = W * 0.03 + ((i * 173) % (W * 0.94));
    const fy = H * 0.845 + Math.sin(fx * 0.01 + t * 0.8) * 5 + (i % 3) * 4;
    ctx.beginPath(); ctx.ellipse(fx, fy, 9 + (i % 4) * 5, 2.6, 0, 0, Math.PI * 2); ctx.fill();
  }
  }

  // faint diagonal rain
  ctx.strokeStyle = 'rgba(190,220,240,0.13)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  for (let i = 0; i < 70; i++) {
    const rx = ((i * 181 + Math.floor(t * 60)) % W);
    const ry = ((i * 113) % (H * 0.62));
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - 7, ry + 16);
  }
  ctx.stroke();
}

export function vignette(ctx, W, H) {
  const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.42, W / 2, H / 2, H * 0.95);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, 'rgba(4,12,22,0.5)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
}

// ------------------------------------------------------------------ keeper

export function drawKeeper(ctx, x, y, s, keeperId) {
  shadow(ctx, x, y, s * 0.52);
  const coat = keeperId === 'sella' ? '#3a6ea5' : keeperId === 'tam' ? '#7a5c3e' : '#d9a441';
  const coatDark = keeperId === 'sella' ? '#274d75' : keeperId === 'tam' ? '#5c452c' : '#b07f2a';
  ctx.save();
  ctx.translate(x, y);
  // boots + legs
  ctx.fillStyle = '#22303f';
  ctx.fillRect(-s * 0.2, -s * 0.34, s * 0.15, s * 0.34);
  ctx.fillRect(s * 0.06, -s * 0.34, s * 0.15, s * 0.34);
  ctx.fillRect(-s * 0.24, -s * 0.07, s * 0.22, s * 0.07);
  ctx.fillRect(s * 0.04, -s * 0.07, s * 0.22, s * 0.07);
  // coat body, curved silhouette with gradient + ink outline
  const body = ctx.createLinearGradient(-s * 0.4, -s * 1.5, s * 0.4, 0);
  body.addColorStop(0, coat);
  body.addColorStop(0.65, coat);
  body.addColorStop(1, coatDark);
  ctx.fillStyle = body;
  ctx.strokeStyle = 'rgba(8,20,34,0.75)';
  ctx.lineWidth = Math.max(2, s * 0.03);
  ctx.beginPath();
  ctx.moveTo(-s * 0.34, -s * 0.28);
  ctx.bezierCurveTo(-s * 0.44, -s * 0.9, -s * 0.36, -s * 1.28, -s * 0.18, -s * 1.42);
  ctx.bezierCurveTo(-s * 0.05, -s * 1.52, s * 0.16, -s * 1.52, s * 0.26, -s * 1.4);
  ctx.bezierCurveTo(s * 0.42, -s * 1.1, s * 0.4, -s * 0.6, s * 0.36, -s * 0.28);
  ctx.bezierCurveTo(s * 0.1, -s * 0.18, -s * 0.12, -s * 0.18, -s * 0.34, -s * 0.28);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  // shaded side panel + rim light on the lantern side
  ctx.fillStyle = 'rgba(10,24,40,0.22)';
  ctx.beginPath();
  ctx.moveTo(-s * 0.34, -s * 0.28);
  ctx.bezierCurveTo(-s * 0.44, -s * 0.9, -s * 0.36, -s * 1.28, -s * 0.18, -s * 1.42);
  ctx.bezierCurveTo(-s * 0.2, -s * 1.0, -s * 0.18, -s * 0.55, -s * 0.14, -s * 0.24);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(255,220,150,0.65)';
  ctx.lineWidth = s * 0.035;
  ctx.beginPath();
  ctx.moveTo(s * 0.26, -s * 1.4);
  ctx.bezierCurveTo(s * 0.42, -s * 1.1, s * 0.4, -s * 0.6, s * 0.36, -s * 0.3);
  ctx.stroke();
  // pockets with flaps
  ctx.fillStyle = coatDark;
  ctx.fillRect(-s * 0.3, -s * 0.56, s * 0.17, s * 0.14);
  ctx.fillRect(s * 0.16, -s * 0.56, s * 0.17, s * 0.14);
  ctx.strokeStyle = 'rgba(8,20,34,0.6)';
  ctx.lineWidth = s * 0.018;
  ctx.strokeRect(-s * 0.3, -s * 0.56, s * 0.17, s * 0.14);
  ctx.strokeRect(s * 0.16, -s * 0.56, s * 0.17, s * 0.14);
  // coat opening + buttons
  ctx.strokeStyle = 'rgba(16,38,59,0.55)';
  ctx.lineWidth = s * 0.025;
  ctx.beginPath();
  ctx.moveTo(s * 0.05, -s * 1.44);
  ctx.bezierCurveTo(s * 0.08, -s * 1.0, s * 0.08, -s * 0.6, s * 0.05, -s * 0.26);
  ctx.stroke();
  ctx.fillStyle = PAL.gold;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath(); ctx.arc(s * 0.13, -s * (1.3 - i * 0.26), s * 0.032, 0, Math.PI * 2); ctx.fill();
  }
  // belt
  ctx.fillStyle = '#4a3520';
  ctx.fillRect(-s * 0.36, -s * 0.72, s * 0.74, s * 0.09);
  ctx.fillStyle = PAL.gold;
  ctx.fillRect(-s * 0.05, -s * 0.72, s * 0.12, s * 0.09);
  // left arm holding lantern forward
  ctx.strokeStyle = coatDark;
  ctx.lineWidth = s * 0.17;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(s * 0.3, -s * 1.3);
  ctx.bezierCurveTo(s * 0.55, -s * 1.18, s * 0.62, -s * 0.98, s * 0.66, -s * 0.82);
  ctx.stroke();
  // right arm back
  ctx.beginPath();
  ctx.moveTo(-s * 0.3, -s * 1.3);
  ctx.bezierCurveTo(-s * 0.48, -s * 1.05, -s * 0.46, -s * 0.8, -s * 0.4, -s * 0.62);
  ctx.stroke();
  // scarf with stripes and fringe
  ctx.fillStyle = '#b23a2e';
  ctx.strokeStyle = 'rgba(8,20,34,0.6)';
  ctx.lineWidth = Math.max(1.5, s * 0.022);
  ctx.beginPath();
  ctx.moveTo(-s * 0.2, -s * 1.46);
  ctx.bezierCurveTo(-s * 0.5, -s * 1.4, -s * 0.62, -s * 1.18, -s * 0.58, -s * 0.98);
  ctx.bezierCurveTo(-s * 0.42, -s * 1.06, -s * 0.3, -s * 1.24, -s * 0.12, -s * 1.34);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(247,239,219,0.75)';
  ctx.lineWidth = s * 0.03;
  ctx.beginPath();
  ctx.moveTo(-s * 0.52, -s * 1.16);
  ctx.quadraticCurveTo(-s * 0.4, -s * 1.2, -s * 0.26, -s * 1.3);
  ctx.stroke();
  ctx.strokeStyle = '#b23a2e';
  ctx.lineWidth = s * 0.025;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(-s * (0.56 - i * 0.07), -s * 0.99);
    ctx.lineTo(-s * (0.58 - i * 0.07), -s * 0.9);
    ctx.stroke();
  }
  // satchel on the back hip + strap
  ctx.strokeStyle = '#4a3520';
  ctx.lineWidth = s * 0.055;
  ctx.beginPath();
  ctx.moveTo(s * 0.2, -s * 1.42);
  ctx.lineTo(-s * 0.34, -s * 0.78);
  ctx.stroke();
  ctx.fillStyle = '#6e5133';
  rr2(ctx, -s * 0.52, -s * 0.82, s * 0.3, s * 0.26, s * 0.05);
  ctx.fill();
  ctx.strokeStyle = 'rgba(8,20,34,0.65)';
  ctx.lineWidth = Math.max(1.5, s * 0.02);
  rr2(ctx, -s * 0.52, -s * 0.82, s * 0.3, s * 0.26, s * 0.05);
  ctx.stroke();
  ctx.fillStyle = '#543e24';
  ctx.fillRect(-s * 0.52, -s * 0.82, s * 0.3, s * 0.1);
  ctx.fillStyle = PAL.gold;
  ctx.beginPath(); ctx.arc(-s * 0.37, -s * 0.7, s * 0.032, 0, Math.PI * 2); ctx.fill();
  // head + beard with strand detail
  ctx.fillStyle = '#e8b98a';
  ctx.strokeStyle = 'rgba(8,20,34,0.6)';
  ctx.lineWidth = Math.max(1.5, s * 0.022);
  ctx.beginPath(); ctx.arc(s * 0.04, -s * 1.62, s * 0.21, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(200,120,80,0.45)';
  ctx.beginPath(); ctx.arc(s * 0.17, -s * 1.56, s * 0.055, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = keeperId === 'tam' ? '#cfd4d8' : '#5c4630';
  ctx.beginPath();
  ctx.moveTo(-s * 0.14, -s * 1.58);
  ctx.bezierCurveTo(-s * 0.1, -s * 1.3, s * 0.02, -s * 1.22, s * 0.1, -s * 1.3);
  ctx.bezierCurveTo(s * 0.2, -s * 1.4, s * 0.22, -s * 1.54, s * 0.2, -s * 1.62);
  ctx.bezierCurveTo(s * 0.05, -s * 1.5, -s * 0.05, -s * 1.5, -s * 0.14, -s * 1.58);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(20,12,4,0.4)';
  ctx.lineWidth = s * 0.018;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.moveTo(s * (0.04 + i * 0.07), -s * 1.5);
    ctx.quadraticCurveTo(s * (0.05 + i * 0.08), -s * 1.36, s * (0.04 + i * 0.06), -s * 1.27);
    ctx.stroke();
  }
  // nose + brow + determined eye
  ctx.strokeStyle = 'rgba(120,70,40,0.8)';
  ctx.lineWidth = s * 0.022;
  ctx.beginPath();
  ctx.moveTo(s * 0.22, -s * 1.64);
  ctx.lineTo(s * 0.26, -s * 1.58);
  ctx.lineTo(s * 0.21, -s * 1.56);
  ctx.stroke();
  ctx.strokeStyle = keeperId === 'tam' ? '#e8ecee' : '#4a3826';
  ctx.lineWidth = s * 0.035;
  ctx.beginPath();
  ctx.moveTo(s * 0.06, -s * 1.72);
  ctx.lineTo(s * 0.19, -s * 1.7);
  ctx.stroke();
  eye(ctx, s * 0.13, -s * 1.66, s * 0.035, false);
  // sou'wester hat with band and buckle
  ctx.fillStyle = coatDark;
  ctx.strokeStyle = 'rgba(8,20,34,0.65)';
  ctx.lineWidth = Math.max(1.5, s * 0.024);
  ctx.beginPath();
  ctx.ellipse(s * 0.03, -s * 1.78, s * 0.34, s * 0.09, -0.06, 0, Math.PI * 2);
  ctx.fill(); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-s * 0.18, -s * 1.78);
  ctx.bezierCurveTo(-s * 0.16, -s * 2.02, s * 0.2, -s * 2.02, s * 0.24, -s * 1.78);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#4a3520';
  ctx.fillRect(-s * 0.17, -s * 1.85, s * 0.4, s * 0.055);
  ctx.fillStyle = PAL.gold;
  ctx.fillRect(s * 0.08, -s * 1.855, s * 0.07, s * 0.065);
  ctx.restore();
  // lantern with glow in the forward hand
  const lx = x + s * 0.68, ly = y - s * 0.66;
  ctx.fillStyle = grad(ctx, lx, ly, s * 0.85, 'rgba(255,214,120,0.5)', 'rgba(255,214,120,0)');
  ctx.fillRect(lx - s * 0.9, ly - s * 0.9, s * 1.8, s * 1.8);
  ctx.strokeStyle = '#2c2c2c';
  ctx.lineWidth = s * 0.03;
  ctx.beginPath();
  ctx.moveTo(x + s * 0.66, y - s * 0.82);
  ctx.lineTo(lx, ly - s * 0.17);
  ctx.stroke();
  ctx.fillStyle = '#33302a';
  ctx.fillRect(lx - s * 0.11, ly - s * 0.17, s * 0.22, s * 0.05);
  ctx.fillRect(lx - s * 0.11, ly + s * 0.13, s * 0.22, s * 0.05);
  ctx.fillStyle = grad(ctx, lx, ly, s * 0.16, '#fff3c4', '#e8a33d');
  ctx.fillRect(lx - s * 0.09, ly - s * 0.12, s * 0.18, s * 0.25);
  ctx.strokeStyle = 'rgba(40,36,28,0.8)';
  ctx.lineWidth = s * 0.018;
  ctx.strokeRect(lx - s * 0.09, ly - s * 0.12, s * 0.18, s * 0.25);
}

// --------------------------------------------------------------- creatures

function bodyPath(ctx, s, w, h) {
  ctx.beginPath();
  ctx.moveTo(-w, 0);
  ctx.bezierCurveTo(-w, -h * 1.15, -w * 0.4, -h * 1.5, 0, -h * 1.5);
  ctx.bezierCurveTo(w * 0.55, -h * 1.5, w, -h * 1.05, w, -h * 0.35);
  ctx.bezierCurveTo(w, -h * 0.05, w * 0.5, s * 0.06, 0, s * 0.06);
  ctx.bezierCurveTo(-w * 0.55, s * 0.06, -w, -h * 0.1, -w, 0);
  ctx.closePath();
}

export function drawCreature(ctx, kind, x, y, s, act, isBoss, t) {
  const tint = actTint(act);
  shadow(ctx, x, y, s * 0.72);
  ctx.save();
  ctx.translate(x, y);
  const bob = Math.sin(t * 1.6 + x * 0.01) * s * 0.02;
  ctx.translate(0, bob);
  const bodyGrad = ctx.createLinearGradient(0, -s * 1.6, 0, 0);
  bodyGrad.addColorStop(0, tint.body);
  bodyGrad.addColorStop(1, tint.dark);
  ctx.fillStyle = bodyGrad;
  ctx.strokeStyle = 'rgba(5,16,28,0.8)';
  ctx.lineWidth = Math.max(2.5, s * 0.04);
  const fill = () => { ctx.fill(); ctx.stroke(); };

  if (kind === 'crab' || kind === 'hermit') {
    // legs
    ctx.strokeStyle = tint.dark; ctx.lineWidth = s * 0.09; ctx.lineCap = 'round';
    for (const dir of [-1, 1]) for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(dir * s * 0.5, -s * 0.3);
      ctx.quadraticCurveTo(dir * s * (0.95 + i * 0.12), -s * (0.55 - i * 0.16), dir * s * (1.05 + i * 0.1), -s * 0.02);
      ctx.stroke();
    }
    // claws
    for (const dir of [-1, 1]) {
      ctx.fillStyle = tint.body;
      ctx.beginPath();
      ctx.ellipse(dir * s * 0.92, -s * 0.78, s * 0.36, s * 0.28, dir * 0.5, 0, Math.PI * 2);
      fill();
      ctx.fillStyle = tint.belly;
      ctx.beginPath();
      ctx.ellipse(dir * s * 0.98, -s * 0.88, s * 0.2, s * 0.13, dir * 0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = tint.dark;
      ctx.beginPath();
      ctx.moveTo(dir * s * 1.05, -s * 0.95);
      ctx.quadraticCurveTo(dir * s * 1.38, -s * 1.08, dir * s * 1.32, -s * 0.7);
      ctx.quadraticCurveTo(dir * s * 1.12, -s * 0.78, dir * s * 1.05, -s * 0.95);
      ctx.fill();
    }
    if (kind === 'hermit') {
      // spiral shell
      ctx.fillStyle = bodyGrad;
      ctx.beginPath(); ctx.arc(s * 0.18, -s * 0.72, s * 0.62, 0, Math.PI * 2); fill();
      ctx.strokeStyle = tint.belly; ctx.lineWidth = s * 0.07;
      ctx.beginPath(); ctx.arc(s * 0.18, -s * 0.72, s * 0.42, 0.4, 4.6); ctx.stroke();
      ctx.beginPath(); ctx.arc(s * 0.18, -s * 0.72, s * 0.22, 0.4, 4.6); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.3)';
      ctx.beginPath(); ctx.ellipse(-s * 0.05, -s * 1.05, s * 0.2, s * 0.11, -0.5, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.fillStyle = bodyGrad;
      bodyPath(ctx, s, s * 0.78, s * 0.62); fill();
      // shell segment arcs + rim light + speckles
      ctx.strokeStyle = 'rgba(5,16,28,0.45)'; ctx.lineWidth = s * 0.035;
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath();
        ctx.arc(i * s * 0.36, -s * 0.5, s * 0.34, Math.PI * 1.12, Math.PI * 1.88);
        ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(255,235,190,0.55)'; ctx.lineWidth = s * 0.04;
      ctx.beginPath();
      ctx.arc(0, -s * 0.52, s * 0.72, Math.PI * 1.18, Math.PI * 1.62);
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.3)';
      ctx.beginPath(); ctx.ellipse(-s * 0.3, -s * 0.82, s * 0.3, s * 0.13, -0.25, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = tint.belly;
      for (let i = 0; i < 8; i++) {
        ctx.beginPath();
        ctx.arc(-s * 0.55 + (i % 4) * s * 0.36, -s * 0.66 + Math.floor(i / 4) * s * 0.3, s * 0.05, 0, Math.PI * 2);
        ctx.fill();
      }
      // grinning mouth with two fangs
      ctx.strokeStyle = 'rgba(5,16,28,0.8)'; ctx.lineWidth = s * 0.04; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(0, -s * 0.42, s * 0.24, Math.PI * 0.15, Math.PI * 0.85);
      ctx.stroke();
      ctx.fillStyle = '#fdf6e0';
      for (const dir of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(dir * s * 0.16, -s * 0.32);
        ctx.lineTo(dir * s * 0.2, -s * 0.18);
        ctx.lineTo(dir * s * 0.24, -s * 0.3);
        ctx.closePath(); ctx.fill();
      }
      // barnacles on the shell for old crabs
      if (act >= 2) {
        ctx.fillStyle = tint.belly;
        for (const [bx2, by2] of [[-0.55, -0.95], [0.5, -1.0], [0.05, -1.12]]) {
          ctx.beginPath(); ctx.arc(bx2 * s, by2 * s, s * 0.07, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = tint.dark;
          ctx.beginPath(); ctx.arc(bx2 * s, by2 * s, s * 0.03, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = tint.belly;
        }
      }
    }
    // eye stalks
    ctx.strokeStyle = tint.dark; ctx.lineWidth = s * 0.06;
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(dir * s * 0.2, -s * 0.95);
      ctx.quadraticCurveTo(dir * s * 0.3, -s * 1.3, dir * s * 0.34, -s * 1.42);
      ctx.stroke();
      eye(ctx, dir * s * 0.34, -s * 1.46, s * 0.09, isBoss);
    }
  } else if (kind === 'jelly') {
    // frilly oral arms (ribbons) behind the tentacles
    for (let i = -2; i <= 2; i++) {
      ctx.fillStyle = 'rgba(255,255,255,0.28)';
      ctx.beginPath();
      ctx.moveTo(i * s * 0.2 - s * 0.09, -s * 0.6);
      ctx.bezierCurveTo(i * s * 0.3, -s * 0.35, i * s * 0.02, -s * 0.22, i * s * 0.24, -s * 0.04);
      ctx.bezierCurveTo(i * s * 0.08, -s * 0.2, i * s * 0.34, -s * 0.34, i * s * 0.2 + s * 0.09, -s * 0.6);
      ctx.closePath(); ctx.fill();
    }
    // tentacles
    ctx.strokeStyle = tint.belly; ctx.lineWidth = s * 0.07; ctx.lineCap = 'round';
    for (let i = -3; i <= 3; i++) {
      ctx.beginPath();
      ctx.moveTo(i * s * 0.18, -s * 0.62);
      ctx.bezierCurveTo(i * s * 0.3, -s * 0.35, i * s * 0.05, -s * 0.2, i * s * 0.22, -s * 0.02);
      ctx.stroke();
    }
    const dome = ctx.createLinearGradient(0, -s * 1.7, 0, -s * 0.5);
    dome.addColorStop(0, tint.belly);
    dome.addColorStop(0.55, tint.body);
    dome.addColorStop(1, tint.dark);
    ctx.fillStyle = dome;
    ctx.beginPath();
    ctx.moveTo(-s * 0.72, -s * 0.6);
    ctx.bezierCurveTo(-s * 0.78, -s * 1.5, -s * 0.35, -s * 1.78, 0, -s * 1.78);
    ctx.bezierCurveTo(s * 0.35, -s * 1.78, s * 0.78, -s * 1.5, s * 0.72, -s * 0.6);
    // scalloped skirt
    for (let i = 4; i >= -4; i--) {
      ctx.quadraticCurveTo(s * (i * 0.16 + 0.08), -s * 0.42, s * (i * 0.16), -s * 0.58);
    }
    ctx.closePath(); fill();
    // glowing inner organs + spots
    ctx.fillStyle = grad(ctx, 0, -s * 1.25, s * 0.55, 'rgba(255,224,138,0.75)', 'rgba(255,224,138,0)');
    ctx.beginPath(); ctx.ellipse(0, -s * 1.25, s * 0.5, s * 0.42, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    for (const [sx2, sy2, sr] of [[-0.42, -1.3, 0.07], [0.38, -1.45, 0.09], [0.05, -1.6, 0.06], [-0.15, -0.95, 0.05], [0.45, -0.95, 0.055]]) {
      ctx.beginPath(); ctx.arc(sx2 * s, sy2 * s, sr * s, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.4)';
    ctx.beginPath(); ctx.ellipse(-s * 0.32, -s * 1.42, s * 0.16, s * 0.3, -0.4, 0, Math.PI * 2); ctx.fill();
    eye(ctx, -s * 0.22, -s * 1.05, s * 0.085, isBoss);
    eye(ctx, s * 0.22, -s * 1.05, s * 0.085, isBoss);
    // small determined mouth
    ctx.strokeStyle = 'rgba(5,16,28,0.75)'; ctx.lineWidth = s * 0.035; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(0, -s * 0.88, s * 0.1, Math.PI * 0.2, Math.PI * 0.8); ctx.stroke();
    if (isBoss) drawCrown(ctx, 0, -s * 1.82, s * 0.5);
  } else if (kind === 'angler' || kind === 'shark' || kind === 'whale' || kind === 'eel' || kind === 'serpent') {
    // tail
    ctx.fillStyle = tint.dark;
    ctx.beginPath();
    ctx.moveTo(s * 0.72, -s * 0.62);
    ctx.quadraticCurveTo(s * 1.25, -s * 1.15, s * 1.3, -s * 0.55);
    ctx.quadraticCurveTo(s * 1.15, -s * 0.3, s * 0.78, -s * 0.3);
    ctx.closePath(); fill();
    // body torpedo
    ctx.fillStyle = bodyGrad;
    ctx.beginPath();
    ctx.moveTo(-s * 0.95, -s * 0.55);
    ctx.bezierCurveTo(-s * 0.9, -s * 1.25, -s * 0.2, -s * 1.5, s * 0.35, -s * 1.28);
    ctx.bezierCurveTo(s * 0.8, -s * 1.1, s * 0.92, -s * 0.7, s * 0.8, -s * 0.38);
    ctx.bezierCurveTo(s * 0.4, -s * 0.05, -s * 0.5, -s * 0.08, -s * 0.82, -s * 0.3);
    ctx.bezierCurveTo(-s * 0.95, -s * 0.4, -s * 0.97, -s * 0.47, -s * 0.95, -s * 0.55);
    ctx.closePath(); fill();
    // scale arcs + gill curve + rim light along the back
    ctx.strokeStyle = 'rgba(5,16,28,0.35)'; ctx.lineWidth = s * 0.03;
    for (let r2 = 0; r2 < 3; r2++) {
      for (let i = 0; i < 5; i++) {
        ctx.beginPath();
        ctx.arc(-s * 0.35 + i * s * 0.24 + (r2 % 2) * s * 0.12, -s * (1.05 - r2 * 0.24), s * 0.13,
          Math.PI * 0.15, Math.PI * 0.85);
        ctx.stroke();
      }
    }
    ctx.strokeStyle = 'rgba(5,16,28,0.55)'; ctx.lineWidth = s * 0.04;
    ctx.beginPath();
    ctx.arc(-s * 0.28, -s * 0.82, s * 0.42, Math.PI * 0.6, Math.PI * 1.45);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,235,190,0.5)'; ctx.lineWidth = s * 0.04;
    ctx.beginPath();
    ctx.moveTo(-s * 0.85, -s * 0.95);
    ctx.bezierCurveTo(-s * 0.5, -s * 1.38, s * 0.2, -s * 1.45, s * 0.6, -s * 1.18);
    ctx.stroke();
    // belly
    ctx.fillStyle = tint.belly;
    ctx.beginPath();
    ctx.moveTo(-s * 0.8, -s * 0.38);
    ctx.bezierCurveTo(-s * 0.3, -s * 0.12, s * 0.4, -s * 0.12, s * 0.72, -s * 0.42);
    ctx.bezierCurveTo(s * 0.3, -s * 0.52, -s * 0.4, -s * 0.52, -s * 0.8, -s * 0.38);
    ctx.closePath(); ctx.fill();
    // dorsal fin
    ctx.fillStyle = tint.dark;
    ctx.beginPath();
    ctx.moveTo(-s * 0.05, -s * 1.42);
    ctx.quadraticCurveTo(s * 0.22, -s * 1.95, s * 0.42, -s * 1.3);
    ctx.closePath(); fill();
    // jaw + teeth
    ctx.fillStyle = '#5c1f1f';
    ctx.beginPath();
    ctx.moveTo(-s * 0.95, -s * 0.55);
    ctx.quadraticCurveTo(-s * 0.55, -s * 0.42, -s * 0.3, -s * 0.55);
    ctx.quadraticCurveTo(-s * 0.55, -s * 0.3, -s * 0.88, -s * 0.34);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fdf6e0';
    for (let i = 0; i < 5; i++) {
      const tx = -s * 0.9 + i * s * 0.13;
      ctx.beginPath();
      ctx.moveTo(tx, -s * 0.52); ctx.lineTo(tx + s * 0.05, -s * 0.38); ctx.lineTo(tx + s * 0.1, -s * 0.52);
      ctx.closePath(); ctx.fill();
    }
    eye(ctx, -s * 0.55, -s * 0.95, s * 0.09, isBoss);
    if (kind === 'angler') {
      ctx.strokeStyle = tint.dark; ctx.lineWidth = s * 0.05; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-s * 0.35, -s * 1.45);
      ctx.quadraticCurveTo(-s * 0.85, -s * 1.95, -s * 1.15, -s * 1.55);
      ctx.stroke();
      ctx.fillStyle = grad(ctx, -s * 1.15, -s * 1.5, s * 0.42, 'rgba(255,224,138,0.95)', 'rgba(255,224,138,0)');
      ctx.fillRect(-s * 1.6, -s * 1.95, s * 0.9, s * 0.9);
      ctx.fillStyle = '#ffe08a';
      ctx.beginPath(); ctx.arc(-s * 1.15, -s * 1.5, s * 0.11, 0, Math.PI * 2); ctx.fill();
    }
    if (kind === 'serpent' || kind === 'eel') {
      ctx.strokeStyle = tint.accent; ctx.lineWidth = s * 0.05;
      ctx.beginPath();
      ctx.moveTo(-s * 0.2, -s * 1.45);
      ctx.quadraticCurveTo(s * 0.1, -s * 1.75, s * 0.3, -s * 1.38);
      ctx.stroke();
    }
    if (isBoss) drawCrown(ctx, -s * 0.45, -s * 1.5, s * 0.45);
  } else if (kind === 'drowned' || kind === 'siren') {
    // cape behind the coat, torn and dark
    ctx.fillStyle = 'rgba(24,58,82,0.95)';
    ctx.beginPath();
    ctx.moveTo(-s * 0.3, -s * 1.45);
    ctx.bezierCurveTo(-s * 0.85, -s * 1.2, -s * 0.9, -s * 0.5, -s * 0.78, 0);
    ctx.lineTo(-s * 0.52, -s * 0.16); ctx.lineTo(-s * 0.34, 0);
    ctx.bezierCurveTo(-s * 0.42, -s * 0.7, -s * 0.4, -s * 1.15, -s * 0.3, -s * 1.45);
    ctx.closePath(); ctx.fill();
    // tattered coat / tail
    ctx.fillStyle = bodyGrad;
    ctx.beginPath();
    ctx.moveTo(-s * 0.42, 0);
    ctx.bezierCurveTo(-s * 0.5, -s * 0.9, -s * 0.4, -s * 1.3, -s * 0.16, -s * 1.48);
    ctx.bezierCurveTo(0, -s * 1.56, s * 0.2, -s * 1.56, s * 0.3, -s * 1.44);
    ctx.bezierCurveTo(s * 0.46, -s * 1.0, s * 0.44, -s * 0.5, s * 0.5, 0);
    ctx.lineTo(s * 0.28, -s * 0.14); ctx.lineTo(s * 0.08, 0); ctx.lineTo(-s * 0.12, -s * 0.14); ctx.lineTo(-s * 0.3, 0);
    ctx.closePath(); fill();
    // shaded side + gold braid down the chest + medallion
    ctx.fillStyle = 'rgba(8,20,34,0.28)';
    ctx.beginPath();
    ctx.moveTo(-s * 0.42, 0);
    ctx.bezierCurveTo(-s * 0.5, -s * 0.9, -s * 0.4, -s * 1.3, -s * 0.16, -s * 1.48);
    ctx.bezierCurveTo(-s * 0.18, -s * 0.95, -s * 0.16, -s * 0.45, -s * 0.12, -s * 0.1);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(232,182,76,0.85)';
    ctx.lineWidth = s * 0.028;
    for (let i = 0; i < 4; i++) {
      const by2 = -s * (1.32 - i * 0.27);
      ctx.beginPath();
      ctx.moveTo(-s * 0.16, by2);
      ctx.quadraticCurveTo(s * 0.05, by2 + s * 0.07, s * 0.26, by2);
      ctx.stroke();
    }
    ctx.fillStyle = PAL.gold;
    ctx.beginPath(); ctx.arc(s * 0.05, -s * 1.44, s * 0.07, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = PAL.coral;
    ctx.beginPath(); ctx.arc(s * 0.05, -s * 1.44, s * 0.035, 0, Math.PI * 2); ctx.fill();
    // barnacles + kelp strands on the coat
    ctx.fillStyle = tint.belly;
    for (const [bx2, by2] of [[-0.3, -0.35], [0.34, -0.5], [-0.2, -0.95], [0.28, -1.1]]) {
      ctx.beginPath(); ctx.arc(bx2 * s, by2 * s, s * 0.045, 0, Math.PI * 2); ctx.fill();
    }
    ctx.strokeStyle = 'rgba(46,125,107,0.8)';
    ctx.lineWidth = s * 0.035; ctx.lineCap = 'round';
    for (const dx of [-0.34, 0.4]) {
      ctx.beginPath();
      ctx.moveTo(dx * s, -s * 0.75);
      ctx.quadraticCurveTo(dx * s + s * 0.08, -s * 0.45, dx * s - s * 0.03, -s * 0.18);
      ctx.stroke();
    }
    // coat trim: gold buttons, belt, epaulettes for bosses
    ctx.fillStyle = PAL.gold;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath(); ctx.arc(s * 0.05, -s * (1.32 - i * 0.27), s * 0.035, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = 'rgba(10,24,40,0.55)';
    ctx.fillRect(-s * 0.4, -s * 0.62, s * 0.84, s * 0.1);
    ctx.fillStyle = PAL.gold;
    ctx.fillRect(-s * 0.04, -s * 0.62, s * 0.14, s * 0.1);
    if (isBoss) {
      for (const dir of [-1, 1]) {
        ctx.beginPath();
        ctx.ellipse(dir * s * 0.38, -s * 1.4, s * 0.17, s * 0.08, dir * 0.35, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    // arms
    ctx.strokeStyle = tint.dark; ctx.lineWidth = s * 0.16; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-s * 0.32, -s * 1.32);
    ctx.quadraticCurveTo(-s * 0.72, -s * 1.05, -s * 0.78, -s * 0.66);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(s * 0.34, -s * 1.32);
    ctx.quadraticCurveTo(s * 0.74, -s * 1.12, s * 0.82, -s * 0.78);
    ctx.stroke();
    // head with shaded face, kelp hair/beard with beads, glowing eyes
    const faceG = ctx.createRadialGradient(-s * 0.04, -s * 1.82, s * 0.05, s * 0.05, -s * 1.72, s * 0.3);
    faceG.addColorStop(0, '#eef7ee');
    faceG.addColorStop(1, tint.belly);
    ctx.fillStyle = faceG;
    ctx.beginPath(); ctx.arc(s * 0.05, -s * 1.72, s * 0.27, 0, Math.PI * 2); fill();
    ctx.strokeStyle = tint.dark; ctx.lineWidth = s * 0.075; ctx.lineCap = 'round';
    for (let i = -3; i <= 3; i++) {
      ctx.beginPath();
      ctx.moveTo(s * 0.05 + i * s * 0.09, -s * 1.92);
      ctx.quadraticCurveTo(s * 0.05 + i * s * 0.16, -s * 1.58, s * 0.05 + i * s * 0.12,
        kind === 'siren' ? -s * 1.05 : -s * 1.3);
      ctx.stroke();
    }
    ctx.fillStyle = PAL.gold;
    for (const [bx2, by2] of [[-0.24, -1.42], [0.36, -1.46], [-0.3, -1.2], [0.42, -1.24]]) {
      ctx.beginPath(); ctx.arc(bx2 * s, by2 * s, s * 0.032, 0, Math.PI * 2); ctx.fill();
    }
    // heavy brow + grin
    ctx.strokeStyle = 'rgba(5,16,28,0.85)'; ctx.lineWidth = s * 0.045;
    ctx.beginPath();
    ctx.moveTo(-s * 0.14, -s * 1.83); ctx.lineTo(s * 0.02, -s * 1.79);
    ctx.moveTo(s * 0.26, -s * 1.83); ctx.lineTo(s * 0.1, -s * 1.79);
    ctx.stroke();
    eye(ctx, -s * 0.05, -s * 1.74, s * 0.06, true);
    eye(ctx, s * 0.16, -s * 1.74, s * 0.06, true);
    ctx.lineWidth = s * 0.035;
    ctx.beginPath(); ctx.arc(s * 0.05, -s * 1.6, s * 0.11, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
    ctx.fillStyle = '#fdf6e0';
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(s * (0.05 + dir * 0.07), -s * 1.55);
      ctx.lineTo(s * (0.05 + dir * 0.09), -s * 1.46);
      ctx.lineTo(s * (0.05 + dir * 0.12), -s * 1.54);
      ctx.closePath(); ctx.fill();
    }
    // trident in raised hand for bosses/kings, glowing prongs
    if (isBoss) {
      ctx.fillStyle = grad(ctx, s * 0.82, -s * 2.15, s * 0.55, 'rgba(255,220,140,0.5)', 'rgba(255,220,140,0)');
      ctx.fillRect(s * 0.25, -s * 2.72, s * 1.15, s * 1.15);
      ctx.strokeStyle = PAL.gold; ctx.lineWidth = s * 0.06; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(s * 0.82, -s * 0.2); ctx.lineTo(s * 0.82, -s * 2.1);
      ctx.stroke();
      for (const dx of [-0.15, 0, 0.15]) {
        ctx.beginPath();
        ctx.moveTo(s * (0.82 + dx), -s * 2.36);
        ctx.lineTo(s * (0.82 + dx), -s * 2.05);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(s * (0.82 + dx), -s * 2.36);
        ctx.lineTo(s * (0.82 + dx) - s * 0.045, -s * 2.24);
        ctx.moveTo(s * (0.82 + dx), -s * 2.36);
        ctx.lineTo(s * (0.82 + dx) + s * 0.045, -s * 2.24);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(s * 0.67, -s * 2.05); ctx.lineTo(s * 0.97, -s * 2.05);
      ctx.stroke();
      drawCrown(ctx, s * 0.05, -s * 1.97, s * 0.62);
    }
  } else if (kind === 'squid') {
    ctx.strokeStyle = tint.body; ctx.lineWidth = s * 0.13; ctx.lineCap = 'round';
    for (let i = -3; i <= 3; i++) {
      ctx.beginPath();
      ctx.moveTo(i * s * 0.16, -s * 0.55);
      ctx.bezierCurveTo(i * s * 0.34, -s * 0.3, i * s * 0.1, -s * 0.18, i * s * 0.3, -s * 0.02);
      ctx.stroke();
    }
    ctx.fillStyle = bodyGrad;
    ctx.beginPath();
    ctx.moveTo(-s * 0.55, -s * 0.5);
    ctx.bezierCurveTo(-s * 0.6, -s * 1.4, -s * 0.25, -s * 1.95, 0, -s * 2.0);
    ctx.bezierCurveTo(s * 0.25, -s * 1.95, s * 0.6, -s * 1.4, s * 0.55, -s * 0.5);
    ctx.bezierCurveTo(s * 0.25, -s * 0.38, -s * 0.25, -s * 0.38, -s * 0.55, -s * 0.5);
    ctx.closePath(); fill();
    ctx.fillStyle = 'rgba(255,255,255,0.3)';
    ctx.beginPath(); ctx.ellipse(-s * 0.22, -s * 1.45, s * 0.14, s * 0.34, -0.3, 0, Math.PI * 2); ctx.fill();
    eye(ctx, -s * 0.2, -s * 0.85, s * 0.11, isBoss);
    eye(ctx, s * 0.2, -s * 0.85, s * 0.11, isBoss);
    if (isBoss) drawCrown(ctx, 0, -s * 2.02, s * 0.5);
  } else if (kind === 'turtle' || kind === 'barnacle') {
    ctx.fillStyle = tint.dark;
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(dir * s * 0.72, -s * 0.18, s * 0.3, s * 0.14, dir * 0.4, 0, Math.PI * 2);
      fill();
    }
    ctx.fillStyle = bodyGrad;
    bodyPath(ctx, s, s * 0.85, s * 0.78); fill();
    // shell plates
    ctx.strokeStyle = 'rgba(247,239,219,0.4)'; ctx.lineWidth = s * 0.045;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.arc(0, -s * 0.55, s * (0.62 - i * 0.2), Math.PI * 1.08, Math.PI * 1.92);
      ctx.stroke();
    }
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(i * s * 0.3, -s * 1.28);
      ctx.quadraticCurveTo(i * s * 0.36, -s * 0.8, i * s * 0.34, -s * 0.3);
      ctx.stroke();
    }
    // barnacle clusters
    ctx.fillStyle = tint.belly;
    for (let i = 0; i < 7; i++) {
      const bx = -s * 0.55 + (i % 4) * s * 0.34;
      const by = -s * 1.05 + Math.floor(i / 4) * s * 0.34;
      ctx.beginPath(); ctx.arc(bx, by, s * 0.09, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = tint.dark;
      ctx.beginPath(); ctx.arc(bx, by, s * 0.04, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = tint.belly;
    }
    // head
    ctx.fillStyle = tint.body;
    ctx.beginPath(); ctx.arc(-s * 0.88, -s * 0.62, s * 0.24, 0, Math.PI * 2); fill();
    eye(ctx, -s * 0.96, -s * 0.7, s * 0.07, isBoss);
    if (isBoss) drawCrown(ctx, 0, -s * 1.32, s * 0.5);
  } else if (kind === 'ray') {
    ctx.strokeStyle = tint.dark; ctx.lineWidth = s * 0.06; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(s * 0.3, -s * 0.4);
    ctx.bezierCurveTo(s * 0.9, -s * 0.25, s * 1.2, -s * 0.5, s * 1.35, -s * 0.15);
    ctx.stroke();
    ctx.fillStyle = bodyGrad;
    ctx.beginPath();
    ctx.moveTo(-s * 1.15, -s * 0.75);
    ctx.bezierCurveTo(-s * 0.6, -s * 1.35, s * 0.1, -s * 1.45, s * 0.55, -s * 1.05);
    ctx.bezierCurveTo(s * 0.95, -s * 0.75, s * 0.7, -s * 0.35, s * 0.2, -s * 0.28);
    ctx.bezierCurveTo(-s * 0.4, -s * 0.2, -s * 0.95, -s * 0.4, -s * 1.15, -s * 0.75);
    ctx.closePath(); fill();
    ctx.fillStyle = tint.belly;
    ctx.beginPath(); ctx.ellipse(-s * 0.25, -s * 0.62, s * 0.42, s * 0.24, 0, 0, Math.PI * 2); ctx.fill();
    eye(ctx, -s * 0.45, -s * 0.95, s * 0.08, isBoss);
    eye(ctx, -s * 0.05, -s * 0.98, s * 0.08, isBoss);
  } else if (kind === 'urchin') {
    ctx.strokeStyle = tint.dark; ctx.lineWidth = s * 0.055; ctx.lineCap = 'round';
    for (let i = 0; i < 22; i++) {
      const a = (i / 22) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * s * 0.42, -s * 0.72 + Math.sin(a) * s * 0.42);
      ctx.lineTo(Math.cos(a) * s * 0.85, -s * 0.72 + Math.sin(a) * s * 0.8);
      ctx.stroke();
    }
    ctx.fillStyle = bodyGrad;
    ctx.beginPath(); ctx.arc(0, -s * 0.72, s * 0.5, 0, Math.PI * 2); fill();
    eye(ctx, -s * 0.16, -s * 0.8, s * 0.09, isBoss);
    eye(ctx, s * 0.16, -s * 0.8, s * 0.09, isBoss);
    ctx.strokeStyle = tint.belly; ctx.lineWidth = s * 0.05;
    ctx.beginPath(); ctx.arc(0, -s * 0.58, s * 0.18, 0.25, Math.PI - 0.25); ctx.stroke();
  } else if (kind === 'gull') {
    // wings
    ctx.fillStyle = tint.body;
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(dir * s * 0.15, -s * 0.95);
      ctx.bezierCurveTo(dir * s * 0.85, -s * 1.65, dir * s * 1.25, -s * 1.5, dir * s * 1.3, -s * 1.05);
      ctx.bezierCurveTo(dir * s * 0.85, -s * 1.15, dir * s * 0.45, -s * 0.95, dir * s * 0.2, -s * 0.75);
      ctx.closePath(); fill();
    }
    ctx.fillStyle = tint.belly;
    ctx.beginPath(); ctx.ellipse(0, -s * 0.72, s * 0.42, s * 0.55, 0, 0, Math.PI * 2); fill();
    ctx.beginPath(); ctx.arc(-s * 0.12, -s * 1.32, s * 0.26, 0, Math.PI * 2); fill();
    ctx.fillStyle = PAL.gold;
    ctx.beginPath();
    ctx.moveTo(-s * 0.36, -s * 1.34); ctx.lineTo(-s * 0.78, -s * 1.24); ctx.lineTo(-s * 0.34, -s * 1.18);
    ctx.closePath(); ctx.fill();
    eye(ctx, -s * 0.2, -s * 1.38, s * 0.06, isBoss);
    ctx.strokeStyle = PAL.goldDeep; ctx.lineWidth = s * 0.05; ctx.lineCap = 'round';
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(dir * s * 0.16, -s * 0.22); ctx.lineTo(dir * s * 0.2, -s * 0.02);
      ctx.stroke();
    }
  } else {
    ctx.fillStyle = bodyGrad;
    bodyPath(ctx, s, s * 0.8, s * 0.8); fill();
    eye(ctx, -s * 0.25, -s * 0.95, s * 0.09, isBoss);
    eye(ctx, s * 0.25, -s * 0.95, s * 0.09, isBoss);
  }
  ctx.restore();
}

export function drawCrown(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = grad(ctx, 0, -s * 0.2, s, '#f4cf7d', PAL.goldDeep);
  ctx.strokeStyle = 'rgba(90,60,10,0.7)';
  ctx.lineWidth = Math.max(1.5, s * 0.05);
  ctx.beginPath();
  ctx.moveTo(-s * 0.55, 0);
  ctx.lineTo(-s * 0.55, -s * 0.42);
  ctx.lineTo(-s * 0.28, -s * 0.16);
  ctx.lineTo(0, -s * 0.55);
  ctx.lineTo(s * 0.28, -s * 0.16);
  ctx.lineTo(s * 0.55, -s * 0.42);
  ctx.lineTo(s * 0.55, 0);
  ctx.closePath();
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = PAL.coral;
  ctx.beginPath(); ctx.arc(0, -s * 0.14, s * 0.09, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = PAL.seafoam;
  ctx.beginPath(); ctx.arc(-s * 0.34, -s * 0.12, s * 0.06, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(s * 0.34, -s * 0.12, s * 0.06, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.fillRect(-s * 0.52, -s * 0.4, s * 0.1, s * 0.34);
  ctx.restore();
}

// ------------------------------------------------------------- card motifs

export function drawMotif(ctx, motif, x, y, w, h, suitColor) {
  ctx.save();
  ctx.translate(x, y);
  const s = Math.min(w, h);
  ctx.strokeStyle = suitColor;
  ctx.fillStyle = suitColor;
  ctx.lineWidth = s * 0.07;
  ctx.lineCap = 'round';
  const wave = (yy, amp) => {
    ctx.beginPath();
    for (let i = 0; i <= 20; i++) {
      const px = -w * 0.38 + (i / 20) * w * 0.76;
      const py = yy + Math.sin(i * 0.9) * amp;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();
  };
  switch (motif) {
    case 'wave': wave(-s * 0.18, s * 0.12); wave(s * 0.08, s * 0.12); wave(s * 0.34, s * 0.1); break;
    case 'lantern':
      ctx.strokeRect(-s * 0.2, -s * 0.34, s * 0.4, s * 0.62);
      ctx.beginPath(); ctx.arc(0, -s * 0.02, s * 0.13, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-s * 0.26, -s * 0.34); ctx.lineTo(0, -s * 0.52); ctx.lineTo(s * 0.26, -s * 0.34); ctx.stroke();
      break;
    case 'anchor':
      ctx.beginPath(); ctx.arc(0, -s * 0.36, s * 0.11, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, -s * 0.25); ctx.lineTo(0, s * 0.4); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-s * 0.3, -s * 0.08); ctx.lineTo(s * 0.3, -s * 0.08); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-s * 0.42, s * 0.1);
      ctx.quadraticCurveTo(-s * 0.4, s * 0.48, 0, s * 0.42);
      ctx.quadraticCurveTo(s * 0.4, s * 0.48, s * 0.42, s * 0.1);
      ctx.stroke();
      break;
    case 'hook': case 'gaff':
      ctx.beginPath();
      ctx.moveTo(s * 0.25, -s * 0.45);
      ctx.quadraticCurveTo(-s * 0.35, -s * 0.1, -s * 0.2, s * 0.3);
      ctx.quadraticCurveTo(-s * 0.05, s * 0.52, s * 0.28, s * 0.36);
      ctx.stroke();
      ctx.beginPath(); ctx.moveTo(s * 0.25, -s * 0.45); ctx.lineTo(s * 0.42, -s * 0.28); ctx.stroke();
      break;
    case 'storm':
      ctx.beginPath();
      ctx.arc(-s * 0.18, -s * 0.2, s * 0.24, Math.PI * 0.5, Math.PI * 1.6);
      ctx.arc(s * 0.14, -s * 0.3, s * 0.28, Math.PI * 1.1, Math.PI * 2.05);
      ctx.lineTo(s * 0.34, -s * 0.05); ctx.lineTo(-s * 0.36, -s * 0.05);
      ctx.closePath(); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(s * 0.05, -s * 0.02); ctx.lineTo(-s * 0.14, s * 0.3); ctx.lineTo(s * 0.02, s * 0.3); ctx.lineTo(-s * 0.08, s * 0.52);
      ctx.stroke();
      break;
    case 'moon':
      ctx.beginPath(); ctx.arc(0, 0, s * 0.36, Math.PI * 0.35, Math.PI * 1.65); ctx.stroke();
      ctx.beginPath(); ctx.arc(s * 0.22, 0, s * 0.3, Math.PI * 0.45, Math.PI * 1.55, true); ctx.stroke();
      break;
    case 'shell':
      for (let i = 0; i < 3; i++) {
        ctx.beginPath(); ctx.arc(0, s * 0.15, s * (0.38 - i * 0.12), Math.PI, Math.PI * 2); ctx.stroke();
      }
      ctx.beginPath(); ctx.moveTo(-s * 0.38, s * 0.15); ctx.lineTo(s * 0.38, s * 0.15); ctx.stroke();
      break;
    case 'reef':
      for (const dx of [-0.28, 0, 0.28]) {
        ctx.beginPath();
        ctx.moveTo(dx * s, s * 0.42);
        ctx.quadraticCurveTo(dx * s - s * 0.1, s * 0.05, dx * s + s * 0.06, -s * 0.34);
        ctx.stroke();
        ctx.beginPath(); ctx.arc(dx * s + s * 0.06, -s * 0.38, s * 0.07, 0, Math.PI * 2); ctx.fill();
      }
      break;
    case 'bottle':
      ctx.strokeRect(-s * 0.16, -s * 0.05, s * 0.32, s * 0.48);
      ctx.beginPath(); ctx.moveTo(-s * 0.07, -s * 0.05); ctx.lineTo(-s * 0.07, -s * 0.34); ctx.lineTo(s * 0.07, -s * 0.34); ctx.lineTo(s * 0.07, -s * 0.05); ctx.stroke();
      wave(s * 0.22, s * 0.05);
      break;
    case 'chart': case 'compass':
      ctx.beginPath(); ctx.arc(0, 0, s * 0.38, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.38); ctx.lineTo(s * 0.1, 0); ctx.lineTo(0, s * 0.38); ctx.lineTo(-s * 0.1, 0);
      ctx.closePath(); ctx.fill();
      break;
    case 'net':
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath(); ctx.moveTo(i * s * 0.18, -s * 0.4); ctx.lineTo(i * s * 0.18, s * 0.4); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-s * 0.4, i * s * 0.18); ctx.lineTo(s * 0.4, i * s * 0.18); ctx.stroke();
      }
      break;
    case 'rope':
      ctx.beginPath(); ctx.arc(-s * 0.14, 0, s * 0.24, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(s * 0.16, 0, s * 0.24, 0, Math.PI * 2); ctx.stroke();
      break;
    case 'gull':
      ctx.beginPath();
      ctx.moveTo(-s * 0.45, 0);
      ctx.quadraticCurveTo(-s * 0.2, -s * 0.35, 0, -s * 0.05);
      ctx.quadraticCurveTo(s * 0.2, -s * 0.35, s * 0.45, 0);
      ctx.stroke();
      wave(s * 0.32, s * 0.07);
      break;
    case 'jaw':
      for (let i = 0; i < 5; i++) {
        const tx = -s * 0.36 + i * s * 0.18;
        ctx.beginPath();
        ctx.moveTo(tx, -s * 0.3); ctx.lineTo(tx + s * 0.08, s * 0.05); ctx.lineTo(tx + s * 0.16, -s * 0.3);
        ctx.closePath(); ctx.fill();
        ctx.beginPath();
        ctx.moveTo(tx, s * 0.38); ctx.lineTo(tx + s * 0.08, s * 0.1); ctx.lineTo(tx + s * 0.16, s * 0.38);
        ctx.closePath(); ctx.fill();
      }
      break;
    case 'tentacle':
      ctx.beginPath();
      ctx.moveTo(-s * 0.3, s * 0.45);
      ctx.bezierCurveTo(-s * 0.35, -s * 0.1, s * 0.3, -s * 0.2, s * 0.28, -s * 0.45);
      ctx.stroke();
      for (let i = 0; i < 4; i++) {
        ctx.beginPath(); ctx.arc(-s * 0.18 + i * s * 0.13, s * 0.28 - i * s * 0.18, s * 0.055, 0, Math.PI * 2); ctx.stroke();
      }
      break;
    case 'trident':
      ctx.beginPath(); ctx.moveTo(0, s * 0.45); ctx.lineTo(0, -s * 0.1); ctx.stroke();
      for (const dx of [-0.26, 0, 0.26]) {
        ctx.beginPath(); ctx.moveTo(dx * s, -s * 0.45); ctx.lineTo(dx * s, -s * 0.1); ctx.stroke();
      }
      ctx.beginPath(); ctx.moveTo(-s * 0.26, -s * 0.1); ctx.lineTo(s * 0.26, -s * 0.1); ctx.stroke();
      break;
    case 'pearl':
      ctx.beginPath(); ctx.arc(0, s * 0.05, s * 0.24, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(-s * 0.08, -s * 0.03, s * 0.07, 0, Math.PI * 2); ctx.fill();
      wave(s * 0.42, s * 0.06);
      break;
    case 'hammer':
      ctx.beginPath(); ctx.moveTo(-s * 0.3, s * 0.45); ctx.lineTo(s * 0.18, -s * 0.05); ctx.stroke();
      ctx.save();
      ctx.translate(s * 0.22, -s * 0.16); ctx.rotate(-0.7);
      ctx.fillRect(-s * 0.34, -s * 0.14, s * 0.68, s * 0.28);
      ctx.restore();
      break;
    case 'coin':
      ctx.beginPath(); ctx.arc(0, 0, s * 0.34, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, s * 0.2, 0, Math.PI * 2); ctx.stroke();
      break;
    case 'flame':
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.48);
      ctx.bezierCurveTo(s * 0.34, -s * 0.1, s * 0.3, s * 0.3, 0, s * 0.44);
      ctx.bezierCurveTo(-s * 0.3, s * 0.3, -s * 0.34, -s * 0.1, 0, -s * 0.48);
      ctx.fill();
      break;
    default:
      wave(-s * 0.1, s * 0.12); wave(s * 0.2, s * 0.1);
  }
  ctx.restore();
}
