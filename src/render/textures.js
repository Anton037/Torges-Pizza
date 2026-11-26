import * as GL from './webgl/index.js';
import { randomFrom, TAU } from './primitives.js';

function hasDomCanvas() {
  return typeof document !== 'undefined' && typeof document.createElement === 'function';
}

export function makeCanvasTexture(w, h, drawFn, { repeat = false, nearest = false, srgb = true } = {}) {
  if (!hasDomCanvas()) {
    return new GL.Texture();
  }
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = !nearest;
  drawFn(ctx, w, h);
  const texture = new GL.CanvasTexture(canvas);
  if (srgb) texture.colorSpace = GL.SRGBColorSpace;
  if (nearest) {
    texture.magFilter = GL.NearestFilter;
    texture.minFilter = GL.NearestFilter;
    texture.generateMipmaps = false;
  } else {
    texture.magFilter = GL.LinearFilter;
    texture.minFilter = GL.LinearMipmapLinearFilter;
    texture.anisotropy = 8;
  }
  if (repeat) {
    texture.wrapS = GL.RepeatWrapping;
    texture.wrapT = GL.RepeatWrapping;
  }
  return texture;
}

/**
 * Generates matching Procedural PBR Surface Maps (Albedo + Sobel Tangent Normal + Roughness)
 * for Chilla's Art "Closing Shift" wet tiles, grouted ceramic walls, stainless steel, and shutters!
 */
export function makePbrSurfaceSet(w, h, paintFn, { repeat = true, normalStrength = 2.2 } = {}) {
  if (!hasDomCanvas()) {
    const dummy = new GL.Texture();
    return { map: dummy, normalMap: dummy, roughnessMap: dummy };
  }

  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = w;
  albedoCanvas.height = h;
  const albedoCtx = albedoCanvas.getContext('2d');

  const heightCanvas = document.createElement('canvas');
  heightCanvas.width = w;
  heightCanvas.height = h;
  const heightCtx = heightCanvas.getContext('2d');
  heightCtx.fillStyle = '#808080';
  heightCtx.fillRect(0, 0, w, h);

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = w;
  roughCanvas.height = h;
  const roughCtx = roughCanvas.getContext('2d');
  roughCtx.fillStyle = '#909090';
  roughCtx.fillRect(0, 0, w, h);

  paintFn({ albedoCtx, heightCtx, roughCtx, w, h });

  // Compute tangent-space normal map from heightCanvas via Sobel operator
  const normalCanvas = document.createElement('canvas');
  normalCanvas.width = w;
  normalCanvas.height = h;
  const nCtx = normalCanvas.getContext('2d');
  const hData = heightCtx.getImageData(0, 0, w, h).data;
  const nImg = nCtx.createImageData(w, h);
  const nData = nImg.data;

  const sampleH = (x, y) => {
    const wx = ((x % w) + w) % w;
    const wy = ((y % h) + h) % h;
    return hData[(wy * w + wx) * 4] / 255;
  };

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const tl = sampleH(x - 1, y - 1);
      const l = sampleH(x - 1, y);
      const bl = sampleH(x - 1, y + 1);
      const t = sampleH(x, y - 1);
      const b = sampleH(x, y + 1);
      const tr = sampleH(x + 1, y - 1);
      const r = sampleH(x + 1, y);
      const br = sampleH(x + 1, y + 1);

      const dx = ((tr + 2 * r + br) - (tl + 2 * l + bl)) * normalStrength;
      const dy = ((bl + 2 * b + br) - (tl + 2 * t + tr)) * normalStrength;
      const nx = -dx;
      const ny = -dy;
      const nz = 1.0;
      const invLen = 1 / Math.hypot(nx, ny, nz);

      const idx = (y * w + x) * 4;
      nData[idx] = Math.round((nx * invLen * 0.5 + 0.5) * 255);
      nData[idx + 1] = Math.round((ny * invLen * 0.5 + 0.5) * 255);
      nData[idx + 2] = Math.round((nz * invLen * 0.5 + 0.5) * 255);
      nData[idx + 3] = 255;
    }
  }
  nCtx.putImageData(nImg, 0, 0);

  const wrapCfg = (tex, isColor = false) => {
    if (isColor) tex.colorSpace = GL.SRGBColorSpace;
    tex.magFilter = GL.LinearFilter;
    tex.minFilter = GL.LinearMipmapLinearFilter;
    if (repeat) {
      tex.wrapS = GL.RepeatWrapping;
      tex.wrapT = GL.RepeatWrapping;
    }
    return tex;
  };

  return {
    map: wrapCfg(new GL.CanvasTexture(albedoCanvas), true),
    normalMap: wrapCfg(new GL.CanvasTexture(normalCanvas), false),
    roughnessMap: wrapCfg(new GL.CanvasTexture(roughCanvas), false),
  };
}

