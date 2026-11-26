import { getFaceOverrideImage } from './overrides.js';

const _portraitCache = new Map();

export function invalidatePortraitCache() {
  _portraitCache.clear();
}

/**
 * Returns our bespoke high-resolution VHS-Horror Mugshot Portraits (`public/assets/portraits/*.webp`)
 * for Personalakte, Custom Night & Anton's Video-Call Hijack.
 * Automatically honors user drop-in `public/overrides.json` face images when configured!
 */
export function getCharacterPortraitUrl(charId) {
  const safeId = ['torge', 'anton', 'tom', 'hauke', 'duck'].includes(charId) ? charId : 'torge';
  if (typeof document === 'undefined' || typeof document.createElement !== 'function') {
    return `./assets/portraits/${safeId}.webp`;
  }

  const overrideImg = getFaceOverrideImage(safeId);
  if (!overrideImg) {
    return `./assets/portraits/${safeId}.webp`;
  }

  const cacheKey = `${safeId}|ovr`;
  if (_portraitCache.has(cacheKey)) return _portraitCache.get(cacheKey);

  const c = document.createElement('canvas');
  c.width = 240;
  c.height = 240;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#07080b';
  ctx.fillRect(0, 0, 240, 240);
  ctx.drawImage(overrideImg, 0, 0, 240, 240);

  // Subtle VHS scanlines
  ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
  for (let y = 0; y < 240; y += 3) ctx.fillRect(0, y, 240, 1);

  const url = c.toDataURL('image/png');
  _portraitCache.set(cacheKey, url);
  return url;
}
