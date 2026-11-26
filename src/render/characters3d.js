import * as GL from './webgl/index.js';
import {
  antonOutfitTexture,
  antonPhoneGlowTexture,
  characterFaceTexture,
  duckSuitClothTexture,
  haukeRingerTeeTexture,
  tomSurfTeeTexture,
  torgeJacketTexture,
} from './characterTextures.js';
import {
  brassMaterial,
  buildSculptedHand,
  endoMaterial,
  material,
  octa,
  orb,
  piece,
  round,
  roundedBox,
  sculptedHeadGeometry,
  sculptedJawGeometry,
  sculptedLimbGeometry,
  sculptedTorsoGeometry,
  solid,
  TAU,
  uncannyEyeRig,
  vinylMaterial,
} from './primitives.js';
import { speziWrapTexture } from './textures.js';

let _texCache = null;

export function invalidateCharacterTextures() {
  _texCache = null;
}

function getCharTextures() {
  if (!_texCache) {
    _texCache = {
      spezi: speziWrapTexture(),
      faceTorge: characterFaceTexture('torge'),
      faceAnton: characterFaceTexture('anton'),
      faceTom: characterFaceTexture('tom'),
      faceHauke: characterFaceTexture('hauke'),
      faceDuck: characterFaceTexture('duck'),
      torgeJacket: torgeJacketTexture(),
      antonOutfit: antonOutfitTexture(),
      antonPhone: antonPhoneGlowTexture(),
      tomShirt: tomSurfTeeTexture(),
      haukeShirt: haukeRingerTeeTexture(),
      duckSuit: duckSuitClothTexture(),
    };
  }
  return _texCache;
}

export function speziCanMesh() {
  const tex = getCharTextures();
  const g = new GL.Group();
  const wrapMat = new GL.MeshStandardMaterial({
    map: tex.spezi,
    roughness: 0.30,
    metalness: 0.48,
  });
  const alu = material(0xb8c2d2, 0.24, 0.86);
  const darkTab = material(0x181c26, 0.35, 0.65);
  piece(g, round, wrapMat, 0, 0.095, 0, 0.048, 0.17, 0.048, { shadow: true });
  piece(g, round, alu, 0, 0.184, 0, 0.045, 0.012, 0.045, { shadow: false });
  piece(g, round, alu, 0, 0.008, 0, 0.045, 0.010, 0.045, { shadow: false });
  piece(g, solid, darkTab, 0.006, 0.192, 0, 0.018, 0.004, 0.012, { shadow: false });
  return g;
}

/**
 * Crooked, weathered tarnished-brass Imbiss King crown.
 */
export function crownMesh(scale = 1) {
  const crown = new GL.Group();
  const tarnishedBrass = new GL.MeshStandardMaterial({
    color: 0x8e6b2e,
    roughness: 0.44,
    metalness: 0.82,
  });
  const darkVelvet = vinylMaterial(0x280d12, 0.86, 0.02);
  piece(crown, round, tarnishedBrass, 0, 0, 0, 0.132 * scale, 0.052 * scale, 0.132 * scale, { shadow: false });
  piece(crown, orb, darkVelvet, 0, 0.020 * scale, 0, 0.105 * scale, 0.048 * scale, 0.105 * scale, { shadow: false });
  for (let i = 0; i < 5; i++) {
    const a = (i * TAU) / 5;
    const spikeH = (i === 2 ? 0.052 : 0.078) * scale;
    const pt = piece(
      crown,
      octa,
      tarnishedBrass,
      Math.cos(a) * 0.114 * scale,
      0.054 * scale,
      Math.sin(a) * 0.114 * scale,
      0.032 * scale,
      spikeH,
      0.032 * scale,
      { shadow: false },
    );
    if (i === 2) pt.rotation.z = 0.28;
  }
  return crown;
}

/**
 * Grounded, anatomically proportional 17-joint horror stalker rig:
 * - Fuller clothed legs & boots (no spindly stick-figure pipes!)
 * - Seamless coat/shirt drape over pelvis (no floating grey waist box!)
 * - Sculpted deltoid shoulder caps bridging torso into sleeved upper arms
 * - Natural neck proportion & smooth-shaded cranium mapped with 384x384 VHS horror face art
 */