export function quarryFloorPbrSet() {
  return makePbrSurfaceSet(256, 256, ({ albedoCtx, heightCtx, roughCtx, w, h }) => {
    const rng = randomFrom(404);
    const tile = 64;
    for (let y = 0; y < h; y += tile) {
      for (let x = 0; x < w; x += tile) {
        const dark = ((x / tile) + (y / tile)) % 2 === 0;
        albedoCtx.fillStyle = dark ? '#161920' : '#a8a090';
        albedoCtx.fillRect(x, y, tile, tile);
        albedoCtx.strokeStyle = '#0a0b0f';
        albedoCtx.lineWidth = 3;
        albedoCtx.strokeRect(x + 1.5, y + 1.5, tile - 3, tile - 3);

        // Recessed grout in height map
        heightCtx.fillStyle = '#c8c8c8';
        heightCtx.fillRect(x + 3, y + 3, tile - 6, tile - 6);
        heightCtx.strokeStyle = '#222222';
        heightCtx.lineWidth = 4;
        heightCtx.strokeRect(x + 1.5, y + 1.5, tile - 3, tile - 3);

        // Base tile roughness (medium-glossy ceramic) + matte grout
        roughCtx.fillStyle = dark ? '#585858' : '#6e6e6e';
        roughCtx.fillRect(x + 3, y + 3, tile - 6, tile - 6);
        roughCtx.strokeStyle = '#e0e0e0';
        roughCtx.lineWidth = 4;
        roughCtx.strokeRect(x + 1.5, y + 1.5, tile - 3, tile - 3);
      }
    }

    // Wet puddles & kitchen grease patches (darker albedo, ultra-low glossy roughness!)
    for (let i = 0; i < 18; i++) {
      const px = rng() * w;
      const py = rng() * h;
      const pr = 12 + rng() * 28;
      albedoCtx.fillStyle = 'rgba(12, 14, 18, 0.22)';
      albedoCtx.beginPath();
      albedoCtx.arc(px, py, pr, 0, TAU);
      albedoCtx.fill();

      roughCtx.fillStyle = '#181818'; // wet mirror-like specular!
      roughCtx.beginPath();
      roughCtx.arc(px, py, pr, 0, TAU);
      roughCtx.fill();
    }

    // Scuff marks & tracked dirt
    for (let i = 0; i < 220; i++) {
      albedoCtx.fillStyle = 'rgba(18, 14, 10, 0.22)';
      albedoCtx.fillRect(rng() * w, rng() * h, 2 + rng() * 7, 2 + rng() * 5);
    }
  }, { repeat: true, normalStrength: 2.5 });
}

