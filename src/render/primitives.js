import * as GL from './webgl/index.js';
import { mergeGeometries } from './webgl/geometry.js';

export const TAU = Math.PI * 2;
export const color = (hex) => new GL.Color(hex);

export const PALETTE = {
  ink: 0x05060a,
  slate: 0x1a1f2b,
  ivory: 0xe6dfd1,
  brass: 0xb88c42,
  copper: 0x9e5834,
  jade: 0x38d698,
  glacier: 0x6ac4e8,
  lavender: 0x8a52b8,
  vermilion: 0xc82e3f,
  pink: 0xc98a98,
  khaki: 0xb8a47c,
  neonLime: 0xa8c838,
  endoDark: 0x12151d,
  endoSteel: 0x485266,
};

export const material = (hex, roughness = 0.68, metalness = 0.08, flat = false) => (
  new GL.MeshStandardMaterial({
    color: hex,
    roughness,
    metalness,
    flatShading: flat,
  })
);

export const vinylMaterial = (hex, roughness = 0.68, metalness = 0.04) => (
  new GL.MeshStandardMaterial({
    color: hex,
    roughness,
    metalness,
    flatShading: false,
  })
);

export const brassMaterial = (hex = PALETTE.brass) => (
  new GL.MeshStandardMaterial({ color: hex, roughness: 0.42, metalness: 0.78 })
);

export const endoMaterial = (hex = PALETTE.endoDark) => (
  new GL.MeshStandardMaterial({ color: hex, roughness: 0.38, metalness: 0.74 })
);

export const emissive = (hex) => new GL.MeshBasicMaterial({ color: hex });

export const solid = new GL.BoxGeometry(1, 1, 1);
export const round = new GL.CylinderGeometry(1, 1, 1, 16);
export const tapered = new GL.CylinderGeometry(0.76, 1, 1, 14);
export const orb = new GL.IcosahedronGeometry(1, 1);
export const dome = new GL.SphereGeometry(1, 14, 9, 0, TAU, 0, Math.PI * 0.55);
export const capsule = new GL.CylinderGeometry(0.46, 0.42, 1, 10);
export const octa = new GL.OctahedronGeometry(1, 0);
export const hoop = new GL.TorusGeometry(1, 0.055, 8, 22);
export const wedge = new GL.ConeGeometry(0.5, 1, 3);

// Smooth organic sphere & volumetric cone geometries
orb.computeSmoothNormals();
dome.computeSmoothNormals();

const _geoCache = new Map();