function buildHumanRig({
  totalScale = 1.0,
  pelvisY = 0.90,
  hipSpacing = 0.125,
  thighLen = 0.43,
  calfLen = 0.41,
  thighR = 0.098,
  calfR = 0.074,
  torsoCfg = {},
  shoulderX = 0.255,
  shoulderY = 0.50,
  upperArmLen = 0.30,
  forearmLen = 0.27,
  armR = 0.074,
  neckLen = 0.064,
  headCfg = {},
  jawCfg = {},
  eyeCfg = {},
  faceMat,
  skinMat,
  torsoMat,
  sleeveMat,
  forearmMat,
  pantsMat,
  shoeMat,
  soleMat,
  hideTeeth = false,
}) {
  const root = new GL.Group();
  const core = new GL.Group();
  core.scale.setScalar(totalScale);
  root.add(core);

  const pelvis = new GL.Group();
  pelvis.position.set(0, pelvisY, 0);
  core.add(pelvis);

  // Tapered hip block tucked neatly inside coat/shirt hem
  const hipGeo = sculptedTorsoGeometry({
    waistW: (torsoCfg.waistW || 0.38) * 0.96,
    chestW: (torsoCfg.waistW || 0.38) * 0.98,
    shoulderW: (torsoCfg.waistW || 0.38) * 0.94,
    height: 0.16,
    depth: (torsoCfg.depth || 0.26) * 0.88,
  });
  const hipMesh = new GL.Mesh(hipGeo, pantsMat);
  hipMesh.position.set(0, -0.09, 0);
  hipMesh.castShadow = true;
  hipMesh.receiveShadow = true;
  pelvis.add(hipMesh);

  const thighGeo = sculptedLimbGeometry({ topR: thighR, midR: thighR * 0.88, botR: thighR * 0.74, length: thighLen, crease: 0.006 });
  const calfGeo = sculptedLimbGeometry({ topR: calfR, midR: calfR * 0.86, botR: calfR * 0.70, length: calfLen, crease: 0.005 });
  const shoeGeo = roundedBox(calfR * 1.85, 0.092, 0.27, 0.028, 2);

  const buildLeg = (side) => {
    const thigh = new GL.Group();
    thigh.position.set(side * hipSpacing, -0.04, 0);
    const tm = new GL.Mesh(thighGeo, pantsMat);
    tm.castShadow = true;
    tm.receiveShadow = true;
    thigh.add(tm);

    // Subtle knee cap bridge
    piece(thigh, orb, pantsMat, 0, -thighLen, 0.005, calfR * 0.96, calfR * 0.90, calfR * 0.96, { shadow: false });

    const calf = new GL.Group();
    calf.position.set(0, -thighLen, 0);
    const cm = new GL.Mesh(calfGeo, pantsMat);
    cm.castShadow = true;
    cm.receiveShadow = true;
    calf.add(cm);

    const foot = new GL.Group();
    foot.position.set(0, -calfLen, 0);
    piece(foot, shoeGeo, shoeMat, 0, -0.038, 0.052, 1, 1, 1, { shadow: true });
    if (soleMat) {
      piece(foot, solid, soleMat, 0, -0.082, 0.052, calfR * 1.92, 0.022, 0.28, { shadow: false });
    }
    calf.add(foot);
    thigh.add(calf);
    pelvis.add(thigh);
    return { thigh, calf, foot };
  };

  const leftLeg = buildLeg(-1);
  const rightLeg = buildLeg(1);

  // Torso & Chest
  const torso = new GL.Group();
  torso.position.set(0, 0.02, 0);
  pelvis.add(torso);

  const tHeight = torsoCfg.height || 0.58;
  const torsoGeo = sculptedTorsoGeometry(torsoCfg);
  const torsoMesh = new GL.Mesh(torsoGeo, torsoMat);
  torsoMesh.castShadow = true;
  torsoMesh.receiveShadow = true;
  torso.add(torsoMesh);

  const chest = new GL.Group();
  chest.position.set(0, shoulderY, torsoCfg.hunch || 0);
  torso.add(chest);

  const upperArmGeo = sculptedLimbGeometry({ topR: armR, midR: armR * 0.88, botR: armR * 0.76, length: upperArmLen, crease: 0.005 });
  const forearmGeo = sculptedLimbGeometry({ topR: armR * 0.76, midR: armR * 0.68, botR: armR * 0.56, length: forearmLen, crease: 0.003 });

  const buildArm = (side) => {
    const upperArm = new GL.Group();
    upperArm.position.set(side * shoulderX, 0.0, 0);
    // Natural tapered deltoid shoulder cap bridging torso seamlessly into sleeve
    piece(upperArm, orb, sleeveMat || torsoMat, -side * 0.018, -0.025, 0, armR * 1.02, armR * 0.86, armR * 1.0, { shadow: true });
    const uMesh = new GL.Mesh(upperArmGeo, sleeveMat || torsoMat);
    uMesh.castShadow = true;
    upperArm.add(uMesh);

    // Smooth elbow bridge
    piece(upperArm, orb, forearmMat || skinMat, 0, -upperArmLen, 0, armR * 0.72, armR * 0.72, armR * 0.72, { shadow: false });

    const forearm = new GL.Group();
    forearm.position.set(0, -upperArmLen, 0);
    const fMesh = new GL.Mesh(forearmGeo, forearmMat || skinMat);
    fMesh.castShadow = true;
    forearm.add(fMesh);

    const hand = buildSculptedHand(forearm, skinMat, side, (armR / 0.068));
    hand.position.set(0, -forearmLen, 0);

    upperArm.add(forearm);
    chest.add(upperArm);
    return { upperArm, forearm, hand };
  };

  const leftArm = buildArm(-1);
  const rightArm = buildArm(1);

  // Natural Neck -> Head -> Hinged Jaw & Subtle Recessed Eyes
  const neck = new GL.Group();
  neck.position.set(0, tHeight - shoulderY - 0.01, 0.012);
  const neckGeo = sculptedLimbGeometry({ topR: 0.062, midR: 0.068, botR: 0.078, length: neckLen + 0.03, crease: 0 });
  const neckMesh = new GL.Mesh(neckGeo, skinMat);
  neckMesh.position.y = neckLen + 0.01;
  neck.add(neckMesh);
  chest.add(neck);

  const head = new GL.Group();
  head.position.set(0, neckLen + (headCfg.height || 0.25) * 0.36, 0.014);
  neck.add(head);

  const headGeo = sculptedHeadGeometry(headCfg);
  const headMesh = new GL.Mesh(headGeo, faceMat);
  headMesh.castShadow = true;
  headMesh.receiveShadow = true;
  head.add(headMesh);

  // Subtle recessed ears
  for (const side of [-1, 1]) {
    piece(head, orb, skinMat, side * (headCfg.width || 0.22) * 0.49, 0.00, -0.015, 0.018, 0.036, 0.022, { shadow: false });
  }

  // Hinged Lower Jaw (subtle dark mouth shadow & teeth visible during lunging scream)
  const jaw = new GL.Group();
  jaw.position.set(0, -(headCfg.height || 0.25) * 0.34, 0.005);
  const jawGeo = sculptedJawGeometry(jawCfg);
  const jawMesh = new GL.Mesh(jawGeo, skinMat);
  jawMesh.position.set(0, -(jawCfg.height || 0.07) * 0.24, 0.014);
  jawMesh.castShadow = true;
  jaw.add(jawMesh);
  if (!hideTeeth) {
    const socketDark = material(0x050306, 0.96, 0);
    const teethMat = material(0xbab09e, 0.45, 0.04);
    const mw = (jawCfg.width || 0.16) * 0.50;
    piece(head, solid, socketDark, 0, -(headCfg.height || 0.25) * 0.31, (headCfg.depth || 0.24) * 0.34, mw, 0.026, 0.034, { shadow: false });
    piece(jaw, solid, teethMat, 0, 0.004, (jawCfg.depth || 0.16) * 0.38, mw * 0.82, 0.010, 0.010, { shadow: false });
  }
  head.add(jaw);

  // Subtle Photoreal-Compatible Recessed Eyes + Piercing IR Eye-Shine Pinpoints
  const eyes = new GL.Group();
  head.add(eyes);
  const eyeX = (headCfg.width || 0.22) * 0.20;
  const eyeY = (headCfg.height || 0.25) * 0.10;
  const eyeZ = (headCfg.depth || 0.24) * 0.44;
  const eyeRigs = [-1, 1].map((side) => uncannyEyeRig(eyes, side * eyeX, eyeY, eyeZ, eyeCfg));

  return {
    root,
    core,
    pelvis,
    torso,
    chest,
    neck,
    head,
    jaw,
    eyes,
    eyeRigs,
    leftUpperArm: leftArm.upperArm,
    leftForearm: leftArm.forearm,
    leftHand: leftArm.hand,
    rightUpperArm: rightArm.upperArm,
    rightForearm: rightArm.forearm,
    rightHand: rightArm.hand,
    leftThigh: leftLeg.thigh,
    leftCalf: leftLeg.calf,
    leftFoot: leftLeg.foot,
    rightThigh: rightLeg.thigh,
    rightCalf: rightLeg.calf,
    rightFoot: rightLeg.foot,
    arms: [leftArm.upperArm, rightArm.upperArm],
    forearms: [leftArm.forearm, rightArm.forearm],
    hands: [leftArm.hand, rightArm.hand],
    legs: [leftLeg.thigh, rightLeg.thigh],
    calves: [leftLeg.calf, rightLeg.calf],
    feet: [leftLeg.foot, rightLeg.foot],
  };
}