export function ceramicWallPbrSet() {
  return makePbrSurfaceSet(256, 256, ({ albedoCtx, heightCtx, roughCtx, w, h }) => {
    const rng = randomFrom(808);
    // Upper cold off-white/grey glazed Imbiss ceramic tiles
    albedoCtx.fillStyle = '#8b908b';
    albedoCtx.fillRect(0, 0, w, 152);
    // Mid dark bottle-green German Imbiss border strip
    albedoCtx.fillStyle = '#18362a';
    albedoCtx.fillRect(0, 152, w, 18);
    // Lower dark slate/charcoal wainscot tiles
    albedoCtx.fillStyle = '#252930';
    albedoCtx.fillRect(0, 170, w, h - 170);

    heightCtx.fillStyle = '#cccccc';
    heightCtx.fillRect(0, 0, w, h);
    roughCtx.fillStyle = '#545454';
    roughCtx.fillRect(0, 0, w, h);

    // Grouted ceramic tile grid
    const tw = 32;
    const th = 16;
    for (let y = 0; y < h - 16; y += th) {
      albedoCtx.strokeStyle = 'rgba(16, 18, 20, 0.55)';
      albedoCtx.lineWidth = 2;
      albedoCtx.beginPath();
      albedoCtx.moveTo(0, y);
      albedoCtx.lineTo(w, y);
      albedoCtx.stroke();

      heightCtx.strokeStyle = '#303030';
      heightCtx.lineWidth = 2;
      heightCtx.beginPath();
      heightCtx.moveTo(0, y);
      heightCtx.lineTo(w, y);
      heightCtx.stroke();

      roughCtx.strokeStyle = '#d8d8d8';
      roughCtx.lineWidth = 2;
      roughCtx.beginPath();
      roughCtx.moveTo(0, y);
      roughCtx.lineTo(w, y);
      roughCtx.stroke();

      const shift = ((y / th) % 2) * (tw * 0.5);
      for (let x = shift; x < w; x += tw) {
        albedoCtx.beginPath(); albedoCtx.moveTo(x, y); albedoCtx.lineTo(x, y + th); albedoCtx.stroke();
        heightCtx.beginPath(); heightCtx.moveTo(x, y); heightCtx.lineTo(x, y + th); heightCtx.stroke();
        roughCtx.beginPath(); roughCtx.moveTo(x, y); roughCtx.lineTo(x, y + th); roughCtx.stroke();
      }
    }

    // Grease/condensation streaks & dark baseboard
    for (let i = 0; i < 95; i++) {
      const gx = rng() * w;
      const gy = rng() * h;
      albedoCtx.fillStyle = 'rgba(18, 14, 8, 0.16)';
      albedoCtx.fillRect(gx, gy, 2 + rng() * 5, 10 + rng() * 28);
    }
    albedoCtx.fillStyle = '#0d0f14';
    albedoCtx.fillRect(0, h - 16, w, 16);
  }, { repeat: true, normalStrength: 2.0 });
}

export function stainlessSteelPbrSet() {
  return makePbrSurfaceSet(256, 256, ({ albedoCtx, heightCtx, roughCtx, w, h }) => {
    const rng = randomFrom(512);
    albedoCtx.fillStyle = '#8b95a2';
    albedoCtx.fillRect(0, 0, w, h);
    roughCtx.fillStyle = '#4e4e4e';
    roughCtx.fillRect(0, 0, w, h);

    // Brushed horizontal gastro steel grain + fingerprint/wipe smudges
    for (let y = 0; y < h; y += 2) {
      const v = 128 + Math.floor((rng() - 0.5) * 26);
      albedoCtx.fillStyle = `rgba(${v},${v + 6},${v + 12},0.22)`;
      albedoCtx.fillRect(0, y, w, 1);
      heightCtx.fillStyle = `rgb(${v},${v},${v})`;
      heightCtx.fillRect(0, y, w, 1);
    }
    for (let i = 0; i < 24; i++) {
      const sx = rng() * w;
      const sy = rng() * h;
      roughCtx.fillStyle = rng() > 0.5 ? '#8a8a8a' : '#2c2c2c';
      roughCtx.beginPath();
      roughCtx.ellipse(sx, sy, 14 + rng() * 18, 6 + rng() * 10, rng(), 0, TAU);
      roughCtx.fill();
    }
  }, { repeat: true, normalStrength: 1.2 });
}

