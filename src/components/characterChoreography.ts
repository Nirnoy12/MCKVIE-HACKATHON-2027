import * as THREE from 'three';

const { smoothstep: ss, lerp, clamp } = THREE.MathUtils;
const sin = Math.sin;
const cos = Math.cos;

export type V3 = [number, number, number];

export interface ActorOverride {
  blend: number;
  sit: number;
  lean: number;
  nod: number;
  tilt: number;
  bounce: number;
  l: V3;
  r: V3;
  legL: number;
  legR: number;
  kneeL: number;
  kneeR: number;
  eyes: string;
  mouth: number;
}

export interface SaberRig {
  group: THREE.Group;
  update: (
    p: number,
    handMid: THREE.Vector3,
    textTopY: number,
    textBotY: number,
    rigY: number,
  ) => void;
}

export interface WristDeviceRig {
  group: THREE.Group;
  update: (
    p: number,
    seamP: number,
    whyJoinP: number,
    ctaApproachP: number,
    rigX: number,
    rigY: number,
    rigScale: number,
    wristWorld: THREE.Vector3,
  ) => void;
}

export interface RopeRig {
  group: THREE.Group;
  update: (
    p: number,
    h: number,
    rigY: number,
    rigScale: number,
    ropeX: number,
    handWorld: THREE.Vector3,
    timelineAttachX: number,
    timelineTopY: number,
  ) => void;
}

function lerpV3(a: V3, b: V3, t: number): V3 {
  return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
}

/**
 * Builds a double-bladed lightsaber-style emitter device.
 * One blade projects upward and one downward from the hilt, spanning the full
 * height of the hero text block so the character places it between himself
 * and the text to push the text out of frame.
 */
export function createSaberRig(): SaberRig {
  const group = new THREE.Group();

  const hiltMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.3, metalness: 0.78 });
  const copperMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.28, metalness: 0.65 });
  const switchMat = new THREE.MeshBasicMaterial({ color: 0x00e5ff });

  const coreMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const sheathMat = new THREE.MeshBasicMaterial({ color: 0x06b6d4, transparent: true, opacity: 0.78 });
  const auraMat = new THREE.MeshBasicMaterial({
    color: 0x2563eb,
    transparent: true,
    opacity: 0.26,
    depthWrite: false,
  });

  // Central double-ended hilt
  const hilt = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(6.5, 6.5, 58, 16), hiltMat);
  const collarTop = new THREE.Mesh(new THREE.CylinderGeometry(8.8, 7, 13, 16), copperMat);
  collarTop.position.y = 26;
  const collarBot = new THREE.Mesh(new THREE.CylinderGeometry(7, 8.8, 13, 16), copperMat);
  collarBot.position.y = -26;
  const ringMid = new THREE.Mesh(new THREE.CylinderGeometry(7.6, 7.6, 10, 16), copperMat);
  const btn = new THREE.Mesh(new THREE.BoxGeometry(5, 8, 5), switchMat);
  btn.position.set(0, 4, 6.5);
  hilt.add(body, collarTop, collarBot, ringMid, btn);
  group.add(hilt);

  const makeBlade = () => {
    const bGroup = new THREE.Group();
    const core = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 2.8, 1, 12), coreMat);
    const sheath = new THREE.Mesh(new THREE.CylinderGeometry(8.8, 7.6, 1, 14), sheathMat);
    const aura = new THREE.Mesh(new THREE.CylinderGeometry(18, 15, 1, 14), auraMat);
    const tip = new THREE.Mesh(new THREE.SphereGeometry(4.2, 12, 10), coreMat);
    bGroup.add(aura, sheath, core, tip);
    group.add(bGroup);
    return { bGroup, core, sheath, aura, tip };
  };

  const bladeTop = makeBlade();
  const bladeBot = makeBlade();

  const update = (
    p: number,
    handMid: THREE.Vector3,
    textTopY: number,
    textBotY: number,
    rigY: number,
  ) => {
    const drawIn = ss(p, 0.145, 0.185);
    const stowOut = ss(p, 0.415, 0.455);
    const deviceVis = drawIn * (1 - stowOut);

    group.visible = deviceVis > 0.01;
    if (!group.visible) return;

    // Ignite both top and bottom blades (0.185 -> 0.235) and extinguish before stowing (0.40 -> 0.435)
    const ignite = ss(p, 0.185, 0.235) * (1 - ss(p, 0.40, 0.435));

    // Tilt from diagonal draw angle (-0.55 rad) to strictly vertical (0 rad) between self and text
    const placeVertical = ss(p, 0.17, 0.22);
    group.rotation.z = lerp(-0.55, 0, placeVertical);
    group.scale.setScalar(0.35 + 0.65 * deviceVis);

    // Position saber hilt in front of character's hands (between him and the text on -X)
    const hiltX = handMid.x - 10 * placeVertical;
    const hiltY = handMid.y;
    group.position.set(hiltX, hiltY, 45);

    // Blade lengths: extend both upward & downward to cover the full vertical span of the Hero text
    const rawTopLen = Math.max(120, textTopY - hiltY + 18);
    const rawBotLen = Math.max(100, Math.min(hiltY - Math.max(18, rigY - 12), Math.max(hiltY - textBotY + 18, rawTopLen * 0.72)));

    const curTopLen = rawTopLen * ignite;
    const curBotLen = rawBotLen * ignite;

    const setBlade = (b: ReturnType<typeof makeBlade>, dir: 1 | -1, len: number) => {
      b.bGroup.visible = len > 3;
      if (!b.bGroup.visible) return;
      const offsetY = dir * (31 + len * 0.5);
      b.core.position.y = offsetY;
      b.core.scale.set(1, len, 1);
      b.sheath.position.y = offsetY;
      b.sheath.scale.set(1, len, 1);
      b.aura.position.y = offsetY;
      b.aura.scale.set(1, len + 12, 1);
      b.tip.position.y = dir * (31 + len);
    };

    setBlade(bladeTop, 1, curTopLen);
    setBlade(bladeBot, -1, curBotLen);
  };

  return { group, update };
}

