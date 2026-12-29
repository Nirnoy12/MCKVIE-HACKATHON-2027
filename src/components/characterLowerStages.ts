import * as THREE from 'three';
import type { ChoreographyFrame, V3 } from './characterChoreography';

const { smoothstep: ss, lerp, clamp } = THREE.MathUtils;
const sin = Math.sin;

function lerpV3(a: V3, b: V3, t: number): V3 {
  return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
}

export interface LowerStageParams {
  heroP: number;
  seamP: number;
  whyJoinP: number;
  ctaApproachP: number;
  ctaP: number;
  ctaExitP: number;
  hr: DOMRect;
  ar: DOMRect;
  whyJoinRect: DOMRect | null;
  card0Rect: DOMRect | null;
  card1Rect: DOMRect | null;
  finalCardRect: DOMRect | null;
  registerBtnRect: DOMRect | null;
  baseScale: number;
}

/**
 * Computes character choreography across the lower Home sections:
 *  - Stage 2 & 3: Breaks the divider seam, smoothly falls directly onto Card 02
 *    over an extended scroll window, and stays there with gentle movement.
 *  - Stage 4: Giant character emerges from behind as a vague dark silhouette,
 *    solidifies as the card slowly appears, reads the card at an angle, and
 *    ends holding the card's right edge with one hand while pointing down over
 *    the top-left edge with the other hand.
 */
