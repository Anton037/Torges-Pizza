import * as GL from './webgl/index.js';
import { getFaceOverrideImage } from './overrides.js';
import { randomFrom, TAU } from './primitives.js';

function makeHighResTexture(w, h, drawFn, { nearest = false } = {}) {
  if (typeof document === 'undefined' || typeof document.createElement !== 'function') {
    return new GL.Texture();
  }
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  drawFn(ctx, w, h);

  const tex = new GL.CanvasTexture(canvas);
  tex.colorSpace = GL.SRGBColorSpace;
  tex.magFilter = nearest ? GL.NearestFilter : GL.LinearFilter;
  tex.minFilter = nearest ? GL.NearestFilter : GL.LinearMipmapLinearFilter;
  tex.generateMipmaps = !nearest;
  tex.anisotropy = 4;
  return tex;
}

export const makePsxTexture = makeHighResTexture;

/**
 * Loads our bespoke 384x384 WebP VHS-horror face texture into a CanvasTexture
 * (with procedural dark skin/plush underlayer ready synchronously and user overrides honored on top).
 */
export function characterFaceTexture(charId) {
  const tones = {
    torge: { base: '#8c6d58', shadow: '#2e2018', bag: 'rgba(20,10,14,0.72)' },
    anton: { base: '#708488', shadow: '#1c262a', bag: 'rgba(12,16,24,0.82)', uplight: true },
    tom: { base: '#8c6b54', shadow: '#302116', bag: 'rgba(28,14,16,0.72)' },
    hauke: { base: '#7d5e48', shadow: '#261a12', bag: 'rgba(18,12,12,0.78)' },
    duck: { base: '#8a6c1c', shadow: '#382a08', bag: 'rgba(8,6,4,0.88)', mascot: true },
  }[charId] || { base: '#846652', shadow: '#2c1e16', bag: 'rgba(20,12,14,0.72)' };

  const tex = makeHighResTexture(384, 384, (ctx, w, h) => {
    const rng = randomFrom(charId.charCodeAt(0) * 97 + 31);
    const g = ctx.createRadialGradient(w * 0.5, h * 0.5, 22, w * 0.5, h * 0.5, w * 0.62);
    g.addColorStop(0, tones.base);
    g.addColorStop(1, tones.shadow);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    for (let i = 0; i < 650; i++) {
      ctx.fillStyle = rng() > 0.5 ? 'rgba(18,12,8,0.18)' : 'rgba(235,212,190,0.06)';
      ctx.fillRect(rng() * w, rng() * h, 2 + rng() * 3, 2 + rng() * 3);
    }

    ctx.fillStyle = tones.bag;
    ctx.beginPath();
    ctx.ellipse(w * 0.35, h * 0.42, 34, 22, -0.06, 0, TAU);
    ctx.ellipse(w * 0.65, h * 0.42, 34, 22, 0.06, 0, TAU);
    ctx.fill();

    const overrideImg = getFaceOverrideImage(charId);
    if (overrideImg) {
      ctx.drawImage(overrideImg, 24, 24, w - 48, h - 48);
    }
  });

  // Asynchronously composite our bespoke high-resolution horror face WebP asset when running in browser
  if (typeof Image !== 'undefined' && tex.image?.getContext) {
    const overrideImg = getFaceOverrideImage(charId);
    if (!overrideImg) {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => {
        const ctx = tex.image.getContext('2d');
        if (!ctx) return;
        const w = tex.image.width;
        const h = tex.image.height;
        ctx.drawImage(img, 0, 0, w, h);
        tex.needsUpdate = true;
      };
      img.src = `./assets/faces/${charId}.webp`;
    }
  }

  return tex;
}