/**
 * 1. CHEF TORGE — Imposing night-shift Imbiss boss in grease-stained chef jacket & long butcher apron,
 *    dark green knit cap topped by crooked tarnished brass crown, heavy cast-iron pan held low.
 */
export function chefTorgeModel() {
  const tex = getCharTextures();
  const faceMat = new GL.MeshStandardMaterial({ map: tex.faceTorge, roughness: 0.62, metalness: 0.04 });
  const skinMat = vinylMaterial(0x886956, 0.68, 0.03);
  const jacketMat = new GL.MeshStandardMaterial({ map: tex.torgeJacket, roughness: 0.78, metalness: 0.05 });
  const apronMat = vinylMaterial(0x13161a, 0.84, 0.04);
  const sleeveMat = vinylMaterial(0x320e14, 0.78, 0.04);
  const pantsMat = vinylMaterial(0x14171e, 0.84, 0.04);
  const shoeMat = vinylMaterial(0x101116, 0.56, 0.14);
  const darkHair = vinylMaterial(0x141012, 0.88, 0.02);
  const forestBeanie = vinylMaterial(0x162f23, 0.84, 0.03);
  const castIron = endoMaterial(0x161920);

  const rig = buildHumanRig({
    totalScale: 1.04,
    pelvisY: 0.90,
    hipSpacing: 0.125,
    thighR: 0.104,
    calfR: 0.078,
    torsoCfg: { waistW: 0.42, chestW: 0.50, shoulderW: 0.54, height: 0.59, depth: 0.28, hunch: 0.025 },
    shoulderX: 0.275,
    shoulderY: 0.51,
    armR: 0.078,
    neckLen: 0.060,
    headCfg: { width: 0.225, height: 0.265, depth: 0.245, cheekWidth: 1.04, browRidge: 0.020, noseLen: 0.028 },
    jawCfg: { width: 0.165, height: 0.072, depth: 0.165 },
    eyeCfg: { radius: 0.017, irisHex: 0x10181c, lidDrop: 0.28 },
    faceMat,
    skinMat,
    torsoMat: jacketMat,
    sleeveMat,
    forearmMat: sleeveMat,
    pantsMat,
    shoeMat,
    soleMat: material(0x222226, 0.82, 0.08),
  });

  // Long grease-stained butcher apron flap draping down from waist over upper thighs
  piece(rig.pelvis, roundedBox(0.42, 0.40, 0.04, 0.015, 1), apronMat, 0, -0.18, 0.125, 1, 1, 1, { shadow: true });

  // Stained forest-green knit beanie-cap + dark hair shadow + crooked tarnished brass crown
  piece(rig.head, orb, darkHair, 0, 0.045, -0.025, 0.118, 0.115, 0.122, { shadow: false });
  piece(rig.head, orb, forestBeanie, 0, 0.095, -0.008, 0.128, 0.105, 0.132, { shadow: true });
  piece(rig.head, round, forestBeanie, 0, 0.068, -0.005, 0.124, 0.042, 0.128, { shadow: true });

  const crown = crownMesh(0.84);
  crown.position.set(0.012, 0.195, 0.012);
  crown.rotation.z = -0.10;
  rig.head.add(crown);

  // Heavy seasoned cast-iron skillet held menacingly in his right hand
  const pan = new GL.Group();
  pan.position.set(0, -0.055, 0.03);
  piece(pan, round, castIron, 0, 0, 0.13, 0.016, 0.26, 0.016, { shadow: false }).rotation.x = Math.PI / 2;
  piece(pan, round, castIron, 0, -0.01, 0.36, 0.155, 0.040, 0.155, { shadow: true });
  rig.rightHand.add(pan);
  rig.rightForearm.rotation.x = -0.26;
  rig.jaw.rotation.x = 0.03;

  return { ...rig, crown, pan };
}

