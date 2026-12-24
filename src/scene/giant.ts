import {
  AmbientLight,
  Color,
  DirectionalLight,
  DynamicDrawUsage,
  Euler,
  HemisphereLight,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshStandardMaterial,
  PlaneGeometry,
  Quaternion,
  Raycaster,
  Scene,
  ShadowMaterial,
  Vector2,
  Vector3,
  type BufferGeometry,
  type PerspectiveCamera,
} from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { BELOW, handAt, leaving, type Paste, type Pose } from "./grip";
import { createPaste } from "./paste";

/** One of the two in front on the bridge, in the same units, now close enough to see how he is dressed. Feet at 0. */
const TALL = 1.13;
/** steps from outside the window to the search */
const STEPS = 4;
const HIP = 0.33, NECK = 0.735, SHOULDER = { x: 0.235, y: 0.655 };
const UPPER = 0.2, FORE = 0.215; // his arms
const OUT = 0.31; // how far in front of him he holds the tube

const COAT = "#a8d4fb", SEAM = "#7db4ec", SHIRT = "#ffffff", TIE = "#b8743a", SKIN = "#e2b48c", WARM = "#d39b70", HAIR = "#3a2113", DARK = "#2a160d", TROUSERS = "#6f4329", SHOES = "#2a160d", SOLE = "#f0dcc0";

/** The light of the model, which he shares. */
export interface Weather {
  sun: DirectionalLight;
  sky: HemisphereLight;
  soft: AmbientLight;
  /** its shadows */
  shade: ShadowMaterial;
}

/**
 * One of the people from the bridge, come to help. So high up in the window the ground of the model is almost at the
 * horizon, far outside its light. So he has a light and a piece of ground of his own, and is drawn before the blocks. The
 * tube in his hands and what comes out of it belong to the same small world.
 */