export function corrugatedShutterPbrSet() {
  return makePbrSurfaceSet(256, 256, ({ albedoCtx, heightCtx, roughCtx, w, h }) => {
    const rng = randomFrom(701);
    albedoCtx.fillStyle = '#363e4c';
    albedoCtx.fillRect(0, 0, w, h);
    roughCtx.fillStyle = '#686868';
    roughCtx.fillRect(0, 0, w, h);

    for (let y = 0; y < h - 32; y += 16) {
      const g = albedoCtx.createLinearGradient(0, y, 0, y + 16);
      g.addColorStop(0, '#5a6578');
      g.addColorStop(0.5, '#363e4c');
      g.addColorStop(1, '#161a22');
      albedoCtx.fillStyle = g;
      albedoCtx.fillRect(0, y, w, 16);

      const hg = heightCtx.createLinearGradient(0, y, 0, y + 16);
      hg.addColorStop(0, '#e0e0e0');
      hg.addColorStop(0.5, '#909090');
      hg.addColorStop(1, '#242424');
      heightCtx.fillStyle = hg;
      heightCtx.fillRect(0, y, w, 16);
    }

    // Scratches & rust grime
    for (let i = 0; i < 45; i++) {
      albedoCtx.fillStyle = 'rgba(42,26,16,0.22)';
      albedoCtx.fillRect(rng() * w, rng() * (h - 36), 4 + rng() * 18, 2 + rng() * 6);
    }

    // Bottom hazard bar
    albedoCtx.fillStyle = '#c9962c';
    albedoCtx.fillRect(0, h - 30, w, 30);
    albedoCtx.fillStyle = '#14161c';
    for (let x = -32; x < w + 32; x += 28) {
      albedoCtx.beginPath();
      albedoCtx.moveTo(x, h);
      albedoCtx.lineTo(x + 14, h);
      albedoCtx.lineTo(x + 28, h - 30);
      albedoCtx.lineTo(x + 14, h - 30);
      albedoCtx.closePath();
      albedoCtx.fill();
    }
  }, { repeat: false, normalStrength: 2.8 });
}

export function checkerFloorTexture() {
  return quarryFloorPbrSet().map;
}

export function wallPanelTexture() {
  return ceramicWallPbrSet().map;
}

export function shutterTexture() {
  return corrugatedShutterPbrSet().map;
}

export function deskWoodTexture() {
  return makeCanvasTexture(256, 256, (ctx, size) => {
    const rng = randomFrom(912);
    ctx.fillStyle = '#3d2a1e';
    ctx.fillRect(0, 0, size, size);
    for (let y = 0; y < size; y += 4) {
      ctx.fillStyle = rng() > 0.5 ? 'rgba(20,12,8,0.28)' : 'rgba(110,78,54,0.16)';
      ctx.fillRect(0, y, size, 2 + Math.floor(rng() * 3));
    }
  }, { repeat: true });
}

export function rainWindowTexture() {
  return makeCanvasTexture(256, 256, (ctx, w, h) => {
    const rng = randomFrom(314);
    ctx.fillStyle = 'rgba(18, 28, 38, 0.35)';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i++) {
      const x = rng() * w;
      const y = rng() * h;
      const len = 14 + rng() * 48;
      ctx.strokeStyle = 'rgba(185, 215, 235, 0.38)';
      ctx.lineWidth = 1 + rng() * 1.5;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - 2 + rng() * 4, y + len);
      ctx.stroke();
    }
  }, { repeat: true });
}

/**
 * Renders high-res wall poster variants (compositing our photoreal weathered parchment WebP
 * and horrifying Duck Suit portrait for CAM 2B anomalies!).
 */