export function evaluateLowerStages(params: LowerStageParams): ChoreographyFrame | null {
  const {
    seamP,
    whyJoinP,
    ctaApproachP,
    ctaP,
    ctaExitP,
    hr,
    ar,
    whyJoinRect,
    card1Rect,
    finalCardRect,
    baseScale,
  } = params;

  const miniScale = baseScale * 0.42;
  const timelineCharX = ar.left - hr.left + ar.width * 0.56;
  const heroEndY = hr.bottom - ar.bottom + ar.height * 0.04;

  // STAGE 4: Giant silhouette rising from behind -> reading & holding/pointing card like reference image
  if (ctaApproachP > 0.002 || ctaP > 0.002) {
    const giantReveal = ss(ctaApproachP, 0.14, 0.98);

    const cardCenterX = finalCardRect
      ? finalCardRect.left - hr.left + finalCardRect.width * 0.5
      : hr.width * 0.5;
    const cardTopY = finalCardRect
      ? hr.bottom - finalCardRect.top
      : hr.height * 0.62;
    const cardHalfW = finalCardRect ? finalCardRect.width * 0.5 : 290;
    const cardH = finalCardRect ? finalCardRect.height : 320;

    // Early approach (0..0.15): keep miniature character riding Card 02 smoothly upward
    if (ctaApproachP < 0.16 && ctaP <= 0.001 && card1Rect) {
      const c1X = card1Rect.left - hr.left + card1Rect.width * 0.55;
      const c1Y = hr.bottom - card1Rect.top;
      return {
        rigX: c1X,
        rigY: c1Y,
        rigScale: miniScale,
        bodyYaw: -0.22,
        deskProgress: 1,
        ropeX: timelineCharX,
        actorOverride: {
          blend: 1,
          sit: 0,
          lean: 0,
          nod: -0.04,
          tilt: 0,
          bounce: 0,
          l: [0.42, 0.65, 0.05],
          r: [-0.46, 1.38, 0.16],
          legL: 0,
          legR: 0,
          kneeL: 0,
          kneeR: 0,
          eyes: '^',
          mouth: 0.7,
        },
      };
    }

    // Giant character proportion so shoulders frame top of card and hooded head towers cleanly below navbar
    const giantTargetScale = Math.min(hr.height * 0.44, baseScale * 1.88);
    const giantScale = lerp(baseScale * 0.72, giantTargetScale, giantReveal);

    const standY = cardTopY - giantTargetScale * 1.18 + ctaExitP * hr.height;
    const startY = standY - giantTargetScale * 0.72;
    const approachStep = ctaApproachP * 20;
    const walkAmp = sin(giantReveal * Math.PI);
    const giantY = lerp(startY, standY, giantReveal) + Math.abs(sin(approachStep)) * 8 * walkAmp;

    // Stands slightly to the right of card center at a subtle angle, matching reference framing
    const angledRigX = cardCenterX + 42;
    const rigX = lerp(cardCenterX + 12, angledRigX, ss(ctaApproachP, 0.3, 1.0));

    // Pinned phases inside Ready to Join the Hunt (ctaP: 0 -> 1):
    // 0.00 -> 0.22 : Card slowly appears while giant solidifies from silhouette
    // 0.22 -> 0.44 : Left hand grips right edge of card; head tilts to read
    // 0.44 -> 0.66 : Reads the card carefully (goggles & head scan)
    // 0.66 -> 1.00 : Right arm arches over top-left edge pointing down at card/Register,
    //                left hand grips right edge — matching the reference pose!
    const grabCard = ss(ctaP, 0.18, 0.42);
    const readPhase = ss(ctaP, 0.42, 0.66);
    const pointPhase = ss(ctaP, 0.64, 0.86);

    const readBell = sin(readPhase * Math.PI);
    const readScanYaw = sin(readPhase * Math.PI * 2.1) * 0.12 * readBell;
    const bodyYaw = lerp(-0.18, -0.14, pointPhase) + readScanYaw;

    // Solve exact local arm targets pointing to the card's right edge & top-left edge
    const rightEdgeLocalX = clamp((cardCenterX + cardHalfW - 6 - rigX) / giantScale, 0.42, 0.72);
    const rightEdgeLocalY = clamp((cardTopY - cardH * 0.52 - giantY) / giantScale, 0.72, 1.08);

    const topLeftLocalX = clamp((cardCenterX - cardHalfW * 0.54 - rigX) / giantScale, -0.68, -0.32);
    const topLeftLocalY = clamp((cardTopY - 4 - giantY) / giantScale, 1.10, 1.38);

    let armL: V3 = [0.44, 0.72, 0.12];
    let armR: V3 = [-0.44, 0.72, 0.12];

    if (walkAmp > 0.01 && ctaP < 0.16) {
      const sw = sin(approachStep) * 0.15 * walkAmp;
      const loomWeight = walkAmp * (1 - grabCard);
      armL = lerpV3(armL, [0.48, 1.08 + sw, 0.28], loomWeight);
      armR = lerpV3(armR, [-0.48, 1.08 - sw, 0.28], loomWeight);
    }

    // Left hand grips the right edge of the card; right hand steadies left edge while reading
    if (grabCard > 0.001) {
      const gripL: V3 = [rightEdgeLocalX, rightEdgeLocalY, 0.28];
      const readR: V3 = [-rightEdgeLocalX * 0.85, rightEdgeLocalY + 0.08, 0.28];
      armL = lerpV3(armL, gripL, grabCard);
      armR = lerpV3(armR, readR, grabCard);
    }

    // Final reference pose: left hand holds right edge, right arm arches over top-left edge pointing down
    if (pointPhase > 0.001) {
      const holdL: V3 = [rightEdgeLocalX, rightEdgeLocalY, 0.28];
      const archPointR: V3 = [topLeftLocalX, topLeftLocalY, 0.34];
      armL = lerpV3(armL, holdL, pointPhase);
      armR = lerpV3(armR, archPointR, pointPhase);
    }

    const readNod = 0.16 * readBell + 0.12 * pointPhase + 0.08 * grabCard * (1 - pointPhase);
    const legSwing = sin(approachStep) * 0.36 * walkAmp * (1 - grabCard);

    return {
      rigX,
      rigY: giantY,
      rigScale: giantScale,
      bodyYaw,
      deskProgress: 1,
      ropeX: timelineCharX,
      actorOverride: {
        blend: 1,
        sit: 0.02,
        lean: 0.06 * readBell + 0.04 * pointPhase,
        nod: readNod,
        tilt: 0.06 * readBell + 0.04 * pointPhase,
        bounce: 0,
        l: armL,
        r: armR,
        legL: legSwing,
        legR: -legSwing,
        kneeL: Math.abs(legSwing) * 0.35,
        kneeR: Math.abs(legSwing) * 0.35,
        eyes: 'O',
        mouth: pointPhase > 0.35 || readBell > 0.25 ? 0.52 : 0.3,
      },
    };
  }

  // STAGE 2 & 3: Smooth extended fall from Hero divider directly onto Card 02 below
  if (seamP > 0.002 || whyJoinP > 0.002) {
    const seamLineY = whyJoinRect ? hr.bottom - whyJoinRect.top : hr.height * 0.5;
    const c1TargetX = card1Rect
      ? card1Rect.left - hr.left + card1Rect.width * 0.55
      : hr.width * 0.65;
    const c1TopY = card1Rect ? hr.bottom - card1Rect.top : hr.height * 0.44;

    const fallU =
      whyJoinP > 0.001
        ? 0.46 + clamp(whyJoinP / 0.42, 0, 1) * 0.54
        : clamp((seamP - 0.36) / 0.64, 0, 1) * 0.46;

    const settleOnLine = ss(seamP, 0.0, 0.18);
    const stompPhase =
      whyJoinP <= 0.001
        ? ss(seamP, 0.16, 0.28) * (1 - ss(seamP, 0.28, 0.38))
        : 0;

    const jumpProgress = ss(fallU, 0.0, 1.0);
    const startY = lerp(heroEndY, seamLineY, settleOnLine);
    const arcY = 4 * jumpProgress * (1 - jumpProgress) * 110;
    const rigY = lerp(startY, c1TopY, jumpProgress) + arcY;
    const rigX = lerp(timelineCharX, c1TargetX, jumpProgress);

    const midAir = sin(jumpProgress * Math.PI);
    const landSquish = ss(whyJoinP, 0.38, 0.43) * (1 - ss(whyJoinP, 0.43, 0.50));

    const landedWeight = ss(whyJoinP, 0.42, 0.52);
    const idleCycle = (whyJoinP - 0.42) * 28;
    const idleBounce = Math.abs(sin(idleCycle)) * 0.03 * landedWeight;
    const idleSit = (0.06 + 0.06 * (0.5 + 0.5 * sin(idleCycle * 2))) * landedWeight;

    const sit = clamp(0.42 * stompPhase + 0.36 * midAir + 0.34 * landSquish + idleSit, 0, 1);

    const bodyYaw =
      lerp(-0.52, -0.82, midAir) +
      0.30 * landedWeight +
      0.22 * sin(idleCycle) * landedWeight;

    let armL: V3 = [0.42, 0.68, 0.06];
    let armR: V3 = [-0.42, 0.68, 0.06];

    if (stompPhase > 0.01) {
      armL = lerpV3(armL, [0.46, 1.24, 0.14], stompPhase);
      armR = lerpV3(armR, [-0.46, 1.24, 0.14], stompPhase);
    }

    if (midAir > 0.01) {
      armL = lerpV3(armL, [0.48, 1.50, 0.10], midAir);
      armR = lerpV3(armR, [-0.48, 1.50, 0.10], midAir);
    }

    if (landedWeight > 0.01) {
      const handWave = sin(idleCycle * 1.4) * 0.14;
      const gentleL: V3 = [0.40, 0.78 + handWave * 0.5, 0.14];
      const gentleR: V3 = [-0.46, 1.24 + handWave, 0.18];
      armL = lerpV3(armL, gentleL, landedWeight);
      armR = lerpV3(armR, gentleR, landedWeight);
    }

    const idleLegShift = sin(idleCycle) * 0.14 * landedWeight;
    const legL = 0.32 * midAir + idleLegShift;
    const legR = -0.32 * midAir - idleLegShift;
    const kneeL = 0.52 * midAir + Math.abs(idleLegShift) * 0.45;
    const kneeR = 0.52 * midAir + Math.abs(idleLegShift) * 0.45;

    return {
      rigX,
      rigY,
      rigScale: miniScale,
      bodyYaw,
      deskProgress: 1,
      ropeX: timelineCharX,
      actorOverride: {
        blend: 1,
        sit,
        lean: 0.22 * stompPhase + 0.14 * midAir + 0.04 * sin(idleCycle) * landedWeight,
        nod: 0.20 * stompPhase - 0.16 * midAir - 0.06 * sin(idleCycle * 1.5) * landedWeight,
        tilt: 0.08 * sin(idleCycle) * landedWeight,
        bounce: idleBounce,
        l: armL,
        r: armR,
        legL,
        legR,
        kneeL,
        kneeR,
        eyes: midAir > 0.2 ? 'O' : stompPhase > 0.2 ? '>' : '^',
        mouth: midAir > 0.2 ? 0.6 : 0.72,
      },
    };
  }

  return null;
}