/**
 * 2. LOST ANTON — Tall, gaunt, unnaturally hunched forward silhouette in damp charcoal knit,
 *    long messy dark hair framing a hollow cyan-lit face, smartphone PointLight illuminating his chin!
 */
export function lostAntonModel() {
  const tex = getCharTextures();
  const faceMat = new GL.MeshStandardMaterial({ map: tex.faceAnton, roughness: 0.62, metalness: 0.03 });
  const skinMat = vinylMaterial(0x748586, 0.68, 0.02);
  const shirtMat = new GL.MeshStandardMaterial({ map: tex.antonOutfit, roughness: 0.86, metalness: 0.02 });
  const sleeveMat = vinylMaterial(0x14171c, 0.86, 0.02);
  const jeansMat = vinylMaterial(0x181c24, 0.86, 0.03);
  const sneakerMat = vinylMaterial(0x1e222a, 0.72, 0.05);
  const wetSoleMat = vinylMaterial(0xa8b2a8, 0.34, 0.10);
  const hairMat = vinylMaterial(0x121012, 0.88, 0.02);
  const phoneBody = endoMaterial(0x0c1018);
  const phoneScreenMat = new GL.MeshBasicMaterial({ map: tex.antonPhone });

  const rig = buildHumanRig({
    totalScale: 1.08,
    pelvisY: 0.94,
    hipSpacing: 0.112,
    thighLen: 0.45,
    calfLen: 0.43,
    thighR: 0.084,
    calfR: 0.064,
    torsoCfg: { waistW: 0.36, chestW: 0.43, shoulderW: 0.46, height: 0.58, depth: 0.24, hunch: 0.072 },
    shoulderX: 0.235,
    shoulderY: 0.50,
    upperArmLen: 0.31,
    forearmLen: 0.29,
    armR: 0.064,
    neckLen: 0.074,
    headCfg: { width: 0.21, height: 0.255, depth: 0.23, cheekWidth: 1.03, browRidge: 0.016, noseLen: 0.026, socketDepth: 0.020 },
    jawCfg: { width: 0.15, height: 0.070, depth: 0.155 },
    eyeCfg: { radius: 0.017, irisHex: 0x101c22, bagHex: 0x14101c, lidDrop: 0.18 },
    faceMat,
    skinMat,
    torsoMat: shirtMat,
    sleeveMat,
    forearmMat: sleeveMat,
    pantsMat: jeansMat,
    shoeMat: sneakerMat,
    soleMat: wetSoleMat,
  });

  rig.torso.rotation.x = 0.09;
  rig.neck.rotation.x = 0.22;
  rig.head.rotation.z = 0.14;

  // Greasy shoulder-length messy dark hair locks framing gaunt face
  piece(rig.head, orb, hairMat, 0, 0.045, -0.024, 0.122, 0.135, 0.125, { shadow: false });
  for (const side of [-1, 1]) {
    piece(rig.head, roundedBox(0.045, 0.22, 0.11, 0.018, 1), hairMat, side * 0.105, -0.01, -0.015, 1, 1, 1, { shadow: false });
  }

  // Glowing cracked smartphone in right hand + cold cyan PointLight uplighting his face!
  const phone = new GL.Group();
  phone.position.set(-0.02, -0.055, 0.045);
  phone.rotation.x = -0.55;
  phone.rotation.y = -0.25;
  piece(phone, roundedBox(0.076, 0.148, 0.014, 0.008, 1), phoneBody, 0, 0, 0, 1, 1, 1, { shadow: false });
  const phoneScreen = piece(phone, solid, phoneScreenMat, 0, 0, 0.009, 0.068, 0.134, 0.004, { shadow: false });

  const phoneLight = new GL.PointLight(0x52f0dc, 1.95, 2.1, 1.7);
  phoneLight.position.set(0, 0.05, 0.10);
  phone.add(phoneLight);
  rig.rightHand.add(phone);

  rig.rightUpperArm.rotation.x = -0.62;
  rig.rightUpperArm.rotation.z = -0.16;
  rig.rightForearm.rotation.x = -1.12;

  return { ...rig, phone, phoneScreen, phoneLight };
}