export function posterTexture(variant = 'poster_default') {
  const mode = variant === true ? 'golden' : variant === false ? 'poster_default' : variant;
  const drawOverlay = (ctx, w, h, hasBgImg = false) => {
    if (mode === 'golden') {
      if (!hasBgImg) {
        ctx.fillStyle = '#070604';
        ctx.fillRect(0, 0, w, h);
      }
      ctx.strokeStyle = '#6e5218';
      ctx.lineWidth = 10;
      ctx.strokeRect(12, 12, w - 24, h - 24);
      ctx.fillStyle = 'rgba(0,0,0,0.68)';
      ctx.fillRect(24, h - 138, w - 48, 108);
      ctx.fillStyle = '#d42c3c';
      ctx.font = 'bold 42px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('KEIN LICHT', w * 0.5, h - 84);
      ctx.fillStyle = '#c8b278';
      ctx.font = 'bold 24px monospace';
      ctx.fillText('LAGER-AKTE 1987', w * 0.5, h - 46);
      return;
    }

    if (mode === 'poster_retro_doner') {
      ctx.fillStyle = '#18100e';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#b88a38';
      ctx.lineWidth = 10;
      ctx.strokeRect(16, 16, w - 32, h - 32);
      ctx.fillStyle = '#8e1c28';
      ctx.fillRect(28, 28, w - 56, 78);
      ctx.fillStyle = '#f2e8d4';
      ctx.font = 'bold 34px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('TORGES DREHSPIESS', w * 0.5, 78);
      ctx.fillStyle = '#6e3218';
      ctx.beginPath();
      ctx.moveTo(164, 152); ctx.lineTo(316, 152); ctx.lineTo(278, 396); ctx.lineTo(202, 396);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#d8caa8';
      ctx.font = 'bold 24px monospace';
      ctx.fillText('SEIT 1996 · NACHTVERKAUF', w * 0.5, 470);
      ctx.fillStyle = '#c89838';
      ctx.fillText('MIT ALLES & SCHARF · 00–06', w * 0.5, 514);
      ctx.fillStyle = '#9a8c76';
      ctx.font = 'bold 18px monospace';
      ctx.fillText('„NICHT AN TOM AUSGEBEN“', w * 0.5, 560);
      return;
    }

    if (mode === 'poster_missing') {
      if (!hasBgImg) {
        ctx.fillStyle = '#cfc6b0';
        ctx.fillRect(0, 0, w, h);
      }
      ctx.fillStyle = 'rgba(18, 16, 14, 0.92)';
      ctx.fillRect(36, 48, w - 72, 66);
      ctx.fillStyle = '#e8e0d0';
      ctx.font = 'bold 30px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('INTERNE MITTEILUNG', w * 0.5, 92);
      ctx.fillStyle = '#181412';
      ctx.fillRect(92, 136, w - 184, 210);
      ctx.fillStyle = '#78621c';
      ctx.beginPath(); ctx.arc(w * 0.5, 240, 62, 0, TAU); ctx.fill();
      ctx.fillStyle = '#050508';
      ctx.fillRect(w * 0.5 - 30, 222, 18, 18); ctx.fillRect(w * 0.5 + 12, 222, 18, 18);
      ctx.fillStyle = '#1a1614';
      ctx.font = 'bold 24px monospace';
      ctx.fillText('KOSTÜM AUSGEMUSTERT', w * 0.5, 404);
      ctx.font = 'bold 19px monospace';
      ctx.fillText('Reißverschluss klemmt von innen.', w * 0.5, 446);
      ctx.fillText('Lagerraum nach 02:00 meiden.', w * 0.5, 478);
      ctx.fillStyle = '#9e1420';
      ctx.font = 'bold 28px monospace';
      ctx.fillText('NICHT ANLEUCHTEN!', w * 0.5, 548);
      return;
    }

    // Default: Authentischer vergilbter Nachtschicht-Aushang (with subtle dark Imbiss humor!)
    if (!hasBgImg) {
      ctx.fillStyle = '#d4c8ae';
      ctx.fillRect(0, 0, w, h);
    }
    ctx.strokeStyle = 'rgba(28, 22, 18, 0.78)';
    ctx.lineWidth = 6;
    ctx.strokeRect(36, 44, w - 72, h - 88);
    ctx.fillStyle = 'rgba(18, 44, 34, 0.90)';
    ctx.fillRect(48, 56, w - 96, 62);
    ctx.fillStyle = '#ece4d2';
    ctx.font = 'bold 28px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('SCHLIESSDIENST 00–06', w * 0.5, 97);

    ctx.font = 'bold 19px monospace';
    ctx.textAlign = 'left';
    const lines = [
      '1. PFLICHT-BONS ABARBEITEN',
      '2. LÜFTER AUS [L] = ATEM HÖREN',
      '3. DURCHREICHE BLENDEN [F]',
      '4. BEI EINBRUCH: UNTER THEKE',
      '5. KEINE SPEZI AN TOM GEBEN!',
      '6. SICHERUNG HINTEN LINKS [S]',
      '7. KOSTÜM NIE ANLEUCHTEN!!',
    ];
    lines.forEach((l, i) => {
      ctx.fillStyle = i === 6 ? '#8e121e' : i === 4 ? '#5a2212' : '#1b1612';
      ctx.fillText(l, 60, 174 + i * 54);
    });
    ctx.fillStyle = 'rgba(26, 20, 16, 0.72)';
    ctx.font = 'italic 16px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('— Chef Torge (Haftung ausgeschlossen)', w * 0.5, h - 72);
  };

  const tex = makeCanvasTexture(480, 640, (ctx, w, h) => {
    drawOverlay(ctx, w, h, false);
  });

  if (typeof Image !== 'undefined' && tex.image?.getContext) {
    if (mode === 'golden') {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => {
        const ctx = tex.image.getContext('2d');
        if (!ctx) return;
        ctx.drawImage(img, 0, 0, tex.image.width, tex.image.height * 0.8);
        drawOverlay(ctx, tex.image.width, tex.image.height, true);
        tex.needsUpdate = true;
      };
      img.src = './assets/portraits/duck.webp';
    } else if (mode === 'poster_default' || mode === 'poster_missing') {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => {
        const ctx = tex.image.getContext('2d');
        if (!ctx) return;
        ctx.drawImage(img, 0, 0, tex.image.width, tex.image.height);
        drawOverlay(ctx, tex.image.width, tex.image.height, true);
        tex.needsUpdate = true;
      };
      img.src = './assets/poster_paper.webp';
    }
  }
  return tex;
}