/**
 * Builds the 3D Wrist Shrinker Device + expanding holographic shrink rings
 * activated at the end of the Hero section before dropping into Why Join.
 */
export function createWristDeviceRig(): WristDeviceRig {
  const group = new THREE.Group();

  const bandMat = new THREE.MeshStandardMaterial({ color: 0x3b3532, roughness: 0.35, metalness: 0.72 });
  const gemMat = new THREE.MeshBasicMaterial({ color: 0x00e5ff });
  const ringMat1 = new THREE.MeshBasicMaterial({ color: 0x00e5ff, transparent: true, opacity: 0.85 });
  const ringMat2 = new THREE.MeshBasicMaterial({ color: 0xf7a81b, transparent: true, opacity: 0.75 });

  const band = new THREE.Group();
  const cuff = new THREE.Mesh(new THREE.TorusGeometry(9, 3.2, 10, 20), bandMat);
  const gem = new THREE.Mesh(new THREE.SphereGeometry(5.5, 12, 10), gemMat);
  gem.position.z = 7;
  band.add(cuff, gem);
  group.add(band);

  const pulse1 = new THREE.Mesh(new THREE.TorusGeometry(1, 0.045, 10, 36), ringMat1);
  pulse1.rotation.x = Math.PI / 2 - 0.16;
  const pulse2 = new THREE.Mesh(new THREE.TorusGeometry(1, 0.04, 10, 36), ringMat2);
  pulse2.rotation.x = Math.PI / 2 - 0.16;
  group.add(pulse1, pulse2);

  const update = (
    p: number,
    seamP: number,
    whyJoinP: number,
    ctaApproachP: number,
    rigX: number,
    rigY: number,
    rigScale: number,
    wristWorld: THREE.Vector3,
  ) => {
    const inHeroEnd = seamP <= 0.002 && whyJoinP <= 0.002 && ctaApproachP <= 0.002;
    const deviceVis = inHeroEnd ? ss(p, 0.90, 0.93) * (1 - ss(p, 0.985, 1.0)) : 0;
    const pulsePhase = inHeroEnd ? ss(p, 0.935, 0.995) : 0;

    group.visible = deviceVis > 0.01 || (pulsePhase > 0.01 && pulsePhase < 0.99);
    if (!group.visible) return;

    band.visible = deviceVis > 0.01;
    band.position.set(wristWorld.x, wristWorld.y, 46);
    band.scale.setScalar(0.6 + 0.4 * deviceVis);

    const pulseActive = pulsePhase > 0.01 && pulsePhase < 0.99;
    pulse1.visible = pulseActive;
    pulse2.visible = pulseActive;
    if (pulseActive) {
      const r1 = rigScale * lerp(0.9, 0.15, pulsePhase);
      const y1 = rigY + rigScale * lerp(1.7, 0.1, pulsePhase);
      pulse1.position.set(rigX, y1, 40);
      pulse1.scale.setScalar(Math.max(10, r1));
      ringMat1.opacity = sin(pulsePhase * Math.PI) * 0.85;

      const p2 = clamp((pulsePhase - 0.12) / 0.88, 0, 1);
      const r2 = rigScale * lerp(1.05, 0.25, p2);
      const y2 = rigY + rigScale * lerp(0.2, 1.5, p2);
      pulse2.position.set(rigX, y2, 40);
      pulse2.scale.setScalar(Math.max(10, r2));
      ringMat2.opacity = sin(p2 * Math.PI) * 0.75;
    }
  };

  return { group, update };
}