/**
 * 3. SCHNORRER TOM — Hunched nocturnal scavenger in stained open zip hoodie, backwards khaki cap,
 *    wide bloodshot stare, bulging backpack overflowing with crushed Spezi & Pfand cans.
 */
export function schnorrerTomModel() {
  const tex = getCharTextures();
  const faceMat = new GL.MeshStandardMaterial({ map: tex.faceTom, roughness: 0.65, metalness: 0.03 });
  const skinMat = vinylMaterial(0x8e6b54, 0.68, 0.03);
  const hoodieMat = new GL.MeshStandardMaterial({ map: tex.tomShirt, roughness: 0.86, metalness: 0.02 });
  const sleeveMat = vinylMaterial(0x2c2825, 0.86, 0.02);
  const pantsMat = vinylMaterial(0x1b1f28, 0.84, 0.04);
  const shoeMat = vinylMaterial(0x1d423e, 0.74, 0.06);
  const soleMat = vinylMaterial(0xb4aea0, 0.6, 0.04);
  const khakiCap = vinylMaterial(0x827252, 0.82, 0.03);
  const bagMat = vinylMaterial(0x3a2618, 0.86, 0.06);
  const strapMat = vinylMaterial(0x1c1410, 0.84, 0.08);
  const bottleMat = material(0x195c34, 0.18, 0.35);

  const rig = buildHumanRig({
    totalScale: 1.00,
    pelvisY: 0.86,
    hipSpacing: 0.120,
    thighLen: 0.40,
    calfLen: 0.40,
    thighR: 0.094,
    calfR: 0.072,
    torsoCfg: { waistW: 0.40, chestW: 0.46, shoulderW: 0.49, height: 0.55, depth: 0.27, hunch: 0.055 },
    shoulderX: 0.25,
    shoulderY: 0.47,
    armR: 0.072,
    neckLen: 0.058,
    headCfg: { width: 0.215, height: 0.25, depth: 0.235, cheekWidth: 1.05, browRidge: 0.018, noseLen: 0.028 },
    jawCfg: { width: 0.16, height: 0.072, depth: 0.165 },
    eyeCfg: { radius: 0.018, irisHex: 0x16221c, lidDrop: 0.06 },
    faceMat,
    skinMat,
    torsoMat: hoodieMat,
    sleeveMat,
    forearmMat: sleeveMat,
    pantsMat,
    shoeMat,
    soleMat,
  });

  rig.torso.rotation.x = 0.16;
  rig.neck.rotation.x = -0.08;
  rig.leftThigh.rotation.x = -0.14;
  rig.leftCalf.rotation.x = 0.24;
  rig.rightThigh.rotation.x = -0.10;
  rig.rightCalf.rotation.x = 0.18;

  // Backwards dirty khaki cap + shaggy hair underneath
  piece(rig.head, orb, vinylMaterial(0x221712, 0.88), 0, 0.035, -0.02, 0.118, 0.112, 0.122, { shadow: false });
  piece(rig.head, orb, khakiCap, 0, 0.085, -0.008, 0.122, 0.088, 0.126, { shadow: true });
  piece(rig.head, roundedBox(0.16, 0.016, 0.12, 0.006, 1), khakiCap, 0, 0.065, -0.145, 1, 1, 1, { shadow: false }).rotation.x = -0.14;

  // Bulging worn canvas backpack stuffed with crushed Pfand & Spezi cans
  const pack = new GL.Group();
  pack.position.set(0, 0.30, -0.18);
  piece(pack, roundedBox(0.36, 0.44, 0.22, 0.06, 2), bagMat, 0, 0, 0, 1, 1, 1, { shadow: true });
  piece(pack, solid, strapMat, -0.11, 0.04, 0.12, 0.034, 0.40, 0.04, { shadow: false });
  piece(pack, solid, strapMat, 0.11, 0.04, 0.12, 0.034, 0.40, 0.04, { shadow: false });

  const can1 = speziCanMesh();
  can1.position.set(0.08, 0.19, -0.01);
  can1.rotation.z = -0.36;
  can1.scale.set(0.84, 0.70, 0.64);
  pack.add(can1);

  const can2 = speziCanMesh();
  can2.position.set(-0.02, 0.20, -0.04);
  can2.rotation.x = 0.28;
  can2.scale.set(0.76, 0.72, 0.60);
  pack.add(can2);

  const bottle = new GL.Group();
  bottle.position.set(-0.09, 0.21, 0.02);
  bottle.rotation.z = 0.28;
  piece(bottle, round, bottleMat, 0, 0, 0, 0.032, 0.13, 0.032, { shadow: false });
  piece(bottle, round, bottleMat, 0, 0.09, 0, 0.014, 0.08, 0.014, { shadow: false });
  pack.add(bottle);

  rig.torso.add(pack);
  return { ...rig, pack };
}

