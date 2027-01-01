import * as THREE from 'three';

type V3 = [number, number, number];

type Joints = [parent: number, at: V3][];

// Where the bones sit. The order matches the joint numbers stored in each file.
/** mascot-full.glb, 2 units tall */
export const FULL: Joints = [
  [-1, [0, 0.67, 0]], // hips
  [0, [0, 0.8, 0]], // chest
  [1, [0, 1.2, -0.04]], // head
  [1, [0.33, 1.05, 0]], // left upper arm
  [3, [0.49, 0.86, 0.02]], // left forearm
  [1, [-0.33, 1.05, 0]], // right upper arm
  [5, [-0.49, 0.86, 0.02]], // right forearm
  [0, [0.17, 0.6, 0]], // left thigh
  [7, [0.18, 0.29, 0.02]], // left shin
  [0, [-0.17, 0.6, 0]], // right thigh
  [9, [-0.18, 0.29, 0.02]], // right shin
  [2, [0, 1.64, -0.06]], // hood tip
  // Three fingers curl together and leave the index finger pointing.
  [16, [0.655, 0.63, 0]], // left knuckles
  [12, [0.67, 0.575, 0]], // left finger joints
  [17, [-0.655, 0.63, 0]], // right knuckles
  [14, [-0.67, 0.575, 0]], // right finger joints
  [4, [0.513, 0.815, 0.021]], // left wrist
  [6, [-0.513, 0.815, 0.021]], // right wrist
];
/** mascot-half.glb: head and shoulders, its face level with the full mascot's */
export const HALF: Joints = [
  [-1, [0, 0.42, 0]],
  [0, [0, 0.5, 0]],
  [1, [0, 0.86, -0.06]],
];
/** Where the hands hang when the arms are at rest */
export const REST: V3 = [0.66, 0.53, 0.03];

export interface Pose {
  lean: number;
  nod: number;
  turnHead: number;
  tilt: number;
  bounce: number;
  /** Stretch upwards, 0 at rest */
  stretch?: number;
  /** Legs forward (positive) or back, in radians */
  legs?: [number, number];
  /** Bend of each knee in radians; left out, it follows the leg */
  knees?: [number, number];
  /** Hood tip, sideways */
  tip?: number;
  /** Where the hands reach, in the mascot's own space */
  left: V3;
  right: V3;
  /** How far each arm has settled into holding, 0 to 1 */
  fold?: [number, number];
  /** 0 open hand, 1 index finger out and the others curled */
  curl?: [number, number];
  /** Extra reach for pointing, as a share of the arm */
  longer?: [number, number];
  /** Upper body turn */
  twist?: number;
}

export interface Rig {
  toWorld: (joint: 'head' | 'chest', p: V3, out: THREE.Vector3) => THREE.Vector3;
  toChest: (p: THREE.Vector3) => THREE.Vector3;
  root: THREE.Object3D;
  group: THREE.Object3D;
  skins: THREE.Mesh[];
  pose: (p: Pose) => void;
  dispose: () => void;
}

/** Both hands out in front, holding something that floats between them. Left arm, then right. */
export const HOLD: { elbow: V3; hand: V3; roll: number; wrist: V3 }[] = [
  { elbow: [0.5, 0.76, 0.14], hand: [0.22, 0.84, 0.46], roll: -1.6, wrist: [0, 0, 0] },
  { elbow: [-0.5, 0.76, 0.14], hand: [-0.22, 0.84, 0.46], roll: 1.6, wrist: [0, 0, 0] },
];

