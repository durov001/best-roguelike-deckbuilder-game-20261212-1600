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
  { body: '#35967d', belly: '#b5e6d2', dark: '#1d5a4a', accent: '#e8b64c' },
  { body: '#5278ad', belly: '#bdd4f2', dark: '#2c4770', accent: '#e4572e' },
  { body: '#84579c', belly: '#dcc0ec', dark: '#4a2f5e', accent: '#3ec6b8' },
];
export const actTint = (act) => ACT_TINTS[Math.min(2, Math.max(0, act - 1))];

function grad(ctx, x, y, r, inner, outer) {
  const g = ctx.createRadialGradient(x, y, r * 0.1, x, y, r);
  g.addColorStop(0, inner);
  g.addColorStop(1, outer);
  return g;
}

function shadow(ctx, x, y, w) {
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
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

export function drawScene(ctx, W, H, act, t) {
  const sky = ctx.createLinearGradient(0, 0, 0, H * 0.72);
  sky.addColorStop(0, PAL.skyTop);
  sky.addColorStop(0.6, PAL.skyMid);
  sky.addColorStop(1, '#1d4a63');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  // moon + halo
  const mx = W * 0.86, my = H * 0.16;
  ctx.fillStyle = grad(ctx, mx, my, 150, 'rgba(247,239,219,0.5)', 'rgba(247,239,219,0)');
  ctx.fillRect(mx - 160, my - 160, 320, 320);
  ctx.fillStyle = '#f7efdb';
  ctx.beginPath(); ctx.arc(mx, my, 34, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(16,38,59,0.16)';
  ctx.beginPath(); ctx.arc(mx - 12, my - 8, 7, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(mx + 10, my + 12, 5, 0, Math.PI * 2); ctx.fill();

  // stars / rain specks
  ctx.fillStyle = 'rgba(247,239,219,0.55)';
  for (let i = 0; i < 70; i++) {
    const sx = ((i * 173) % W), sy = ((i * 97) % (H * 0.45));
    ctx.fillRect(sx, sy, 2, 2);
  }

  // distant headland + lighthouse silhouette, beam sweeping the sea
  ctx.fillStyle = '#0c2236';
  ctx.beginPath();
  ctx.moveTo(0, H * 0.62);
  ctx.bezierCurveTo(W * 0.1, H * 0.5, W * 0.16, H * 0.52, W * 0.24, H * 0.62);
  ctx.lineTo(W * 0.24, H * 0.72); ctx.lineTo(0, H * 0.72);
  ctx.closePath(); ctx.fill();
  const lx = W * 0.115, ly = H * 0.52;
  ctx.fillStyle = '#0a1c2e';
  ctx.beginPath();
  ctx.moveTo(lx - 13, ly); ctx.lineTo(lx - 8, ly - 86); ctx.lineTo(lx + 8, ly - 86); ctx.lineTo(lx + 13, ly);
  ctx.closePath(); ctx.fill();
  ctx.fillRect(lx - 11, ly - 100, 22, 15);
  ctx.beginPath();
  ctx.moveTo(lx - 14, ly - 100); ctx.lineTo(lx, ly - 118); ctx.lineTo(lx + 14, ly - 100);
  ctx.closePath(); ctx.fill();
  const beam = ctx.createLinearGradient(lx, ly - 92, W * 0.62, H * 0.34);
  beam.addColorStop(0, 'rgba(232,182,76,0.34)');
  beam.addColorStop(1, 'rgba(232,182,76,0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(lx + 6, ly - 98);
  ctx.lineTo(W * 0.64, H * 0.26);
  ctx.lineTo(W * 0.64, H * 0.44);
  ctx.lineTo(lx + 6, ly - 86);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = grad(ctx, lx, ly - 92, 26, 'rgba(255,220,140,0.95)', 'rgba(255,220,140,0)');
  ctx.fillRect(lx - 28, ly - 120, 56, 56);

  // sea
  const sea = ctx.createLinearGradient(0, H * 0.62, 0, H);
  sea.addColorStop(0, PAL.seaLight);
  sea.addColorStop(1, PAL.sea);
  ctx.fillStyle = sea;
  ctx.fillRect(0, H * 0.62, W, H * 0.38);
  ctx.strokeStyle = 'rgba(158,216,192,0.35)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 7; row++) {
    const y = H * 0.65 + row * H * 0.045;
    ctx.beginPath();
    for (let x = 0; x <= W; x += 16) {
      const yy = y + Math.sin(x * 0.02 + row * 1.7 + t * 0.7) * 3;
      if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  // moon glitter path
  ctx.fillStyle = 'rgba(247,239,219,0.28)';
  for (let i = 0; i < 26; i++) {
    const gy = H * 0.64 + i * 9;
    const gw = 8 + (i % 5) * 7;
    ctx.fillRect(mx - gw / 2 + Math.sin(i * 2.3) * 16, gy, gw, 2.5);
  }

  // rocky shore platform the fight stands on
  const rock = ctx.createLinearGradient(0, H * 0.68, 0, H * 0.86);
  rock.addColorStop(0, PAL.rockLight);
  rock.addColorStop(1, PAL.rock);
  ctx.fillStyle = rock;
  ctx.beginPath();
  ctx.moveTo(W * 0.02, H * 0.86);
  ctx.bezierCurveTo(W * 0.06, H * 0.72, W * 0.2, H * 0.69, W * 0.38, H * 0.7);
  ctx.bezierCurveTo(W * 0.6, H * 0.71, W * 0.82, H * 0.7, W * 0.98, H * 0.76);
  ctx.lineTo(W * 0.98, H * 0.86);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(158,216,192,0.5)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(W * 0.02, H * 0.86);
  ctx.bezierCurveTo(W * 0.06, H * 0.72, W * 0.2, H * 0.69, W * 0.38, H * 0.7);
  ctx.bezierCurveTo(W * 0.6, H * 0.71, W * 0.82, H * 0.7, W * 0.98, H * 0.76);
  ctx.stroke();
  // foam flecks on the rock edge
  ctx.fillStyle = 'rgba(247,239,219,0.6)';
  for (let i = 0; i < 30; i++) {
    const fx = W * 0.05 + ((i * 211) % (W * 0.9));
    const fy = H * 0.72 + ((i * 53) % 60);
    ctx.beginPath(); ctx.ellipse(fx, fy, 5 + (i % 4) * 3, 2, 0, 0, Math.PI * 2); ctx.fill();
  }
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
  // coat body, curved silhouette with gradient
  const body = ctx.createLinearGradient(-s * 0.4, -s * 1.5, s * 0.4, 0);
  body.addColorStop(0, coat);
  body.addColorStop(1, coatDark);
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(-s * 0.34, -s * 0.28);
  ctx.bezierCurveTo(-s * 0.44, -s * 0.9, -s * 0.36, -s * 1.28, -s * 0.18, -s * 1.42);
  ctx.bezierCurveTo(-s * 0.05, -s * 1.52, s * 0.16, -s * 1.52, s * 0.26, -s * 1.4);
  ctx.bezierCurveTo(s * 0.42, -s * 1.1, s * 0.4, -s * 0.6, s * 0.36, -s * 0.28);
  ctx.bezierCurveTo(s * 0.1, -s * 0.18, -s * 0.12, -s * 0.18, -s * 0.34, -s * 0.28);
  ctx.closePath(); ctx.fill();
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
  // scarf
  ctx.fillStyle = '#b23a2e';
  ctx.beginPath();
  ctx.moveTo(-s * 0.2, -s * 1.46);
  ctx.bezierCurveTo(-s * 0.5, -s * 1.4, -s * 0.62, -s * 1.18, -s * 0.58, -s * 0.98);
  ctx.bezierCurveTo(-s * 0.42, -s * 1.06, -s * 0.3, -s * 1.24, -s * 0.12, -s * 1.34);
  ctx.closePath(); ctx.fill();
  // head + beard
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath(); ctx.arc(s * 0.04, -s * 1.62, s * 0.21, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = keeperId === 'tam' ? '#cfd4d8' : '#5c4630';
  ctx.beginPath();
  ctx.moveTo(-s * 0.14, -s * 1.58);
  ctx.bezierCurveTo(-s * 0.1, -s * 1.3, s * 0.02, -s * 1.22, s * 0.1, -s * 1.3);
  ctx.bezierCurveTo(s * 0.2, -s * 1.4, s * 0.22, -s * 1.54, s * 0.2, -s * 1.62);
  ctx.bezierCurveTo(s * 0.05, -s * 1.5, -s * 0.05, -s * 1.5, -s * 0.14, -s * 1.58);
  ctx.closePath(); ctx.fill();
  eye(ctx, s * 0.13, -s * 1.66, s * 0.035, false);
  // sou'wester hat
  ctx.fillStyle = coatDark;
  ctx.beginPath();
  ctx.ellipse(s * 0.03, -s * 1.78, s * 0.34, s * 0.09, -0.06, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-s * 0.18, -s * 1.78);
  ctx.bezierCurveTo(-s * 0.16, -s * 2.02, s * 0.2, -s * 2.02, s * 0.24, -s * 1.78);
  ctx.closePath(); ctx.fill();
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
  ctx.strokeStyle = 'rgba(6,18,30,0.65)';
  ctx.lineWidth = Math.max(2, s * 0.028);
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
    } else {
      ctx.fillStyle = bodyGrad;
      bodyPath(ctx, s, s * 0.78, s * 0.62); fill();
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      ctx.beginPath(); ctx.ellipse(-s * 0.28, -s * 0.78, s * 0.34, s * 0.16, -0.25, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = tint.belly;
      for (let i = 0; i < 6; i++) {
        ctx.beginPath();
        ctx.arc(-s * 0.5 + (i % 3) * s * 0.42, -s * 0.62 + Math.floor(i / 3) * s * 0.3, s * 0.055, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.strokeStyle = 'rgba(247,239,219,0.45)'; ctx.lineWidth = s * 0.04;
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath();
        ctx.arc(i * s * 0.34, -s * 0.62, s * 0.3, Math.PI * 1.15, Math.PI * 1.85);
        ctx.stroke();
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
    dome.addColorStop(1, tint.body);
    ctx.fillStyle = dome;
    ctx.beginPath();
    ctx.moveTo(-s * 0.72, -s * 0.6);
    ctx.bezierCurveTo(-s * 0.78, -s * 1.5, -s * 0.35, -s * 1.78, 0, -s * 1.78);
    ctx.bezierCurveTo(s * 0.35, -s * 1.78, s * 0.78, -s * 1.5, s * 0.72, -s * 0.6);
    ctx.bezierCurveTo(s * 0.4, -s * 0.45, -s * 0.4, -s * 0.45, -s * 0.72, -s * 0.6);
    ctx.closePath(); fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath(); ctx.ellipse(-s * 0.3, -s * 1.35, s * 0.2, s * 0.32, -0.4, 0, Math.PI * 2); ctx.fill();
    eye(ctx, -s * 0.22, -s * 1.05, s * 0.08, isBoss);
    eye(ctx, s * 0.22, -s * 1.05, s * 0.08, isBoss);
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
    // tattered coat / tail
    ctx.fillStyle = bodyGrad;
    ctx.beginPath();
    ctx.moveTo(-s * 0.42, 0);
    ctx.bezierCurveTo(-s * 0.5, -s * 0.9, -s * 0.4, -s * 1.3, -s * 0.16, -s * 1.48);
    ctx.bezierCurveTo(0, -s * 1.56, s * 0.2, -s * 1.56, s * 0.3, -s * 1.44);
    ctx.bezierCurveTo(s * 0.46, -s * 1.0, s * 0.44, -s * 0.5, s * 0.5, 0);
    ctx.lineTo(s * 0.28, -s * 0.14); ctx.lineTo(s * 0.08, 0); ctx.lineTo(-s * 0.12, -s * 0.14); ctx.lineTo(-s * 0.3, 0);
    ctx.closePath(); fill();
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
    // head
    ctx.fillStyle = tint.belly;
    ctx.beginPath(); ctx.arc(s * 0.05, -s * 1.72, s * 0.27, 0, Math.PI * 2); fill();
    // kelp hair / beard
    ctx.strokeStyle = tint.dark; ctx.lineWidth = s * 0.07;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(s * 0.05 + i * s * 0.11, -s * 1.9);
      ctx.quadraticCurveTo(s * 0.05 + i * s * 0.17, -s * 1.55, s * 0.05 + i * s * 0.13, -s * 1.34);
      ctx.stroke();
    }
    eye(ctx, -s * 0.05, -s * 1.74, s * 0.055, true);
    eye(ctx, s * 0.16, -s * 1.74, s * 0.055, true);
    // trident in raised hand for bosses/kings
    if (isBoss) {
      ctx.strokeStyle = PAL.gold; ctx.lineWidth = s * 0.055;
      ctx.beginPath();
      ctx.moveTo(s * 0.82, -s * 0.2); ctx.lineTo(s * 0.82, -s * 2.1);
      ctx.stroke();
      for (const dx of [-0.14, 0, 0.14]) {
        ctx.beginPath();
        ctx.moveTo(s * (0.82 + dx), -s * 2.32);
        ctx.lineTo(s * (0.82 + dx), -s * 2.05);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(s * 0.68, -s * 2.05); ctx.lineTo(s * 0.96, -s * 2.05);
      ctx.stroke();
      drawCrown(ctx, s * 0.05, -s * 1.98, s * 0.55);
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
    default:
      wave(-s * 0.1, s * 0.12); wave(s * 0.2, s * 0.1);
  }
  ctx.restore();
}