/**
 * 4. BOSS HAUKE — Towering, broad-shouldered 2.1m juggernaut silhouette in sweat-stained work tee,
 *    heavy overhanging brow shadow, clenched teeth, terrifying mass in doorways & CAM 1C/2A.
 */
export function bossHaukeModel() {
  const tex = getCharTextures();
  const faceMat = new GL.MeshStandardMaterial({ map: tex.faceHauke, roughness: 0.60, metalness: 0.05 });
  const skinMat = vinylMaterial(0x7e5f4a, 0.66, 0.04);
  const shirtMat = new GL.MeshStandardMaterial({ map: tex.haukeShirt, roughness: 0.84, metalness: 0.02 });
  const sleeveMat = vinylMaterial(0x76746e, 0.84, 0.02);
  const joggersMat = vinylMaterial(0x3a3f4a, 0.86, 0.03);
  const bootMat = vinylMaterial(0x14161c, 0.58, 0.16);

  const rig = buildHumanRig({
    totalScale: 1.13,
    pelvisY: 0.92,
    hipSpacing: 0.148,
    thighLen: 0.43,
    calfLen: 0.42,
    thighR: 0.118,
    calfR: 0.088,
    torsoCfg: { waistW: 0.48, chestW: 0.60, shoulderW: 0.66, height: 0.62, depth: 0.35, hunch: 0.04 },
    shoulderX: 0.345,
    shoulderY: 0.54,
    upperArmLen: 0.31,
    forearmLen: 0.29,
    armR: 0.092,
    neckLen: 0.052,
    headCfg: { width: 0.245, height: 0.27, depth: 0.255, cheekWidth: 1.08, browRidge: 0.030, noseLen: 0.032, socketDepth: 0.024 },
    jawCfg: { width: 0.195, height: 0.082, depth: 0.185 },
    eyeCfg: { radius: 0.017, irisHex: 0x18120e, lidDrop: 0.40 },
    faceMat,
    skinMat,
    torsoMat: shirtMat,
    sleeveMat,
    forearmMat: skinMat,
    pantsMat: joggersMat,
    shoeMat: bootMat,
    soleMat: brassMaterial(0x342c22),
  });

  // Heavy trapezius shoulder bulk
  piece(rig.chest, orb, shirtMat, 0, 0.04, -0.01, 0.28, 0.09, 0.16, { shadow: true });

  return rig;
}