/**
 * Builds the 3D overhead pulley rail, spinning sheaves, knotted vertical pull rope
 * with an exact 1:1 pull-to-rope stroke ratio across two pulls, and hoist cable
 * connected to the descending Event Timeline.
 */
export function createRopeRig(): RopeRig {
  const group = new THREE.Group();

  const ropeMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.45, metalness: 0.45 });
  const cableMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.35, metalness: 0.55 });
  const metalMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.3, metalness: 0.75 });
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0x06b6d4,
    roughness: 0.25,
    metalness: 0.6,
    emissive: 0x0284c7,
    emissiveIntensity: 0.3,
  });

  // Overhead horizontal rail bar
  const rail = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.2, 1, 12), metalMat);
  rail.rotation.z = Math.PI / 2;
  group.add(rail);

  const makePulley = () => {
    const pGroup = new THREE.Group();
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(16, 4.2, 12, 24), metalMat);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(6, 6, 9, 16), brassMat);
    hub.rotation.x = Math.PI / 2;
    const spoke = new THREE.Mesh(new THREE.BoxGeometry(28, 3.5, 4), brassMat);
    const bracket = new THREE.Mesh(new THREE.BoxGeometry(10, 26, 10), metalMat);
    bracket.position.y = 14;
    pGroup.add(wheel, hub, spoke, bracket);
    group.add(pGroup);
    return { pGroup, wheel, spoke };
  };

  const pulleyR = makePulley();
  const pulleyL = makePulley();

  // Horizontal tensioned cable between pulleys
  const topCable = new THREE.Mesh(new THREE.CylinderGeometry(3, 3, 1, 10), cableMat);
  topCable.rotation.z = Math.PI / 2;
  group.add(topCable);

  // Vertical knotted pull rope down past the character's hands
  const pullRope = new THREE.Mesh(new THREE.CylinderGeometry(4.8, 4.8, 1, 14), ropeMat);
  group.add(pullRope);

  // Rope knots spaced at exact pull-stroke intervals so Knot 0 -> Pull 1, Knot 1 -> Pull 2
  const knotOffsets = [-4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6];
  const knots = knotOffsets.map(() => {
    const k = new THREE.Mesh(new THREE.SphereGeometry(8.5, 14, 12), brassMat);
    group.add(k);
    return k;
  });

  // Bottom end weight / brass loop of the pull rope
  const endRing = new THREE.Mesh(new THREE.TorusGeometry(12, 3.8, 10, 24), metalMat);
  endRing.rotation.y = Math.PI / 3;
  group.add(endRing);

  // Hoist rope going down from left pulley to Event Timeline shackle
  const liftCable = new THREE.Mesh(new THREE.CylinderGeometry(3.8, 3.8, 1, 12), ropeMat);
  const shackle = new THREE.Mesh(new THREE.TorusGeometry(9, 3.2, 10, 20), brassMat);
  group.add(liftCable, shackle);

  const update = (
    p: number,
    h: number,
    rigY: number,
    rigScale: number,
    ropeX: number,
    handWorld: THREE.Vector3,
    timelineAttachX: number,
    timelineTopY: number,
  ) => {
    const enter = ss(p, 0.53, 0.60);
    const exit = ss(p, 0.88, 0.95);
    const vis = enter * (1 - exit);

    group.visible = vis > 0.01;
    if (!group.visible) return;

    // Pulley rail drops smoothly from behind navbar (h + 44) to h - 82 (clear of navbar), then retracts
    const pulleyY = lerp(h + 44, h - 82, vis);

    const strokePx = 0.68 * rigScale * cos(0.16);
    const startHandY = rigY + rigScale * (1.56 * cos(0.16) - 0.32 * cos(-1.32) * sin(0.16));

    // Exact 1:1 rope travel across Pull #1 (0.62->0.70) and Pull #2 (0.76->0.85)
    const pull1 = ss(p, 0.62, 0.70);
    const pull2 = ss(p, 0.76, 0.85);
    const ropeTravel = (pull1 + pull2) * strokePx;

    const gripActive = ss(p, 0.59, 0.62) * (1 - ss(p, 0.86, 0.90));
    const activeRopeX = lerp(ropeX, handWorld.x, gripActive);

    const startTailY = startHandY - 36;
    const pulledTailY = Math.max(rigY + 10, startTailY - ropeTravel);
    const enterTailY = lerp(pulleyY - 24, startTailY, ss(p, 0.55, 0.62));
    const exitTailY = lerp(pulledTailY, pulleyY - 18, ss(p, 0.87, 0.94));
    const ropeBottomY = p < 0.62 ? enterTailY : p < 0.87 ? pulledTailY : exitTailY;

    pulleyR.pGroup.position.set(activeRopeX, pulleyY, 35);
    pulleyL.pGroup.position.set(timelineAttachX, pulleyY, 35);

    const tlTravel = Math.max(0, pulleyY - Math.min(pulleyY, timelineTopY));
    const spinAngle = (ropeTravel + tlTravel * 0.5) * 0.04;
    pulleyR.wheel.rotation.z = spinAngle;
    pulleyR.spoke.rotation.z = spinAngle;
    pulleyL.wheel.rotation.z = spinAngle;
    pulleyL.spoke.rotation.z = spinAngle;

    const span = Math.max(20, Math.abs(activeRopeX - timelineAttachX));
    const midX = (activeRopeX + timelineAttachX) * 0.5;
    rail.position.set(midX, pulleyY + 24, 30);
    rail.scale.set(1, span + 64, 1);

    topCable.position.set(midX, pulleyY + 14, 36);
    topCable.scale.set(1, span, 1);

    const ropeLen = Math.max(8, pulleyY - ropeBottomY);
    pullRope.position.set(activeRopeX, (pulleyY + ropeBottomY) * 0.5, 40);
    pullRope.scale.set(1, ropeLen, 1);

    endRing.position.set(activeRopeX, ropeBottomY - 10, 42);
    endRing.visible = ropeLen > 24;

    knots.forEach((knot, i) => {
      const ky = startHandY + knotOffsets[i] * strokePx - ropeTravel;
      knot.visible = ky <= pulleyY - 14 && ky >= ropeBottomY + 6;
      if (knot.visible) {
        knot.position.set(activeRopeX, ky, 43);
      }
    });

    const cableBottom = clamp(timelineTopY, 0, pulleyY);
    const liftLen = Math.max(0, pulleyY - cableBottom);
    liftCable.visible = liftLen > 4 && p < 0.94;
    shackle.visible = liftCable.visible;
    if (liftCable.visible) {
      liftCable.position.set(timelineAttachX, (pulleyY + cableBottom) * 0.5, 36);
      liftCable.scale.set(1, liftLen, 1);
      shackle.position.set(timelineAttachX, cableBottom, 38);
    }
  };

  return { group, update };
}