export function torgeJacketTexture() {
  return makeHighResTexture(384, 384, (ctx, w, h) => {
    const rng = randomFrom(101);
    // Dark grime-stained burgundy/olive night-shift chef work jacket + dark apron straps
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#3e1016');
    g.addColorStop(0.55, '#2b0b10');
    g.addColorStop(1, '#18080a');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    // Subtle fabric weave & heavy cloth folds
    for (let i = 0; i < 85; i++) {
      ctx.strokeStyle = i % 2 === 0 ? 'rgba(8,2,4,0.42)' : 'rgba(130,42,48,0.14)';
      ctx.lineWidth = 2 + rng() * 5;
      ctx.beginPath();
      const y = rng() * h;
      ctx.moveTo(rng() * w, y);
      ctx.lineTo(rng() * w, y + (rng() - 0.5) * 48);
      ctx.stroke();
    }

    // Sweat-stained dark undershirt V-neck
    ctx.fillStyle = '#8b8378';
    ctx.beginPath();
    ctx.moveTo(w * 0.39, 0);
    ctx.lineTo(w * 0.61, 0);
    ctx.lineTo(w * 0.5, 68);
    ctx.closePath();
    ctx.fill();

    // Heavy stained dark butcher apron & vertical straps
    ctx.fillStyle = '#14171a';
    ctx.fillRect(w * 0.28, 72, w * 0.44, h - 72);
    ctx.fillRect(w * 0.30, 0, 14, 82);
    ctx.fillRect(w * 0.70 - 14, 0, 14, 82);

    // Double-breasted tarnished brass snaps visible on sides
    ctx.fillStyle = '#7e602c';
    for (const by of [96, 152, 208, 264]) {
      ctx.beginPath();
      ctx.arc(w * 0.23, by, 5, 0, TAU);
      ctx.arc(w * 0.77, by, 5, 0, TAU);
      ctx.fill();
    }

    // Deep fryer oil & dried sauce splatters across apron
    for (let i = 0; i < 48; i++) {
      ctx.fillStyle = rng() > 0.3 ? 'rgba(8,6,4,0.52)' : 'rgba(72,22,12,0.34)';
      ctx.beginPath();
      ctx.arc(48 + rng() * (w - 96), 80 + rng() * (h - 90), 4 + rng() * 18, 0, TAU);
      ctx.fill();
    }
  });
}