/**
 * 5. DAS ENTEN-KOSTÜM — Horrifying life-sized oil-stained, moldy yellow Imbiss mascot suit
 *    with stitched plush head (`duck.webp` human eyes peering through black mesh!) and sagging bill.
 */
export function filthyDuckSuitModel() {
  const tex = getCharTextures();
  const suitMat = new GL.MeshStandardMaterial({ map: tex.duckSuit, roughness: 0.92, metalness: 0.02 });
  const headSuitMat = new GL.MeshStandardMaterial({ map: tex.faceDuck, roughness: 0.88, metalness: 0.02 });
  const dirtyBeakMat = vinylMaterial(0x9a4814, 0.70, 0.04);
  const voidMeshMat = material(0x020204, 0.98, 0.0);
  const bootMat = vinylMaterial(0x141210, 0.82, 0.06);

  const rig = buildHumanRig({
    totalScale: 1.05,
    pelvisY: 0.88,
    hipSpacing: 0.140,
    thighLen: 0.40,
    calfLen: 0.39,
    thighR: 0.112,
    calfR: 0.094,
    torsoCfg: { waistW: 0.50, chestW: 0.56, shoulderW: 0.54, height: 0.60, depth: 0.38, hunch: 0.08 },
    shoulderX: 0.285,
    shoulderY: 0.50,
    upperArmLen: 0.30,
    forearmLen: 0.28,
    armR: 0.086,
    neckLen: 0.042,
    headCfg: { width: 0.34, height: 0.33, depth: 0.34, cheekWidth: 1.08, browRidge: 0.008, noseLen: 0.0, socketDepth: 0.032 },
    jawCfg: { width: 0.22, height: 0.055, depth: 0.24 },
    eyeCfg: { radius: 0.015, irisHex: 0x101418, scleraHex: 0x8e8880, lidDrop: 0.30 },
    faceMat: headSuitMat,
    skinMat: suitMat,
    torsoMat: suitMat,
    sleeveMat: suitMat,
    forearmMat: suitMat,
    pantsMat: suitMat,
    shoeMat: bootMat,
    hideTeeth: true,
  });

  // Cracked, weathered sagging orange mascot bill (upper & hanging open lower bill)
  piece(rig.head, roundedBox(0.21, 0.055, 0.16, 0.024, 2), dirtyBeakMat, 0, -0.045, 0.195, 1, 1, 1, { shadow: true });
  piece(rig.head, solid, voidMeshMat, 0, -0.078, 0.155, 0.17, 0.045, 0.11, { shadow: false });
  piece(rig.jaw, roundedBox(0.19, 0.038, 0.15, 0.018, 2), dirtyBeakMat, 0, -0.015, 0.145, 1, 1, 1, { shadow: false });

  // Position IR eye-shine pinpoints deep inside the hollow mascot mesh eyes
  rig.eyes.position.set(0, 0.008, -0.016);
  rig.jaw.rotation.x = 0.24;

  rig.torso.rotation.x = 0.15;
  rig.head.rotation.z = -0.26;
  rig.head.rotation.x = 0.12;
  rig.leftUpperArm.rotation.z = 0.08;
  rig.rightUpperArm.rotation.z = -0.10;
  rig.leftForearm.rotation.x = -0.18;
  rig.rightForearm.rotation.x = -0.12;

  return rig;
}

export const goldenDuckModel = filthyDuckSuitModel;

/**
 * Spare worn mascot / mannequin head for CAM 5 backroom shelf.
 */
export function spareMascotHeadMesh(variant = 0) {
  const tex = getCharTextures();
  const g = new GL.Group();
  const mat = variant === 1
    ? new GL.MeshStandardMaterial({ map: tex.faceDuck, roughness: 0.88 })
    : vinylMaterial(variant === 0 ? 0x76685c : 0x262c36, 0.78, 0.15);
  const voidMat = material(0x030306, 0.96, 0);
  const pinMat = new GL.MeshBasicMaterial({ color: 0xeef6ff });

  const hGeo = sculptedHeadGeometry({ width: 0.24, height: 0.25, depth: 0.24 });
  const m = new GL.Mesh(hGeo, mat);
  m.position.y = 0.13;
  m.castShadow = true;
  g.add(m);

  const pins = new GL.Group();
  pins.visible = false;
  for (const side of [-1, 1]) {
    piece(g, orb, voidMat, side * 0.052, 0.15, 0.108, 0.024, 0.024, 0.014, { shadow: false });
    piece(pins, octa, pinMat, side * 0.052, 0.15, 0.122, 0.009, 0.009, 0.006, { shadow: false });
  }
  g.add(pins);
  return { root: g, pins };
}

/**
 * Resets a character rig to clean neutral standing joints, then applies eerie room/archive/scare poses!
 */