export function randomFrom(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

export function roundedBox(w = 1, h = 1, d = 1, radius = 0.08, segments = 2) {
  const key = `rb|${w.toFixed(3)}|${h.toFixed(3)}|${d.toFixed(3)}|${radius.toFixed(3)}|${segments}`;
  if (_geoCache.has(key)) return _geoCache.get(key);

  const r = Math.min(radius, w * 0.38, h * 0.38, d * 0.38);
  const geo = new GL.RoundedBoxGeometry(w, h, d, r, Math.max(3, segments * 2));
  _geoCache.set(key, geo);
  return geo;
}

/**
 * Translucent additive volumetric light shaft / dust cone (open-ended smooth cylinder).
 */
export function volumetricConeGeometry(topR = 0.08, botR = 1.2, height = 3.0, sides = 18) {
  const key = `vcone|${topR.toFixed(3)}|${botR.toFixed(3)}|${height.toFixed(3)}|${sides}`;
  if (_geoCache.has(key)) return _geoCache.get(key);
  const geo = new GL.CylinderGeometry(topR, botR, height, sides, true);
  _geoCache.set(key, geo);
  return geo;
}

export function createVolumetricBeam(topR, botR, height, hexColor = 0xcce2f0, opacity = 0.075) {
  const geo = volumetricConeGeometry(topR, botR, height, 18);
  const mat = new GL.MeshBasicMaterial({
    color: hexColor,
    transparent: true,
    opacity,
    depthWrite: false,
    blending: GL.AdditiveBlending,
  });
  const mesh = new GL.Mesh(geo, mat);
  mesh.castShadow = false;
  mesh.receiveShadow = false;
  return mesh;
}

/**
 * High-Detail Smooth-Normal Human Head Cranium with planar frontal face UV mapping
 * aligned directly to our 384x384 VHS horror face textures.
 */
export function sculptedHeadGeometry({
  width = 0.22,
  height = 0.26,
  depth = 0.24,
  cheekWidth = 1.05,
  browRidge = 0.018,
  noseLen = 0.026,
  socketDepth = 0.016,
} = {}) {
  const key = `head3|${width}|${height}|${depth}|${cheekWidth}|${browRidge}|${noseLen}|${socketDepth}`;
  if (_geoCache.has(key)) return _geoCache.get(key);

  const radial = 18;
  const rings = [
    [-0.50, 0.50, 0.56, -0.012],
    [-0.36, 0.72, 0.78, 0.004],
    [-0.20, 0.88, 0.90, 0.010],
    [-0.04, cheekWidth * 0.98, 0.97, 0.012],
    [0.10, 0.96, 0.95, 0.002],
    [0.24, 0.99, 1.01, browRidge * 0.7],
    [0.38, 0.92, 0.94, 0.002],
    [0.48, 0.74, 0.76, -0.008],
    [0.54, 0.42, 0.46, -0.014],
  ];

  const positions = [];
  const uvs = [];
  const indices = [];

  for (let r = 0; r < rings.length; r++) {
    const [yn, sx, sz, zOff] = rings[r];
    const y = yn * height;
    for (let s = 0; s <= radial; s++) {
      const uTheta = s / radial;
      const theta = uTheta * TAU - Math.PI * 0.5;
      const cosT = Math.cos(theta);
      const sinT = Math.sin(theta);

      let x = cosT * (width * 0.5) * sx;
      let z = sinT * (depth * 0.5) * sz + zOff;

      if (sinT > 0.25) {
        // Subtle anatomical nose bridge & tip
        if (Math.abs(cosT) < 0.24 && (r === 3 || r === 4)) {
          const nf = (1 - Math.abs(cosT) / 0.24) * (r === 3 ? 1.0 : 0.6);
          z += noseLen * nf;
        }
        // Subtle eye socket depression
        if (r === 4 && Math.abs(cosT) > 0.20 && Math.abs(cosT) < 0.74) {
          z -= socketDepth;
        }
        // Cheekbone definition
        if (r === 3 && Math.abs(cosT) > 0.48 && Math.abs(cosT) < 0.88) {
          x *= 1.04;
          z += 0.006;
        }
        // Brow shelf
        if (r === 5 && sinT > 0.5) {
          z += browRidge * 0.55;
        }
      }

      positions.push(x, y, z);
      // Clean frontal planar UV projection so face textures line up symmetrically
      const u = sinT > 0.05
        ? (0.5 + (x / (width * 1.04)))
        : (x < 0 ? 0.03 : 0.97);
      const v = (yn + 0.52) / 1.06;
      uvs.push(Math.max(0.02, Math.min(0.98, u)), Math.max(0.02, Math.min(0.98, v)));
    }
  }

  const stride = radial + 1;
  for (let r = 0; r < rings.length - 1; r++) {
    for (let s = 0; s < radial; s++) {
      const a = r * stride + s;
      const b = a + 1;
      const c = a + stride;
      const d = c + 1;
      indices.push(a, b, d, a, d, c);
    }
  }

  const topCenterIdx = positions.length / 3;
  positions.push(0, height * 0.56, -0.015);
  uvs.push(0.5, 0.98);
  const lastRingStart = (rings.length - 1) * stride;
  for (let s = 0; s < radial; s++) {
    indices.push(lastRingStart + s, lastRingStart + s + 1, topCenterIdx);
  }

  const geo = new GL.BufferGeometry();
  geo.setAttribute('position', new GL.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new GL.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  const nonIdx = geo.toNonIndexed();
  nonIdx.computeSmoothNormals();
  _geoCache.set(key, nonIdx);
  return nonIdx;
}

/**
 * Smooth-Shaded Hinged Lower Jaw / Chin Geometry.
 */
export function sculptedJawGeometry({ width = 0.16, height = 0.072, depth = 0.16 } = {}) {
  const key = `jaw3|${width}|${height}|${depth}`;
  if (_geoCache.has(key)) return _geoCache.get(key);

  const geo = new GL.CylinderGeometry(width * 0.48, width * 0.34, height, 10, false);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    let z = pos.getZ(i) * (depth / width);
    if (z > 0 && y < 0) z += 0.010;
    pos.setZ(i, z);
  }
  geo.computeSmoothNormals();
  _geoCache.set(key, geo);
  return geo;
}

/**
 * Smooth-Normal Anatomical Torso / Coat / Ribcage Geometry with natural shoulder slope.
 */
export function sculptedTorsoGeometry({
  waistW = 0.38,
  chestW = 0.46,
  shoulderW = 0.50,
  height = 0.58,
  depth = 0.27,
  hunch = 0.0,
} = {}) {
  const key = `torso3|${waistW}|${chestW}|${shoulderW}|${height}|${depth}|${hunch}`;
  if (_geoCache.has(key)) return _geoCache.get(key);

  const radial = 14;
  const rings = [
    [-0.12, waistW * 1.04, depth * 0.94, 0], // subtle coat/shirt hem bridging pelvis cleanly!
    [0.08, waistW * 0.98, depth * 0.92, hunch * 0.1],
    [0.36, (waistW + chestW) * 0.5, depth * 0.98, hunch * 0.3],
    [0.68, chestW, depth * 1.05, hunch * 0.65],
    [0.90, shoulderW, depth * 0.94, hunch * 0.95],
    [1.00, shoulderW * 0.54, depth * 0.64, hunch * 1.02],
  ];

  const positions = [];
  const uvs = [];
  const indices = [];

  for (let r = 0; r < rings.length; r++) {
    const [yn, w, d, zOff] = rings[r];
    const y = yn * height;
    for (let s = 0; s <= radial; s++) {
      const theta = (s / radial) * TAU - Math.PI * 0.5;
      const cosT = Math.cos(theta);
      const sinT = Math.sin(theta);
      const fold = (r === 1 || r === 2) ? Math.sin(theta * 4 + r) * 0.005 : 0;
      const x = cosT * (w * 0.5) + cosT * fold;
      const z = sinT * (d * 0.5) + zOff + sinT * fold;
      positions.push(x, y, z);
      const u = 0.5 + (x / Math.max(0.01, shoulderW * 1.04));
      const v = Math.max(0.02, Math.min(0.98, (yn + 0.12) / 1.12));
      uvs.push(Math.max(0.02, Math.min(0.98, u)), v);
    }
  }

  const stride = radial + 1;
  for (let r = 0; r < rings.length - 1; r++) {
    for (let s = 0; s < radial; s++) {
      const a = r * stride + s;
      const b = a + 1;
      const c = a + stride;
      const d = c + 1;
      indices.push(a, b, d, a, d, c);
    }
  }

  const geo = new GL.BufferGeometry();
  geo.setAttribute('position', new GL.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new GL.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  const nonIdx = geo.toNonIndexed();
  nonIdx.computeSmoothNormals();
  _geoCache.set(key, nonIdx);
  return nonIdx;
}

/**
 * Smooth-Normal Anatomical Limb Segment extending downward from y=0 to y=-length.
 */
export function sculptedLimbGeometry({ topR = 0.082, midR = 0.072, botR = 0.058, length = 0.30, crease = 0.005 } = {}) {
  const key = `limb3|${topR}|${midR}|${botR}|${length}|${crease}`;
  if (_geoCache.has(key)) return _geoCache.get(key);

  const radial = 10;
  const rings = [
    [0.02, topR * 0.90],
    [-0.16, topR],
    [-0.52, midR],
    [-0.88, botR],
    [-1.02, botR * 0.86],
  ];

  const positions = [];
  const uvs = [];
  const indices = [];

  for (let r = 0; r < rings.length; r++) {
    const [yn, rad] = rings[r];
    const y = yn * length;
    for (let s = 0; s <= radial; s++) {
      const theta = (s / radial) * TAU;
      const fold = r === 2 ? Math.cos(theta * 2) * crease : 0;
      const cr = rad + fold;
      positions.push(Math.cos(theta) * cr, y, Math.sin(theta) * cr);
      uvs.push(s / radial, Math.max(0, Math.min(1, -yn)));
    }
  }

  const stride = radial + 1;
  for (let r = 0; r < rings.length - 1; r++) {
    for (let s = 0; s < radial; s++) {
      const a = r * stride + s;
      const b = a + 1;
      const c = a + stride;
      const d = c + 1;
      indices.push(a, c, d, a, d, b);
    }
  }

  const geo = new GL.BufferGeometry();
  geo.setAttribute('position', new GL.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new GL.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  const nonIdx = geo.toNonIndexed();
  nonIdx.computeSmoothNormals();
  _geoCache.set(key, nonIdx);
  return nonIdx;
}

/**
 * Smooth-Normal Human Hand with Palm, Opposable Thumb, and 4 Tense Articulated Fingers.
 */
export function buildSculptedHand(parent, skinMat, side = 1, scale = 1) {
  const hand = new GL.Group();
  const palmGeo = sculptedLimbGeometry({ topR: 0.042 * scale, midR: 0.046 * scale, botR: 0.040 * scale, length: 0.088 * scale, crease: 0.002 });
  const palm = new GL.Mesh(palmGeo, skinMat);
  palm.scale.set(1.12, 1, 0.56);
  palm.castShadow = true;
  hand.add(palm);

  const fingerGeo = sculptedLimbGeometry({ topR: 0.0115 * scale, midR: 0.010 * scale, botR: 0.0078 * scale, length: 0.070 * scale, crease: 0 });
  const offsets = [-0.028, -0.009, 0.010, 0.027];
  const lengths = [0.95, 1.05, 0.98, 0.82];
  for (let i = 0; i < 4; i++) {
    const f = new GL.Mesh(fingerGeo, skinMat);
    f.position.set(offsets[i] * scale, -0.080 * scale, 0.006 * scale);
    f.scale.set(1, lengths[i], 1);
    f.rotation.x = -0.28 - i * 0.06;
    hand.add(f);
  }

  const thumb = new GL.Mesh(fingerGeo, skinMat);
  thumb.position.set(-side * 0.038 * scale, -0.032 * scale, 0.014 * scale);
  thumb.scale.set(1.15, 0.82, 1.15);
  thumb.rotation.z = side * 0.52;
  thumb.rotation.x = -0.32;
  hand.add(thumb);

  parent.add(hand);
  return hand;
}

/**
 * Adds a scaled mesh with selective shadow discipline.
 */
export function piece(parent, geometry, finish, x, y, z, sx = 1, sy = 1, sz = 1, opts = {}) {
  const object = new GL.Mesh(geometry, finish);
  object.position.set(x, y, z);
  object.scale.set(sx, sy, sz);
  const canShadow = !finish.isMeshBasicMaterial && !finish.transparent;
  const maxDim = Math.max(Math.abs(sx), Math.abs(sy), Math.abs(sz));
  object.castShadow = opts.shadow !== undefined ? (opts.shadow && canShadow) : (canShadow && maxDim >= 0.18);
  object.receiveShadow = opts.receive !== undefined ? opts.receive : canShadow;
  parent.add(object);
  return object;
}

export function band(parent, finish, x, y, z, radius) {
  const ring = piece(parent, hoop, finish, x, y, z, radius, radius, radius, { shadow: false });
  ring.rotation.x = -Math.PI / 2;
  return ring;
}

/**
 * Subtle Photoreal-Compatible Eye & Retroreflective IR Pinpoint Rig:
 * - No cartoonish bulging pop-out cartoon eyeballs!
 * - Deep recessed orbital shadow + dark glossy pupil glint
 * - Piercing retroreflective white IR eye-shine pinpoint (`endoEye`) that flares when hit by Flashlight or CCTV IR!
 */
export function uncannyEyeRig(parent, x, y, z, {
  radius = 0.018,
  irisHex = 0x101318,
  scleraHex = 0x423a38,
  bagHex = 0x161016,
  lidDrop = 0.25,
} = {}) {
  const group = new GL.Group();
  group.position.set(x, y, z);

  const socketMat = material(0x040306, 0.96, 0.0);
  const irisMat = material(irisHex, 0.16, 0.12);
  const bagMat = material(bagHex, 0.88, 0.02);
  const irPinMat = new GL.MeshBasicMaterial({ color: 0xf4fbff, transparent: true, opacity: 0.0 });

  // Subtle recessed glossy corneal lens inside the textured orbital socket
  const normalEye = new GL.Group();
  piece(normalEye, orb, socketMat, 0, 0, -radius * 0.55, radius * 0.92, radius * 0.72, radius * 0.42, { shadow: false });
  piece(normalEye, orb, irisMat, 0, 0, -radius * 0.10, radius * 0.42, radius * 0.42, radius * 0.25, { shadow: false });
  group.add(normalEye);

  // Retroreflective white IR eye-shine pinpoint (pierces pitch darkness in Flashlight & CCTV!)
  const endoEye = new GL.Group();
  endoEye.visible = false;
  const irPin = piece(endoEye, octa, irPinMat, 0, radius * 0.04, radius * 0.42, radius * 0.24, radius * 0.24, 0.006, { shadow: false });
  group.add(endoEye);

  // Minimal shadow eyelid hood
  const eyelid = new GL.Group();
  eyelid.rotation.x = -0.35 + lidDrop * 0.45;
  const lidCap = piece(eyelid, dome, bagMat, 0, radius * 0.15, -radius * 0.25, radius * 0.85, radius * 0.65, radius * 0.55, { shadow: false });
  lidCap.rotation.x = -Math.PI * 0.36;
  group.add(eyelid);

  parent.add(group);
  return { group, normalEye, endoEye, irPin, irPinMat, eyelid };
}

export function setIrEyeShine(model, intensity = 0) {
  if (!model?.eyeRigs) return;
  const amt = Math.max(0, Math.min(1, Number(intensity) || 0));
  for (const rig of model.eyeRigs) {
    rig.endoEye.visible = amt > 0.02;
    if (rig.irPinMat) {
      rig.irPinMat.opacity = amt;
    }
  }
}

export const mascotEyeRig = uncannyEyeRig;
export function setEndoEyes(model, active = false) {
  setIrEyeShine(model, active ? 0.92 : 0.0);
}

/**
 * Merges static scenery meshes by material + attribute layout into single draw calls.
 */
export function batchStaticGroup(targetParent, stagingGroup, { castShadow = false, receiveShadow = true } = {}) {
  const buckets = new Map();
  stagingGroup.updateMatrixWorld(true);

  stagingGroup.traverse((object) => {
    if (!object.isMesh || !object.geometry) return;
    const style = object.material;
    const baseGeo = object.geometry.index ? object.geometry.toNonIndexed() : object.geometry.clone();
    baseGeo.applyMatrix4(object.matrixWorld);
    const sig = Object.keys(baseGeo.attributes).sort().join('|');
    let bySig = buckets.get(style);
    if (!bySig) {
      bySig = new Map();
      buckets.set(style, bySig);
    }
    if (!bySig.has(sig)) bySig.set(sig, []);
    bySig.get(sig).push(baseGeo);
  });

  const mergedGroup = new GL.Group();
  for (const [style, bySig] of buckets.entries()) {
    for (const parts of bySig.values()) {
      const merged = parts.length === 1 ? parts[0] : mergeGeometries(parts);
      if (!merged) continue;
      const canShadow = !style.isMeshBasicMaterial && !style.transparent;
      const mesh = new GL.Mesh(merged, style);
      mesh.castShadow = Boolean(castShadow && canShadow);
      mesh.receiveShadow = Boolean(receiveShadow && canShadow);
      mergedGroup.add(mesh);
    }
  }
  targetParent.add(mergedGroup);
  return mergedGroup;
}

export const batchScenery = batchStaticGroup;