export function createRig(source: THREE.Object3D, JOINTS: Joints): Rig {
  source.updateMatrixWorld(true);
  const group = new THREE.Group();
  const bones = JOINTS.map(() => new THREE.Bone());
  JOINTS.forEach(([parent, p], i) => {
    const from = parent < 0 ? [0, 0, 0] : JOINTS[parent][1];
    bones[i].position.set(p[0] - from[0], p[1] - from[1], p[2] - from[2]);
    (parent < 0 ? group : bones[parent]).add(bones[i]);
  });
  group.updateMatrixWorld(true);
  const skeleton = new THREE.Skeleton(bones);

  const skins: THREE.SkinnedMesh[] = [];
  source.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    const skin = new THREE.SkinnedMesh(o.geometry, o.material);
    // The file stores compact whole numbers; this transform turns them into units.
    o.matrixWorld.decompose(skin.position, skin.quaternion, skin.scale);
    skin.bind(skeleton, o.matrixWorld);
    skin.frustumCulled = false;
    skins.push(skin);
  });
  // The bones carry all movement, so the meshes stay outside the moving group.
  const root = new THREE.Group();
  root.add(group, ...skins);

  const arms = [3, 5].filter((joint) => JOINTS[joint]).map((joint, i) => {
    const shoulder = new THREE.Vector3(...JOINTS[joint][1]);
    const elbow = new THREE.Vector3(...JOINTS[joint + 1][1]);
    const wrist = new THREE.Vector3(...JOINTS[16 + i][1]);
    const side = Math.sign(shoulder.x);
    const rest = new THREE.Vector3(side * REST[0], REST[1], REST[2]);
    const cuff = wrist.distanceTo(elbow);
    const lower = bones[joint + 1];
    const palm = bones[16 + i];
    // These two are stretched along the arm, so their matrices are set by hand.
    lower.matrixAutoUpdate = palm.matrixAutoUpdate = false;
    return {
      joint,
      side,
      shoulder,
      lower,
      palm,
      offset: elbow.clone().sub(shoulder),
      wrist: wrist.clone().sub(elbow),
      cuff,
      upper: elbow.distanceTo(shoulder),
      fore: rest.distanceTo(elbow),
      restUpper: elbow.clone().sub(shoulder).normalize(),
      restFore: rest.clone().sub(elbow).normalize(),
      folded: HOLD[i],
    };
  });

  const dir = new THREE.Vector3();
  const pole = new THREE.Vector3();
  const elbow = new THREE.Vector3();
  const hand = new THREE.Vector3();
  const v = new THREE.Vector3();
  const q = new THREE.Quaternion();
  const roll = new THREE.Quaternion();
  const m = new THREE.Matrix4();
  const one = new THREE.Vector3(1, 1, 1);
  const euler = new THREE.Euler();

  /** Stretch by k along the unit vector d, leaving the thickness alone */
  const along = (out: THREE.Matrix4, d: THREE.Vector3, k: number) => {
    const [x, y, z] = [d.x, d.y, d.z];
    const n = k - 1;
    return out.set(1 + n * x * x, n * x * y, n * x * z, 0, n * x * y, 1 + n * y * y, n * y * z, 0, n * x * z, n * y * z, 1 + n * z * z, 0, 0, 0, 0, 1);
  };

  // Two-bone reach: bend the arm so its hand lands on the target. Holding, the elbow
  // and hand have fixed places, and the short cartoon arm lengthens to get there.
  const reach = (arm: (typeof arms)[number], to: V3, fold = 0, longer = 0) => {
    const reachUpper = arm.upper * (1 + longer);
    dir.set(...to).sub(arm.shoulder);
    const len = THREE.MathUtils.clamp(dir.length(), 0.12, reachUpper + arm.fore - 0.001);
    dir.normalize();
    const cos = THREE.MathUtils.clamp((reachUpper ** 2 + len ** 2 - arm.fore ** 2) / (2 * reachUpper * len), -1, 1);
    // Elbows point outward and slightly down.
    pole.set(arm.side, -0.55, -0.3);
    pole.addScaledVector(dir, -pole.dot(dir)).normalize();
    elbow
      .copy(arm.shoulder)
      .addScaledVector(dir, reachUpper * cos)
      .addScaledVector(pole, reachUpper * Math.sqrt(1 - cos * cos));
    hand.copy(arm.shoulder).addScaledVector(dir, len);
    const { folded } = arm;
    elbow.lerp(v.set(...folded.elbow), fold);
    hand.lerp(v.set(...folded.hand), fold);
    // In between, both swing out in front of the jacket.
    const swing = Math.sin(Math.PI * fold);
    elbow.z += 0.06 * swing;
    hand.z += 0.16 * swing;

    const upper = bones[arm.joint].quaternion;
    dir.copy(elbow).sub(arm.shoulder);
    const upperStretch = dir.length() / arm.upper;
    upper.setFromUnitVectors(arm.restUpper, dir.normalize());
    dir.copy(hand).sub(elbow);
    const cuffStretch = Math.max(0.5, (dir.length() - (arm.fore - arm.cuff)) / arm.cuff);
    q.setFromUnitVectors(arm.restFore, dir.normalize());
    if (fold) q.premultiply(roll.setFromAxisAngle(dir, folded.roll * fold));
    q.premultiply(roll.copy(upper).invert());
    arm.lower.matrix
      .compose(v.copy(arm.offset).multiplyScalar(upperStretch), q, one)
      .multiply(along(m, arm.restFore, cuffStretch));
    // The glove keeps its shape and can turn at the wrist.
    const [x, y, z] = folded.wrist;
    arm.palm.matrix
      .makeTranslation(arm.wrist)
      .multiply(along(m, arm.restFore, 1 / cuffStretch))
      .multiply(m.makeRotationFromEuler(euler.set(x * fold, y * fold, z * fold)));
    arm.lower.matrixWorldNeedsUpdate = arm.palm.matrixWorldNeedsUpdate = true;
  };

  return {
    /** Where a point on the resting mascot is now */
    toWorld(joint: 'head' | 'chest', p: V3, out: THREE.Vector3) {
      const i = joint === 'head' ? 2 : 1;
      const at = JOINTS[i][1];
      return bones[i].localToWorld(out.set(p[0] - at[0], p[1] - at[1], p[2] - at[2]));
    },
    /** A point in the world, in the space the hands are placed in */
    toChest(p: THREE.Vector3) {
      bones[1].worldToLocal(p);
      const at = JOINTS[1][1];
      return p.set(p.x + at[0], p.y + at[1], p.z + at[2]);
    },
    root,
    group,
    skins,
    pose(p: Pose) {
      bones[0].position.y = JOINTS[0][1][1] + p.bounce;
      const tall = 1 + (p.stretch ?? 0);
      const wide = 1 / Math.sqrt(tall);
      bones[0].scale.set(wide, tall, wide);
      if (JOINTS[11]) {
        p.legs?.forEach((swing, i) => {
          bones[7 + i * 2].rotation.set(-swing, 0, (i ? -1 : 1) * 0.04);
          bones[8 + i * 2].rotation.x = p.knees ? p.knees[i] : 0.1 + Math.max(0, -swing) * 0.9 + Math.abs(swing) * 0.25;
        });
        bones[11].rotation.set(p.nod * -0.35, 0, p.tip ?? 0);
      }
      if (JOINTS[12])
        [1, -1].forEach((side, i) => {
          const c = p.curl?.[i] ?? 0;
          bones[12 + i * 2].rotation.z = -side * 1.35 * c;
          bones[13 + i * 2].rotation.z = -side * 1.65 * c;
        });
      bones[1].rotation.set(p.lean, p.twist ?? 0, 0);
      bones[2].rotation.set(p.nod, p.turnHead, p.tilt);
      arms.forEach((arm) => (arm.side > 0 ? reach(arm, p.left, p.fold?.[0], p.longer?.[0]) : reach(arm, p.right, p.fold?.[1], p.longer?.[1])));
    },
      dispose() {
      skeleton.dispose();
      skins.forEach((s) => s.geometry.dispose());
    },
  };
}