export function rulesPosterTexture(corrupted = false) {
  return posterTexture(corrupted ? 'poster_missing' : 'poster_default');
}

export function speziWrapTexture() {
  return makeCanvasTexture(128, 128, (ctx, w, h) => {
    ctx.fillStyle = '#22100c';
    ctx.fillRect(0, 0, w, h);
    const stripes = [
      ['#d8b428', 28, 18],
      ['#d86c18', 46, 18],
      ['#b82450', 64, 18],
      ['#682088', 82, 18],
    ];
    for (const [col, y0, sh] of stripes) {
      ctx.fillStyle = col;
      ctx.fillRect(0, y0, w, sh);
    }
    ctx.fillStyle = '#12090c';
    ctx.fillRect(16, 44, w - 32, 30);
    ctx.fillStyle = '#f2ece0';
    ctx.font = 'bold 16px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('SPEZI', w * 0.5, 65);
  });
}

export function menuBoardTexture() {
  return makeCanvasTexture(512, 256, (ctx, w, h) => {
    ctx.fillStyle = '#0e1015';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#5c687a';
    ctx.lineWidth = 6;
    ctx.strokeRect(6, 6, w - 12, h - 12);

    ctx.fillStyle = '#d49a38';
    ctx.font = 'bold 26px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('TORGES NACHT-IMBISS · 00–06 UHR', w * 0.5, 44);

    ctx.font = 'bold 19px monospace';
    const items = [
      ['01 DÖNER KOMPLETT (MIT ALLES)', '7,50 €'],
      ['02 DÜRÜM NACHTSCHICHT', '8,50 €'],
      ['03 POMMES SCHRANKE GROSS', '4,00 €'],
      ['04 SPEZI 0,5L (NICHT AN TOM!)', '2,50 €'],
      ['05 KNOBLAUCHSOẞE SEIT 1998', 'GRATIS'],
    ];
    items.forEach(([name, price], i) => {
      const y = 88 + i * 33;
      ctx.fillStyle = '#dfd8c8';
      ctx.textAlign = 'left';
      ctx.fillText(name, 26, y);
      ctx.fillStyle = i === 4 ? '#d85848' : '#7ec8a0';
      ctx.textAlign = 'right';
      ctx.fillText(price, w - 26, y);
    });
  });
}

export function neonSignTexture(line1, line2, color1 = '#d83848', color2 = '#52c896') {
  return makeCanvasTexture(512, 160, (ctx, w, h) => {
    ctx.fillStyle = '#06070a';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(180,190,205,0.32)';
    ctx.lineWidth = 4;
    ctx.strokeRect(8, 8, w - 16, h - 16);
    ctx.textAlign = 'center';
    ctx.shadowColor = color1;
    ctx.shadowBlur = 18;
    ctx.fillStyle = color1;
    ctx.font = 'bold 42px monospace';
    ctx.fillText(line1, w * 0.5, 72);
    ctx.shadowColor = color2;
    ctx.shadowBlur = 12;
    ctx.fillStyle = color2;
    ctx.font = 'bold 24px monospace';
    ctx.fillText(line2, w * 0.5, 122);
    ctx.shadowBlur = 0;
  });
}