export function antonOutfitTexture() {
  return makeHighResTexture(384, 384, (ctx, w, h) => {
    const rng = randomFrom(202);
    // Dark damp charcoal waffle-knit long-sleeve & faded print
    ctx.fillStyle = '#14171c';
    ctx.fillRect(0, 0, w, h);

    // Waffle-knit subtle grid
    ctx.fillStyle = 'rgba(34,42,50,0.30)';
    for (let y = 0; y < h; y += 6) ctx.fillRect(0, y, w, 2);
    for (let x = 0; x < w; x += 6) ctx.fillRect(x, 0, 2, h);

    // Subtle cold cyan bounce light from smartphone onto chest center
    const glow = ctx.createRadialGradient(w * 0.5, h * 0.42, 8, w * 0.5, h * 0.42, 130);
    glow.addColorStop(0, 'rgba(86, 224, 210, 0.22)');
    glow.addColorStop(1, 'rgba(20, 23, 28, 0.0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);

    // Cracked faded lime graphic print
    ctx.strokeStyle = 'rgba(136,168,52,0.44)';
    ctx.lineWidth = 3;
    ctx.strokeRect(104, 118, w - 208, 96);
    ctx.fillStyle = 'rgba(150,182,62,0.52)';
    ctx.font = 'bold 30px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('NO SIGNAL', w * 0.5, 166);
    ctx.font = 'bold 15px monospace';
    ctx.fillText('03:14 // WEST', w * 0.5, 198);

    for (let i = 0; i < 24; i++) {
      ctx.strokeStyle = '#14171c';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(96 + rng() * 192, 110 + rng() * 110);
      ctx.lineTo(96 + rng() * 192, 110 + rng() * 110);
      ctx.stroke();
    }
  });
}

export function antonPhoneGlowTexture() {
  return makeHighResTexture(160, 256, (ctx, w, h) => {
    ctx.fillStyle = '#041217';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#52f0dc';
    ctx.fillRect(10, 14, w - 20, 32);
    ctx.fillStyle = '#041216';
    ctx.font = 'bold 15px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('ANRUF 03:14', w * 0.5, 35);

    ctx.fillStyle = '#0c2a32';
    ctx.fillRect(16, 60, w - 32, 136);
    ctx.fillStyle = '#8ef8ea';
    ctx.font = 'bold 14px monospace';
    ctx.fillText('BIST DU', w * 0.5, 116);
    ctx.fillText('NOCH WACH?', w * 0.5, 138);

    // Cracked screen glass fracture lines
    ctx.strokeStyle = 'rgba(215, 255, 250, 0.55)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(14, 52); ctx.lineTo(86, 130); ctx.lineTo(144, 198);
    ctx.moveTo(86, 130); ctx.lineTo(30, 210);
    ctx.moveTo(86, 130); ctx.lineTo(142, 82);
    ctx.stroke();

    ctx.fillStyle = '#2ad882';
    ctx.beginPath(); ctx.arc(46, 224, 16, 0, TAU); ctx.fill();
    ctx.fillStyle = '#d83848';
    ctx.beginPath(); ctx.arc(w - 46, 224, 16, 0, TAU); ctx.fill();
  });
}

export function tomSurfTeeTexture() {
  return makeHighResTexture(384, 384, (ctx, w, h) => {
    const rng = randomFrom(303);
    // Grimy open zip hoodie over stained faded grey/dusty-rose tee
    ctx.fillStyle = '#2d2926';
    ctx.fillRect(0, 0, w, h);

    // Inner faded tee visible down center zipper gap
    ctx.fillStyle = '#5e464a';
    ctx.fillRect(w * 0.34, 0, w * 0.32, h);

    // Zipper teeth
    ctx.strokeStyle = '#6c727a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(w * 0.34, 0); ctx.lineTo(w * 0.34, h);
    ctx.moveTo(w * 0.66, 0); ctx.lineTo(w * 0.66, h);
    ctx.stroke();

    // Worn backpack straps across shoulders
    ctx.fillStyle = '#181412';
    ctx.fillRect(w * 0.22, 0, 22, h);
    ctx.fillRect(w * 0.78 - 22, 0, 22, h);

    // Dirt & damp alleyway rain stains
    for (let i = 0; i < 65; i++) {
      ctx.fillStyle = 'rgba(14,10,8,0.34)';
      ctx.beginPath();
      ctx.arc(rng() * w, rng() * h, 4 + rng() * 18, 0, TAU);
      ctx.fill();
    }
  });
}

export function haukeRingerTeeTexture() {
  return makeHighResTexture(384, 384, (ctx, w, h) => {
    const rng = randomFrom(404);
    // Sweat-darkened heavy industrial grey-white work shirt with dark green collar
    ctx.fillStyle = '#7c7a74';
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = '#143224';
    ctx.fillRect(0, 0, w, 32);

    // Heavy crease shadows & sweat patches
    for (let i = 0; i < 60; i++) {
      ctx.strokeStyle = 'rgba(20,18,16,0.28)';
      ctx.lineWidth = 3 + rng() * 6;
      ctx.beginPath();
      const y = 32 + rng() * (h - 32);
      ctx.moveTo(rng() * w, y);
      ctx.lineTo(rng() * w, y + (rng() - 0.5) * 32);
      ctx.stroke();
    }
    for (let i = 0; i < 32; i++) {
      ctx.fillStyle = 'rgba(22,18,14,0.24)';
      ctx.beginPath();
      ctx.arc(rng() * w, 40 + rng() * (h - 48), 8 + rng() * 26, 0, TAU);
      ctx.fill();
    }
  });
}

export function duckSuitClothTexture() {
  return makeHighResTexture(384, 384, (ctx, w, h) => {
    const rng = randomFrom(505);
    // Horrifying matted, mold-blotched, oil-soaked yellow vintage mascot plush
    ctx.fillStyle = '#7c6218';
    ctx.fillRect(0, 0, w, h);

    for (let i = 0; i < 1200; i++) {
      ctx.fillStyle = rng() > 0.55 ? 'rgba(26,18,4,0.28)' : 'rgba(176,144,44,0.18)';
      ctx.fillRect(rng() * w, rng() * h, 2 + rng() * 6, 2 + rng() * 5);
    }

    // Center stitched seam & split dark inner fabric
    ctx.strokeStyle = '#140f04';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(w * 0.5, 0);
    ctx.lineTo(w * 0.5, h);
    ctx.stroke();
    ctx.lineWidth = 2.5;
    for (let y = 12; y < h; y += 16) {
      ctx.beginPath();
      ctx.moveTo(w * 0.5 - 12, y);
      ctx.lineTo(w * 0.5 + 12, y + 4);
      ctx.stroke();
    }

    // Dark oil & damp mildew patches
    for (let i = 0; i < 38; i++) {
      ctx.fillStyle = 'rgba(14,12,6,0.44)';
      ctx.beginPath();
      ctx.arc(rng() * w, rng() * h, 8 + rng() * 28, 0, TAU);
      ctx.fill();
    }
  });
}