export function applyStalkerPose(model, pose = 'neutral', t = 0) {
  if (!model?.pelvis) return;
  model.pelvis.position.set(0, model.pelvis.userData.baseY ?? model.pelvis.position.y, 0);
  model.pelvis.userData.baseY = model.pelvis.position.y;
  model.pelvis.rotation.set(0, 0, 0);
  model.torso.rotation.set(0, 0, 0);
  model.chest.rotation.set(0, 0, 0);
  model.neck.rotation.set(0, 0, 0);
  model.head.rotation.set(0, 0, 0);
  model.jaw.rotation.set(0.04, 0, 0);
  model.leftUpperArm.rotation.set(0, 0, 0.06);
  model.rightUpperArm.rotation.set(0, 0, -0.06);
  model.leftForearm.rotation.set(-0.14, 0, 0);
  model.rightForearm.rotation.set(-0.14, 0, 0);
  model.leftThigh.rotation.set(0, 0, 0);
  model.rightThigh.rotation.set(0, 0, 0);
  model.leftCalf.rotation.set(0, 0, 0);
  model.rightCalf.rotation.set(0, 0, 0);

  const breath = Math.sin(t * 1.65) * 0.014;

  if (pose === 'doorway_peek') {
    model.pelvis.rotation.z = -0.20;
    model.torso.rotation.z = -0.18;
    model.head.rotation.z = -0.18;
    model.head.rotation.y = 0.24;
    model.leftUpperArm.rotation.x = -0.85;
    model.leftUpperArm.rotation.z = 0.42;
    model.leftForearm.rotation.x = -0.65;
  } else if (pose === 'corner_stare') {
    model.torso.rotation.x = 0.09 + breath;
    model.neck.rotation.y = 0.55;
    model.head.rotation.y = 0.85;
    model.head.rotation.z = 0.20;
    model.jaw.rotation.x = 0.16;
  } else if (pose === 'window_press') {
    model.torso.rotation.x = 0.16;
    model.head.rotation.x = -0.10;
    model.head.rotation.z = Math.sin(t * 2.1) * 0.05;
    model.leftUpperArm.rotation.x = -1.25;
    model.leftForearm.rotation.x = -0.85;
    model.jaw.rotation.x = 0.15;
  } else if (pose === 'crate_crouch') {
    model.pelvis.position.y -= 0.28;
    model.torso.rotation.x = 0.46;
    model.head.rotation.x = -0.38;
    model.leftThigh.rotation.x = -0.78;
    model.leftCalf.rotation.x = 1.42;
    model.rightThigh.rotation.x = -0.68;
    model.rightCalf.rotation.x = 1.28;
    model.leftUpperArm.rotation.x = -0.55;
    model.rightUpperArm.rotation.x = -0.65;
  } else if (pose === 'slumped_suit') {
    model.pelvis.position.y -= 0.06;
    model.torso.rotation.x = 0.22 + breath * 0.4;
    model.head.rotation.z = -0.30;
    model.head.rotation.x = 0.18;
    model.jaw.rotation.x = 0.28;
    model.leftUpperArm.rotation.z = 0.12;
    model.rightUpperArm.rotation.z = -0.14;
    model.leftThigh.rotation.x = -0.12;
    model.leftCalf.rotation.x = 0.22;
  } else if (pose === 'phone_walk') {
    const stride = Math.sin(t * 3.8);
    model.torso.rotation.x = 0.16;
    model.neck.rotation.x = 0.24;
    model.leftThigh.rotation.x = stride * 0.36;
    model.rightThigh.rotation.x = -stride * 0.36;
    model.leftCalf.rotation.x = Math.max(0, -stride) * 0.45;
    model.rightCalf.rotation.x = Math.max(0, stride) * 0.45;
    model.rightUpperArm.rotation.x = -0.78;
    model.rightForearm.rotation.x = -0.62;
  } else if (pose === 'jumpscare_lunge') {
    model.torso.rotation.x = 0.32;
    model.head.rotation.z = Math.sin(t * 34) * 0.22;
    model.head.rotation.y = Math.cos(t * 29) * 0.12;
    model.jaw.rotation.x = 0.42 + Math.abs(Math.sin(t * 42)) * 0.36;
    model.leftUpperArm.rotation.x = -1.42;
    model.rightUpperArm.rotation.x = -1.42;
    model.leftUpperArm.rotation.z = -0.35;
    model.rightUpperArm.rotation.z = 0.35;
    model.leftForearm.rotation.x = -0.45;
    model.rightForearm.rotation.x = -0.45;
  } else {
    model.torso.rotation.x = 0.05 + breath;
    if (model.phone) {
      model.neck.rotation.x = 0.20;
      model.head.rotation.z = 0.12;
      model.rightUpperArm.rotation.x = -0.62;
      model.rightForearm.rotation.x = -1.12;
    }
  }
}