export interface ChoreographyParams {
  p: number;
  hr: DOMRect;
  ar: DOMRect;
  textRightX: number;
  baseTextRightX: number;
  rigScale: number;
}

export interface ChoreographyFrame {
  rigX: number;
  rigY: number;
  rigScale: number;
  bodyYaw: number;
  deskProgress: number;
  ropeX: number;
  actorOverride: ActorOverride;
}

/**
 * Pure C1-continuous scroll-driven choreography mapping p in [0, 1]:
 *  0.00 -> 0.09 : Stand up smoothly from coding desk
 *  0.08 -> 0.16 : Walk smoothly to text staging spot
 *  0.15 -> 0.19 : Draw double-bladed saber device
 *  0.19 -> 0.24 : Ignite both blades spanning full text height & place between self and text
 *  0.24 -> 0.42 : Push the glowing saber to push the text out of the left frame
 *  0.41 -> 0.45 : Power down & stow device
 *  0.44 -> 0.58 : Walk smoothly back & turn sideways facing left (-1.32 rad)
 *  0.57 -> 0.62 : Reach up sideways & grip Knot 0
 *  0.62 -> 0.70 : Rope Pull #1 downward (Timeline descends 50%)
 *  0.70 -> 0.76 : Slide hands up rope to Knot 1 (Timeline holds steady at 50%)
 *  0.76 -> 0.85 : Rope Pull #2 downward (Timeline descends remaining 50% -> 100%)
 *  0.86 -> 0.95 : Release rope, turn 3/4 forward & present the landed timeline
 */