export function coveSignTexture(angry = false) {
  return makeCanvasTexture(384, 192, (ctx, w, h) => {
    ctx.fillStyle = angry ? '#20070b' : '#161412';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = angry ? '#c42434' : '#7e6e52';
    ctx.lineWidth = 7;
    ctx.strokeRect(8, 8, w - 16, h - 16);
    ctx.textAlign = 'center';
    ctx.fillStyle = angry ? '#ff4a58' : '#d8ccb4';
    ctx.font = 'bold 34px monospace';
    ctx.fillText(angry ? 'VORHANG OFFEN!' : 'PERSONAL-BEREICH', w * 0.5, 82);
    ctx.font = 'bold 22px monospace';
    ctx.fillText(angry ? 'HAUKE KOMMT! [Q]' : 'HAUKE SCHLÄFT (NICHT)', w * 0.5, 134);
  });
}

export function steamGaugeDialTexture() {
  return makeCanvasTexture(128, 128, (ctx) => {
    ctx.fillStyle = '#e2dac8';
    ctx.beginPath(); ctx.arc(64, 64, 58, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#24201c';
    ctx.lineWidth = 5;
    ctx.stroke();
    const zones = [
      [Math.PI * 0.75, Math.PI * 1.35, '#2b8a58'],
      [Math.PI * 1.35, Math.PI * 1.85, '#c88424'],
      [Math.PI * 1.85, Math.PI * 2.25, '#b82434'],
    ];
    for (const [a0, a1, col] of zones) {
      ctx.strokeStyle = col;
      ctx.lineWidth = 9;
      ctx.beginPath(); ctx.arc(64, 64, 42, a0, a1); ctx.stroke();
    }
    ctx.fillStyle = '#181a20';
    ctx.font = 'bold 12px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('ABLUFT', 64, 48);
    ctx.fillText('°C', 64, 94);
  });
}

export function receiptPaperTexture() {
  return makeCanvasTexture(128, 192, (ctx, w, h) => {
    ctx.fillStyle = '#ece4d2';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#1c2028';
    ctx.fillRect(0, 0, w, 28);
    ctx.fillStyle = '#f2ece0';
    ctx.font = 'bold 12px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('BESTELL-BON', w * 0.5, 19);
    ctx.fillStyle = '#262a34';
    ctx.font = 'bold 10px monospace';
    ctx.fillText('1. SPIESS SCHNEIDEN', w * 0.5, 56);
    ctx.fillText('2. POMMES FRITTIEREN', w * 0.5, 84);
    ctx.fillText('3. SPEZI & TÜTE', w * 0.5, 112);
    ctx.fillStyle = '#8e222c';
    ctx.font = 'bold 11px monospace';
    ctx.fillText('PFLICHT-QUOTE', w * 0.5, 162);
  });
}

export class LiveDeskDisplays {
  constructor() {
    if (!hasDomCanvas()) {
      this.sysTexture = new GL.Texture();
      this.waveTexture = new GL.Texture();
      return;
    }
    this.sysCanvas = document.createElement('canvas');
    this.sysCanvas.width = 320;
    this.sysCanvas.height = 224;
    this.sysCtx = this.sysCanvas.getContext('2d');
    this.sysTexture = new GL.CanvasTexture(this.sysCanvas);
    this.sysTexture.colorSpace = GL.SRGBColorSpace;

    this.waveCanvas = document.createElement('canvas');
    this.waveCanvas.width = 288;
    this.waveCanvas.height = 192;
    this.waveCtx = this.waveCanvas.getContext('2d');
    this.waveTexture = new GL.CanvasTexture(this.waveCanvas);
    this.waveTexture.colorSpace = GL.SRGBColorSpace;

    this.lastPaintAt = -1;
  }

  update(run) {
    if (!run || !this.sysCtx) return;
    if (Math.abs(run.time - this.lastPaintAt) < 0.085) return;
    this.lastPaintAt = run.time;

    const heat = Math.round(run.thermal?.heat ?? 16);
    const tempC = Math.round(30 + heat * 0.7);
    const pwr = Math.ceil(run.power ?? 100);
    const done = run.orders?.completed ?? 0;
    const quota = run.orders?.quota ?? 3;
    const activeBon = run.orders?.active;
    const sLvl = run.seismicLevel ?? 0;
    const noiseLvl = run.roomNoise ?? 0;
    const listening = Boolean(run.listening);

    const ctx = this.sysCtx;
    ctx.fillStyle = run.breakerTripped ? '#1c0609' : listening ? '#041216' : '#050e11';
    ctx.fillRect(0, 0, 320, 224);

    ctx.fillStyle = run.overtime ? '#ff4252' : '#7ac8b8';
    ctx.font = 'bold 22px monospace';
    ctx.fillText(run.overtime ? '!! ÜBERSTUNDEN !!' : `QUOTE: ${done}/${quota} BONS`, 16, 30);

    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.fillRect(16, 42, 288, 16);
    ctx.fillStyle = pwr <= 20 ? '#d83242' : '#48c896';
    ctx.fillRect(16, 42, Math.round(2.88 * pwr), 16);

    ctx.fillStyle = heat >= 70 ? '#e85a42' : '#c8b478';
    ctx.fillText(`ABLUFT: ${tempC}°C · ${pwr}%`, 16, 88);
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.fillRect(16, 100, 288, 14);
    ctx.fillStyle = heat >= 72 ? '#d83242' : '#48c896';
    ctx.fillRect(16, 100, Math.round(2.88 * heat), 14);

    if (run.breakerTripped) {
      ctx.fillStyle = '#8e1c28';
      ctx.fillRect(16, 138, 288, 66);
      ctx.fillStyle = '#fff0f0';
      ctx.font = 'bold 20px monospace';
      ctx.fillText('SICHERUNG RAUS [S]', 28, 178);
    } else if (listening) {
      ctx.fillStyle = 'rgba(82, 220, 200, 0.18)';
      ctx.fillRect(16, 138, 288, 66);
      ctx.fillStyle = '#8af4e4';
      ctx.font = 'bold 20px monospace';
      ctx.fillText('LAUSCHEN · LÜFTER AUS', 24, 178);
    } else if (activeBon) {
      const stepLabel = activeBon.step === 'doner'
        ? '1/3 SPIESS [S]'
        : activeBon.step === 'fryer'
          ? (activeBon.fryerState === 'ready' ? '2/3 HEBEN! [S]' : '2/3 FRITTE...')
          : '3/3 TÜTE [S]';
      ctx.fillStyle = 'rgba(200, 152, 52, 0.24)';
      ctx.fillRect(16, 138, 288, 66);
      ctx.fillStyle = '#f2dca0';
      ctx.font = 'bold 21px monospace';
      ctx.fillText(`BON: ${stepLabel}`, 24, 178);
    } else {
      ctx.fillStyle = '#6c8882';
      ctx.font = 'bold 19px monospace';
      ctx.fillText(`LAMPE: ${Math.round(run.flashlightBattery ?? 100)}% [F]`, 24, 178);
    }
    this.sysTexture.needsUpdate = true;

    const wctx = this.waveCtx;
    wctx.fillStyle = sLvl > 0.4 ? '#1a070d' : listening ? '#041214' : '#060a0e';
    wctx.fillRect(0, 0, 288, 192);
    wctx.strokeStyle = sLvl > 0.45 ? '#e03848' : listening ? '#68f0dc' : noiseLvl > 0.4 ? '#dca438' : '#48c896';
    wctx.lineWidth = 3.2;
    wctx.beginPath();
    const amp = listening ? (8 + sLvl * 46) : (8 + sLvl * 54 + noiseLvl * 34);
    for (let x = 0; x <= 288; x += 6) {
      const y = 104 + Math.sin(x * 0.11 + run.time * 16) * Math.cos(x * 0.035 - run.time * 6) * amp;
      if (x === 0) wctx.moveTo(x, y);
      else wctx.lineTo(x, y);
    }
    wctx.stroke();

    wctx.fillStyle = sLvl > 0.45 ? '#ff7a8c' : listening ? '#88f8e8' : noiseLvl > 0.4 ? '#f2c868' : '#88b4a8';
    wctx.font = 'bold 20px monospace';
    wctx.fillText(sLvl > 0.45 ? '!! BEBEN WEST !!' : listening ? 'AUDIO-SENSOR AKTIV' : 'PEGEL / SEISMO', 16, 30);
    this.waveTexture.needsUpdate = true;
  }
}

export { getCharacterPortraitUrl } from './portraits.js';