export function createGiant(geometry: BufferGeometry, weather: Weather) {
  // ---- what he is made of -------------------------------------------------
  /** Blocks for his clothes, and softer ones for whatever is skin and bone. */
  const colours: [string[], string[]] = [[], []];
  type Part = readonly [0 | 1, number];
  const block = (colour: string): Part => [0, colours[0].push(colour) - 1];
  const soft = (colour: string): Part => [1, colours[1].push(colour) - 1];
  const both = (make: () => Part) => [make(), make()] as const;

  const coat = block(COAT), hem = block(COAT), shirt = block(SHIRT), tie = block(TIE), knot = block(TIE);
  const lapels = both(() => block(SEAM)), collar = both(() => block(SHIRT)), pads = both(() => soft(COAT));
  const legs = both(() => block(TROUSERS)), shoes = both(() => soft(SHOES)), soles = both(() => block(SOLE));
  const upper = both(() => soft(COAT)), fore = both(() => soft(COAT)), cuffs = both(() => block(SHIRT));
  const palms = both(() => soft(SKIN)), thumbs = both(() => soft(SKIN));
  const fingers = both(() => soft(SKIN)).map((f) => [f, soft(SKIN), soft(SKIN), soft(SKIN)]);
  const tips = both(() => soft(SKIN)).map((f) => [f, soft(SKIN), soft(SKIN), soft(SKIN)]);
  const neck = soft(WARM), head = soft(SKIN), nose = soft(WARM), ears = both(() => soft(WARM)), cheeks = both(() => soft(SKIN));
  const top = soft(HAIR), behind = soft(HAIR), sides = both(() => block(HAIR)), locks = [soft(HAIR), soft(HAIR), soft(HAIR), soft(HAIR)];
  const whites = both(() => soft("#ffffff")), pupils = both(() => soft(DARK)), glints = both(() => soft("#ffffff")), lids = both(() => soft(SKIN)), brows = both(() => block(HAIR));
  const lips = block(DARK), teeth = block("#ffffff"), bite = block(DARK), corners = both(() => block(DARK));

  const round = new RoundedBoxGeometry(1, 1, 1, 4, 0.24);
  const tint = new Color();
  const meshes = [geometry, round].map((g, kind) => {
    const mesh = new InstancedMesh(g, new MeshStandardMaterial({ roughness: 0.78 }), colours[kind].length);
    mesh.instanceMatrix.setUsage(DynamicDrawUsage);
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.frustumCulled = mesh.visible = false;
    colours[kind].forEach((colour, n) => mesh.setColorAt(n, tint.set(colour)));
    return mesh;
  });

  // ---- his own small world ------------------------------------------------
  const paste = createPaste(weather.shade);
  const world = new Scene();
  const sun = new DirectionalLight();
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(1024);
  sun.shadow.radius = 4;
  const sky = new HemisphereLight();
  const floor = new Mesh(new PlaneGeometry(), weather.shade.clone());
  floor.rotation.set(-Math.PI / 2, 0, 0, "YXZ");
  floor.receiveShadow = true;
  world.add(...meshes, paste.group, floor, sun, sun.target, sky, weather.soft.clone());
  /** `s`: his size */
  function light(s: number) {
    // only behind him and to the right, where his own shadow falls: the long thin one of the tube would look like a scratch
    floor.position.copy(feet).addScaledVector(across, s * 1.34);
    floor.scale.set(s * 2.9, s * 6, 1);
    floor.material.color.copy(weather.shade.color);
    floor.material.opacity = weather.shade.opacity;
    sun.target.position.copy(feet).y += s * 0.55;
    sun.position.copy(weather.sun.position).setLength(s * 4).add(sun.target.position);
    sun.color.copy(weather.sun.color);
    sun.intensity = weather.sun.intensity;
    sky.color.copy(weather.sky.color);
    sky.groundColor.copy(weather.sky.groundColor);
    sky.intensity = weather.sky.intensity;
    const eye = sun.shadow.camera;
    eye.left = eye.bottom = -s * 1.1;
    eye.right = eye.top = s * 1.1;
    eye.far = s * 12;
    eye.updateProjectionMatrix();
    sun.shadow.normalBias = s * 0.006;
  }

  const m = new Matrix4(), whole = new Matrix4(), trunk = new Matrix4(), skull = new Matrix4(), limb = new Matrix4(), grasp = new Matrix4();
  const q = new Quaternion(), roll = new Quaternion(), hang = new Quaternion(), clasp = new Quaternion();
  const e = new Euler(0, 0, 0, "YXZ");
  const at = new Vector3(), size = new Vector3(), ahead = new Vector3(), across = new Vector3(), feet = new Vector3();
  const shoulder = new Vector3(), elbow = new Vector3(), wrist = new Vector3(), hip = new Vector3(), ankle = new Vector3(), hint = new Vector3(), dir = new Vector3(), hung = new Vector3(), held = new Vector3();
  const ray = new Raycaster();
  const ndc = new Vector2();
  const mix = (a: number, b: number, t: number) => a + (b - a) * t;

  /** Puts a part at x, y, z of `on`, as big as w, h, d, and turned by rx, ry, rz. */
  function put([kind, n]: Part, on: Matrix4, x: number, y: number, z: number, w: number, h: number, d: number, rx = 0, ry = 0, rz = 0) {
    q.setFromEuler(e.set(rx, ry, rz));
    meshes[kind].setMatrixAt(n, m.compose(at.set(x, y, z), q, size.set(w, h, d)).premultiply(on));
  }
  /** A part from one place in the world to another, with its front where he looks (`ahead`). `s`: his size */
  function between([kind, n]: Part, a: Vector3, b: Vector3, thick: number, longer: number, s: number) {
    const long = a.distanceTo(b);
    dir.copy(b).sub(a).divideScalar(long || 1);
    across.crossVectors(dir, ahead).normalize();
    q.setFromRotationMatrix(m.makeBasis(across, dir, at.crossVectors(across, dir)));
    meshes[kind].setMatrixAt(n, m.compose(at.addVectors(a, b).multiplyScalar(0.5), q, size.set(thick * s, long + longer * s, thick * s)));
  }
  const turned = (on: Matrix4, x: number, y: number, z: number, rx: number, ry: number, rz: number, out: Matrix4) =>
    out.compose(at.set(x, y, z), q.setFromEuler(e.set(rx, ry, rz)), size.setScalar(1)).premultiply(on);

  /**
   * `w`, `h`: the window. `far`: how far from the camera he stands. It makes no difference to the eye. `side`: 0 business,
   * 1 IT. Returns whether there is anything to see.
   */
  function write(pose: Pose | null, goo: Paste | null, camera: PerspectiveCamera, w: number, h: number, far: number, side: number) {
    meshes[0].visible = meshes[1].visible = false;
    const pill = (pose ?? goo)?.pill;
    const box = pill?.getBoundingClientRect();
    if (!pill || !box?.width || box.top > h * 1.3 || box.bottom < -h * 0.3) return false;
    const { words, here, free } = leaving(pill);
    const middle = box.left + box.width / 2, cy = box.top + box.height / 2;
    const tall = pill.offsetHeight, wide = pill.offsetWidth;
    const through = (x: number, y: number) => {
      ray.setFromCamera(ndc.set((x / w) * 2 - 1, 1 - (y / h) * 2), camera);
      return ray.ray;
    };
    if (!pose || pose.come * here <= 0) {
      // only what drips from the search
      through(middle, cy).at(far, feet);
      light(far * 0.1);
      floor.visible = false;
      return paste.write(null, goo, camera, w, h, far, side, words);
    }
    floor.visible = meshes[0].visible = meshes[1].visible = true;

    const come = pose.come * here;
    const turn = mix(pose.turn, 1, free);
    const hold = pose.hold * (1 - free);
    const grip = pose.grip * (1 - free);
    const press = Math.max(0, pose.press) * grip;
    const bear = Math.max(0, pose.heave), breath = Math.max(0, -pose.heave);
    const tremble = Math.sin(pose.clock * 74) * press * bear;

    // His feet are right where the window shows them, and his crown reaches as high as it should.
    const high = tall * (pose.above + BELOW);
    const unit = high / TALL; // pixels for one of his own units
    const x = middle + (1 - come) * (w - middle + high * 0.45);
    const y = cy + tall * BELOW;
    through(x, y).at(far, feet);
    let s = 1, lean = 0;
    for (let n = 0; n < 3; n++) {
      at.copy(feet).y += TALL * s;
      at.project(camera);
      const rise = y - ((1 - at.y) / 2) * h;
      lean = Math.atan2(((at.x + 1) / 2) * w - x, rise);
      s *= high / rise;
    }

    // ---- standing and walking
    const walk = Math.min(1, Math.abs(turn) * 1.4) * (come < 1 ? 1 : 0);
    const stride = (1 - come) * STEPS * Math.PI;
    const swing = Math.sin(stride) * walk;
    // Near the edge of the picture everything leans outwards. He stands up straight, or he could not hold it level.
    roll.setFromAxisAngle(camera.getWorldDirection(at), -lean);
    const face = Math.atan2(camera.position.x - feet.x, camera.position.z - feet.z);
    q.setFromEuler(e.set(0, face + turn * 1.15, 0)).premultiply(roll);
    whole.compose(feet, q, size.setScalar(s));
    ahead.setFromMatrixColumn(whole, 2).normalize();

    const sink = 0.03 * bear - 0.022 * breath + 0.045 * Math.abs(swing); // knees bend, and long steps make him lower
    turned(whole, tremble * 0.005, HIP - sink, 0, 0.09 * walk + 0.05 * bear - 0.06 * breath, swing * 0.16 - 0.1 * bear * hold, tremble * 0.012 + 0.035 * bear * hold, trunk);
    m.makeTranslation(0, -HIP, 0);
    trunk.multiply(m);

    put(coat, trunk, 0, 0.53, 0, 0.42 + 0.02 * breath, 0.36, 0.25 + 0.03 * breath);
    put(hem, trunk, 0, 0.345, 0, 0.455, 0.13, 0.285);
    put(shirt, trunk, 0, 0.62, 0.118, 0.17, 0.2, 0.03);
    put(tie, trunk, 0, 0.59, 0.136, 0.055, 0.19, 0.02);
    put(knot, trunk, 0, 0.695, 0.14, 0.062, 0.045, 0.034);
    put(neck, trunk, 0, NECK - 0.015, 0, 0.16, 0.1, 0.16);

    // ---- his head
    turned(trunk, tremble * 0.007, NECK - 0.006 * bear + 0.016 * breath, -0.01 * bear, 0.04 * hold - 0.05 * bear - 0.2 * breath, pose.no * 0.55 + pose.look * 0.42, tremble * 0.034 + pose.look * 0.05, skull);
    const strain = Math.min(1, bear * grip * 0.85 + press * 0.15), calm = 1 - strain;
    put(head, skull, 0, 0.18, 0, 0.36, 0.35, 0.33);
    put(top, skull, 0, 0.355, -0.012, 0.385, 0.085, 0.36);
    put(behind, skull, 0, 0.25, -0.14, 0.385, 0.25, 0.1);
    locks.forEach((lock, n) => put(lock, skull, -0.125 + n * 0.082, 0.327 + (n % 2) * 0.012 + n * 0.006, 0.152, 0.1, 0.078 + (n === 0 ? 0.02 : 0), 0.066, 0.1, 0, -0.32 + n * 0.1));
    put(nose, skull, 0, 0.148, 0.178, 0.058, 0.075, 0.062, -0.12);
    const wideMouth = mix(0.085, 0.15, strain), openMouth = mix(0.013, 0.062, strain) + 0.03 * breath;
    put(lips, skull, 0, 0.068, 0.162, wideMouth - 0.03 * breath, openMouth, 0.02);
    put(teeth, skull, 0, 0.068, 0.168, wideMouth - 0.018, 0.042 * strain + 0.0001, 0.018);
    put(bite, skull, 0, 0.068, 0.1705, wideMouth - 0.018, 0.007 * strain + 0.0001, 0.018);

    // ---- where his hands are, if they are at the search
    at.set(0, (tall * BELOW) / unit, OUT).applyMatrix4(whole).applyMatrix4(camera.matrixWorldInverse);
    const away = -at.z;
    paste.write(pose, goo, camera, w, h, away, side, words);
    const cos = Math.cos(pose.tilt), sin = Math.sin(pose.tilt);
    const front = clasp.setFromRotationMatrix(camera.matrixWorld).multiply(q.setFromAxisAngle(at.set(0, 0, 1), pose.tilt));

    for (const n of [0, 1] as const) {
      const side = n ? 1 : -1;
      // -- legs: swinging from the hip, a bent knee on the way forward
      const step = -side * swing * 0.62;
      hip.set(side * 0.105, HIP - sink, 0);
      const lift = Math.max(0, side * Math.cos(stride)) * walk * 0.055;
      ankle.set(side * (0.112 + 0.022 * bear), 0.07 + lift + 0.03 * Math.abs(swing), Math.sin(step) * 0.3 + 0.01);
      hip.applyMatrix4(whole), ankle.applyMatrix4(whole);
      between(legs[n], hip, ankle, 0.168, 0.05, s);
      ankle.applyMatrix4(limb.copy(whole).invert());
      put(shoes[n], whole, ankle.x, ankle.y - 0.012, ankle.z + 0.04, 0.155, 0.09, 0.25, step * 0.5, side * 0.12 * (1 - walk));
      put(soles[n], whole, ankle.x, ankle.y - 0.055, ankle.z + 0.04 + step * 0.012, 0.162, 0.026, 0.258, step * 0.5, side * 0.12 * (1 - walk));

      // -- jacket and face, one of each side
      put(lapels[n], trunk, side * 0.098, 0.63, 0.13, 0.062, 0.2, 0.022, 0, 0, side * 0.3);
      put(collar[n], trunk, side * 0.052, NECK - 0.022, 0.118, 0.085, 0.04, 0.045, 0.1, 0, side * 0.42);
      const shrug = 0.03 * bear + 0.026 * breath;
      put(pads[n], trunk, side * (SHOULDER.x - 0.028), SHOULDER.y + shrug, 0, 0.15, 0.13, 0.21, 0, 0, side * -0.12);
      put(ears[n], skull, side * 0.184, 0.165, -0.01, 0.045, 0.092, 0.075, 0, side * -0.25);
      put(sides[n], skull, side * 0.176, 0.258, -0.03, 0.034, 0.13, 0.22);
      put(cheeks[n], skull, side * 0.122, 0.09 + 0.008 * strain, 0.142, 0.085, 0.075, 0.045 + 0.022 * strain);
      const squint = mix(0.16, 0.62, strain) - 0.14 * breath;
      put(whites[n], skull, side * 0.082, 0.198, 0.155, 0.088, 0.086, 0.03);
      put(pupils[n], skull, side * 0.082 + pose.look * 0.019, 0.193 - 0.014 * Math.abs(pose.look), 0.166, 0.045, 0.054, 0.02);
      put(glints[n], skull, side * 0.082 + pose.look * 0.019 + 0.01, 0.208 - 0.014 * Math.abs(pose.look), 0.1745, 0.015, 0.016, 0.01);
      put(lids[n], skull, side * 0.082, 0.246 - 0.043 * squint, 0.158, 0.1, 0.02 + 0.086 * squint, 0.046);
      put(brows[n], skull, side * 0.085, 0.262 - 0.028 * strain + 0.02 * breath, 0.17, 0.108, 0.03, 0.036, 0, 0, side * (0.42 * strain - 0.08 * calm - 0.16 * breath));
      put(corners[n], skull, side * (wideMouth / 2 + 0.004), 0.068 + 0.0095 * calm, 0.162, 0.03 * calm + 0.0001, 0.012, 0.018, 0, 0, side * 0.7);

      // -- hands: hanging beside him, or on the search
      hung.set(side * 0.285, 0.36 - sink, swing * side * 0.17 + 0.03).applyMatrix4(trunk);
      hang.setFromRotationMatrix(limb.extractRotation(trunk));
      const px = handAt(side, pose.flat) * wide;
      const t = pose.tube > 0 ? paste.sizeAt(px, wide, tall / 2, pose) : { y: tall / 2, z: tall / 2 };
      const thickY = t.y / unit, thickZ = t.z / unit;
      // on the plane of the tube, and with it
      held.set(px * cos, px * sin, 0).applyMatrix4(paste.group.matrix);
      grasp.compose(at.lerpVectors(hung, held, hold), hang.slerp(front, hold), size.setScalar(s));
      const topY = (thickY - 0.034 * (1 - grip)) * hold, frontZ = thickZ * hold;
      const curl = mix(0.35, 1, grip);
      put(palms[n], grasp, 0, topY + 0.036, -0.03 * hold, 0.158, 0.088, 0.15, mix(0, 0.1, hold));
      const reach = mix(0.05, 1.62 * thickY + 0.05, grip) * mix(1, curl, hold); // how far his fingers come down in front
      for (let f = 0; f < 4; f++) {
        const fx = (f - 1.5) * 0.0385;
        const long = 1 - Math.abs(f - 1.4) * 0.09;
        put(fingers[n][f], grasp, fx, topY + 0.026 - 0.004 * grip, mix(0.05, frontZ * 0.62, hold), 0.036, 0.05, mix(0.08, frontZ + 0.07, hold), mix(0.3, 0.16, hold));
        put(tips[n][f], grasp, fx, topY + 0.022 - (reach * long) / 2, mix(0.085, frontZ + 0.028, hold), 0.0365, reach * long + 0.02, 0.044, mix(0.35, -0.1 * grip, hold));
      }
      put(thumbs[n], grasp, -side * 0.094, mix(-0.01, mix(topY + 0.02, thickY * 0.2, grip), hold), mix(0.03, mix(0.05, frontZ + 0.012, grip), hold), 0.042, mix(0.08, 0.125, grip), 0.046, 0, 0, side * mix(0.2, mix(1.2, 0.5, grip), hold));

      // -- the arm in between
      wrist.set(0, topY + 0.05, mix(-0.01, -0.07, hold)).applyMatrix4(grasp);
      shoulder.set(side * SHOULDER.x, SHOULDER.y + shrug, 0.01).applyMatrix4(trunk);
      const d = shoulder.distanceTo(wrist), most = Math.max(UPPER + FORE, d / s + 0.004);
      const a = (UPPER / (UPPER + FORE)) * most * s, b = (FORE / (UPPER + FORE)) * most * s;
      const along = (a * a - b * b + d * d) / (2 * d);
      dir.copy(wrist).sub(shoulder).divideScalar(d);
      hint.set(side * 0.35, -0.75, -0.6).transformDirection(trunk);
      hint.addScaledVector(dir, -hint.dot(dir)).normalize();
      elbow.copy(shoulder).addScaledVector(dir, along).addScaledVector(hint, Math.sqrt(Math.max(0, a * a - along * along)));
      // While he holds the search his hands are right in front of his shoulders. Then his elbows stay beside his ribs, and
      // move out a little when he pushes.
      elbow.lerp(hint.set(side * (0.335 + 0.03 * bear), 0.46 + 0.035 * bear, -0.02).applyMatrix4(trunk), hold);
      between(upper[n], shoulder, elbow, 0.128, 0.09, s);
      between(fore[n], elbow, wrist, 0.112, 0.03, s);
      // the end of his sleeve
      dir.copy(wrist).sub(elbow).normalize();
      held.copy(wrist).addScaledVector(dir, 0.004 * s), hung.copy(wrist).addScaledVector(dir, -0.028 * s);
      between(cuffs[n], hung, held, 0.122, 0, s);
    }
    for (const mesh of meshes) mesh.instanceMatrix.needsUpdate = true;
    across.set(Math.cos(face), 0, -Math.sin(face));
    floor.rotation.y = face;
    light(s);
    return true;
  }

  return {
    world,
    /** everything about him that is there while he only stands */
    meshes,
    write,
    dispose() {
      for (const mesh of meshes) (mesh.material as MeshStandardMaterial).dispose(), mesh.dispose();
      round.dispose();
      paste.dispose();
      sun.dispose();
      floor.geometry.dispose();
      floor.material.dispose();
    },
  };
}