export function evaluateChoreography({
  p,
  hr,
  ar,
  textRightX,
  baseTextRightX,
  rigScale,
}: ChoreographyParams): ChoreographyFrame {
  const anchorX = ar.left - hr.left + ar.width * 0.5;
  const anchorY = hr.bottom - ar.bottom + ar.height * 0.04;
  const timelineCharX = ar.left - hr.left + ar.width * 0.56;

  // Smooth blend from interactive pet mode into scroll choreography
  const scrollBlend = ss(p, 0.005, 0.06);

  // Phase 1: Stand up from desk (0.01 -> 0.09)
  const standProgress = ss(p, 0.01, 0.09);
  const deskProgress = ss(p, 0.01, 0.085);
  const sitStand = 1 - standProgress;
  const standLean = sin(standProgress * Math.PI) * 0.22;

  // Phase 2: Walk to text (0.08 -> 0.16), draw & ignite saber (0.15 -> 0.24), push text out (0.24 -> 0.42)
  // Extra 22px clearance in front of hands for the vertical saber placed between him and the text
  const handReachPx = rigScale * 0.46 + 22;
  const textStartTargetX = baseTextRightX + handReachPx;
  const livePushTargetX = Math.max(rigScale * 0.38, textRightX + handReachPx);

  const walkToText = ss(p, 0.08, 0.16);
  const engagePush = ss(p, 0.22, 0.255);
  const walkBack = ss(p, 0.44, 0.58);

  const xPhase12 = lerp(anchorX, textStartTargetX, walkToText);
  const xPhase2Push = lerp(xPhase12, livePushTargetX, engagePush);
  const rigX = lerp(xPhase2Push, timelineCharX, walkBack);

  const scaleFactor =
    1 -
    0.06 * ss(p, 0.46, 0.90) -
    0.52 * ss(p, 0.94, 0.995); // Shrinks via wrist device (0.94 -> 0.995) down to 0.42x!
  const finalScale = rigScale * scaleFactor;

  // Orientation: turns left to draw/push (-1.48), turns right to walk back (+0.82),
  // turns sideways facing left (-1.32) for both rope pulls, then 3/4 forward (-0.52) after release
  const pullYaw = -1.32;
  const presentWeight = ss(p, 0.87, 0.915) * (1 - ss(p, 0.915, 0.945));
  const wristUseWeight = ss(p, 0.905, 0.94);
  const bodyYaw =
    -0.15 -
    1.33 * ss(p, 0.05, 0.15) +
    2.30 * ss(p, 0.44, 0.50) -
    2.14 * ss(p, 0.52, 0.59) +
    0.80 * ss(p, 0.87, 0.93);

  // Smooth bell envelopes for walking steps
  const walkToBell = sin(walkToText * Math.PI);
  const walkToCycle = (p - 0.08) * 86;

  // Saber draw/place (0.145 -> 0.24) + push (0.24 -> 0.42) + stow (0.415 -> 0.455)
  const drawSaber = ss(p, 0.145, 0.185) * (1 - ss(p, 0.19, 0.23));
  const holdSaberWeight = ss(p, 0.16, 0.21) * (1 - ss(p, 0.415, 0.455));
  const pushWeight = ss(p, 0.225, 0.26) * (1 - ss(p, 0.405, 0.44));
  const pushCycle = (p - 0.24) * 82;

  const walkBackBell = sin(walkBack * Math.PI);
  const walkBackCycle = (p - 0.44) * 76;

  // Phase 3: Two sideways rope pulls matching timeline 50% + 50%
  const reachUp = ss(p, 0.57, 0.62);
  const pull1 = ss(p, 0.62, 0.70);
  const regripUp = ss(p, 0.70, 0.76);
  const pull2 = ss(p, 0.76, 0.85);
  const release = ss(p, 0.86, 0.94);
  const ropeGripWeight = reachUp * (1 - release);

  const pullEffort = clamp(pull1 - 0.80 * regripUp + 0.90 * pull2, 0, 1) * (1 - release);
  const pullSit = 0.34 * pullEffort;
  const pullLean = -0.24 * pullEffort;

  const sit = clamp(sitStand + pullSit, 0, 1);
  const lean = standLean + 0.26 * pushWeight + pullLean;

  // Continuous layered arm poses
  let armL: V3 = [0.42, 0.62, 0.02];
  let armR: V3 = [-0.42, 0.62, 0.02];

  // 1) Walk to text arm swing
  if (walkToBell > 0.001) {
    const sw = sin(walkToCycle) * 0.16;
    armL = lerpV3(armL, [0.38, 0.68 + sw, 0.12 + sw], walkToBell);
    armR = lerpV3(armR, [-0.38, 0.68 - sw, 0.12 - sw], walkToBell);
  }

  // 2a) Draw saber from hip
  if (drawSaber > 0.001) {
    armL = lerpV3(armL, [0.28, 0.74, 0.16], drawSaber);
    armR = lerpV3(armR, [-0.18, 0.76, 0.24], drawSaber);
  }

  // 2b) Hold double-bladed saber vertically in front & push it into the text
  if (holdSaberWeight > 0.001) {
    const strain = sin(pushCycle * 2) * 0.02 * pushWeight;
    const saberZ = lerp(0.38, 0.50, pushWeight);
    armL = lerpV3(armL, [0.08, 1.12 + strain, saberZ], holdSaberWeight);
    armR = lerpV3(armR, [-0.08, 0.98 - strain, saberZ], holdSaberWeight);
  }

  // 3) Slow walk back arm swing
  if (walkBackBell > 0.001) {
    const sw = sin(walkBackCycle) * 0.18;
    const wbWeight = walkBackBell * (1 - reachUp);
    armL = lerpV3(armL, [0.38, 0.68 + sw, 0.1 + sw], wbWeight);
    armR = lerpV3(armR, [-0.38, 0.68 - sw, 0.1 - sw], wbWeight);
  }

  // 4) Sideways two-pull rope motion with exact inverse lean/sit compensation
  const ropeZBody = 0.32;
  if (ropeGripWeight > 0.001) {
    const targetWorldY = 1.56 - 0.68 * pull1 + 0.68 * regripUp - 0.68 * pull2;
    const dy = targetWorldY - (0.80 - 0.24 * sit);
    const dz = ropeZBody;
    const cL = cos(lean);
    const sL = sin(lean);
    const handY = 0.80 + dy * cL + dz * sL;
    const handZ = -dy * sL + dz * cL;

    armL = lerpV3(armL, [0.06, handY + 0.04, handZ], ropeGripWeight);
    armR = lerpV3(armR, [-0.06, handY - 0.04, handZ], ropeGripWeight);
  }

  // 5) Present / wave proudly beside landed Event Timeline
  if (presentWeight > 0.001) {
    armL = lerpV3(armL, [0.42, 0.72, 0.12], presentWeight);
    armR = lerpV3(armR, [-0.48, 1.44, 0.20], presentWeight);
  }

  // 6) Raise left wrist & tap wrist shrinker device before dropping to Why Join (0.905 -> 1.00)
  if (wristUseWeight > 0.001) {
    const tapPulse = sin(ss(p, 0.925, 0.965) * Math.PI);
    armL = lerpV3(armL, [0.16, 1.16, 0.34], wristUseWeight);
    armR = lerpV3(armR, [-0.04, 1.18 + 0.06 * tapPulse, 0.38], wristUseWeight);
  }

  // Continuous leg stride & knee bend
  const walkLegs = sin(walkToCycle) * 0.46 * walkToBell + sin(walkBackCycle) * 0.50 * walkBackBell;
  const pushLegs = sin(pushCycle) * 0.54 * pushWeight;
  const legL = walkLegs + pushLegs;
  const legR = -(walkLegs + pushLegs);

  const kneeL = Math.abs(legL) * 0.42;
  const kneeR = Math.abs(legR) * 0.42;

  const bounce =
    Math.abs(sin(walkToCycle)) * 0.038 * walkToBell +
    Math.abs(sin(pushCycle)) * 0.03 * pushWeight +
    Math.abs(sin(walkBackCycle)) * 0.042 * walkBackBell;

  const nod =
    -0.12 * holdSaberWeight +
    (-0.34 * reachUp + 0.42 * pullEffort) * (1 - release) -
    0.08 * presentWeight +
    0.22 * wristUseWeight;
  const tilt = 0.05 * sin(pushCycle) * pushWeight - 0.07 * presentWeight + 0.12 * wristUseWeight;

  // Expressive face synced smoothly
  let eyes = '';
  let mouth = 0;
  if (holdSaberWeight > 0.35) {
    eyes = pushWeight > 0.35 ? '>' : 'O';
    mouth = pushWeight > 0.35 ? 0.45 : 0.25;
  } else if (ropeGripWeight > 0.35) {
    eyes = pullEffort > 0.35 ? '>' : 'O';
    mouth = pullEffort > 0.35 ? 0.65 : 0.28;
  } else if (wristUseWeight > 0.35) {
    eyes = 'O';
    mouth = 0.45;
  } else if (presentWeight > 0.45) {
    eyes = '^';
    mouth = 0.85;
  }

  const ropeX = timelineCharX + finalScale * ropeZBody * sin(pullYaw);

  return {
    rigX,
    rigY: anchorY,
    rigScale: finalScale,
    bodyYaw,
    deskProgress,
    ropeX,
    actorOverride: {
      blend: scrollBlend,
      sit,
      lean,
      nod,
      tilt,
      bounce,
      l: armL,
      r: armR,
      legL,
      legR,
      kneeL,
      kneeR,
      eyes,
      mouth,
    },
  };
}
