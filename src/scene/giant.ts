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
  Plane,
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
import { BELOW, GRIP, leaving, thin, type Pose } from "./grip";

/** The same figure as the two in front on the bridge, in the same units: feet at 0, crown at TALL. */
const TALL = 1.1;
/** steps from outside the window to the search */
const STEPS = 4;

const PARTS = 14; // body, head, two arms, two fists, two thumbs, two brows, two eyes, two halves of a mouth
const COAT = "#a8d4fb", SKIN = "#e2b48c", DARK = "#2a160d";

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
 * horizon, far outside its light. So he has a light and a piece of ground of his own, and is drawn before the blocks.
 */
export function createGiant(geometry: BufferGeometry, weather: Weather) {
  const mesh = new InstancedMesh(geometry, new MeshStandardMaterial({ roughness: 0.8 }), PARTS);
  mesh.instanceMatrix.setUsage(DynamicDrawUsage);
  mesh.castShadow = mesh.receiveShadow = true;
  mesh.frustumCulled = false;
  mesh.visible = false;
  const tint = new Color();
  for (let n = 0; n < PARTS; n++) mesh.setColorAt(n, tint.set(n > 7 ? DARK : n === 0 || n === 2 || n === 3 ? COAT : SKIN));

  const world = new Scene();
  const sun = new DirectionalLight();
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(512);
  sun.shadow.radius = 5;
  const sky = new HemisphereLight();
  const floor = new Mesh(new PlaneGeometry(), weather.shade.clone());
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  world.add(mesh, floor, sun, sun.target, sky, weather.soft.clone());
  /** `s`: his size */
  function light(s: number) {
    floor.position.copy(feet);
    floor.scale.setScalar(s * 6);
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
    sun.shadow.normalBias = s * 0.008;
  }

  const m = new Matrix4();
  const whole = new Matrix4();
  const back = new Matrix4();
  const headOf = new Matrix4();
  const q = new Quaternion();
  const roll = new Quaternion();
  const e = new Euler(0, 0, 0, "YXZ");
  const at = new Vector3();
  const size = new Vector3();
  const hand = new Vector3();
  const shoulder = new Vector3();
  const up = new Vector3(0, 1, 0);
  const feet = new Vector3();
  const ray = new Raycaster();
  const ndc = new Vector2();
  const front = new Plane();
  const mix = (a: number, b: number, t: number) => a + (b - a) * t;

  /** `w`, `h`: the window. `far`: how far from the camera he stands. It makes no difference to the eye. */
  function write(pose: Pose | null, camera: PerspectiveCamera, w: number, h: number, far: number) {
    mesh.visible = false;
    const box = pose?.pill.getBoundingClientRect();
    if (!pose || !box?.width || box.top > h * 1.3 || box.bottom < -h * 0.3) return;
    const { press, no } = pose;
    const { here, free } = leaving(pose.pill);
    const come = pose.come * here;
    const turn = mix(pose.turn, 1, free);
    const hold = pose.hold * (1 - free);
    const grip = pose.grip * (1 - free);
    if (come <= 0) return;
    mesh.visible = true;
    const through = (x: number, y: number) => {
      ray.setFromCamera(ndc.set((x / w) * 2 - 1, 1 - (y / h) * 2), camera);
      return ray.ray;
    };
    /** the spot in front of him that the window shows at x, y */
    const under = (x: number, y: number, out: Vector3) => through(x, y).intersectPlane(front, out);

    // His feet are right where the window shows them, and his crown reaches as high as it should.
    const high = box.height * (pose.above + BELOW);
    const middle = box.left + box.width / 2;
    const cy = box.top + box.height / 2;
    const x = middle + (1 - come) * (w - middle + high * 0.4);
    const y = cy + box.height * BELOW;
    through(x, y).at(far, feet);
    let s = 1, lean = 0;
    for (let n = 0; n < 3; n++) {
      at.copy(feet).y += TALL * s;
      at.project(camera);
      const rise = y - ((1 - at.y) / 2) * h;
      lean = Math.atan2(((at.x + 1) / 2) * w - x, rise);
      s *= high / rise;
    }

    const swing = Math.sin((1 - come) * STEPS * Math.PI) * Math.min(1, Math.abs(turn) * 1.4);
    const effort = press * grip;
    // Near the edge of the picture everything leans outwards. He stands up straight, or he could not hold it level.
    roll.setFromAxisAngle(camera.getWorldDirection(at), -lean);
    const face = Math.atan2(camera.position.x - feet.x, camera.position.z - feet.z);
    q.setFromEuler(e.set(0.06 * effort, face + turn * 1.15, swing * 0.06)).premultiply(roll);
    whole.compose(at.set(feet.x, feet.y + Math.abs(swing) * 0.07 * s, feet.z), q, size.setScalar(s));
    back.copy(whole).invert();
    const put = (n: number, on: Matrix4) => mesh.setMatrixAt(n, m.compose(at, q, size).premultiply(on));

    q.identity();
    at.set(0, 0.36, 0), size.set(0.46, 0.72 * (1 - 0.03 * effort), 0.34), put(0, whole);
    q.setFromEuler(e.set(0.1 * hold - 0.06 * effort, no * 0.55, 0));
    headOf.compose(at.set(0, 0.92 - 0.03 * effort, 0.02 * hold), q, size.setScalar(1)).premultiply(whole);
    q.identity();
    at.set(0, 0, 0), size.setScalar(0.36), put(1, headOf);

    // His hands go to where the window shows the edges of the search.
    front.setFromNormalAndCoplanarPoint(at.set(0, 0, 1).transformDirection(whole), shoulder.set(0, 0, 0.27).applyMatrix4(whole));
    const px = high / TALL; // pixels for one of his own units
    const half = (box.height / 2) * thin(press);
    const fist = 0.17;
    for (const side of [-1, 1]) {
      const n = side > 0 ? 1 : 0;
      const reach = middle + side * GRIP * box.width;
      const down = under(reach, cy - half - fist * px * 0.22, at);
      hand.set(side * 0.32, 0.24, side * swing * 0.2);
      if (down) hand.lerp(at.applyMatrix4(back), hold);
      shoulder.set(side * 0.29, 0.62, 0);
      const long = hand.distanceTo(shoulder);
      q.setFromUnitVectors(up, at.copy(hand).sub(shoulder).divideScalar(long));
      at.addVectors(hand, shoulder).multiplyScalar(0.5), size.set(0.15, long + 0.06, 0.15), put(2 + n, whole);
      q.identity();
      at.copy(hand), size.set(0.19, mix(0.19, fist, hold), 0.19), put(4 + n, whole);
      // the thumb comes round from below
      if (under(reach, cy + half + fist * px * 0.12, at)) hand.lerp(at.applyMatrix4(back), grip);
      at.copy(hand), size.set(0.15, 0.13, 0.15), put(6 + n, whole);
      q.setFromEuler(e.set(0, 0, side * (0.4 * effort - 0.05)));
      at.set(side * 0.09, 0.115 - 0.03 * effort, 0.18), size.set(0.12, 0.03, 0.04), put(8 + n, headOf);
      q.identity();
      at.set(side * 0.09, 0, 0.18), size.set(0.055, 0.07 * (1 - 0.6 * effort), 0.03), put(10 + n, headOf);
      q.setFromEuler(e.set(0, 0, side * (0.45 - 0.45 * effort)));
      at.set(side * 0.035, -0.105, 0.18), size.set(0.085, 0.028 + 0.02 * effort, 0.03), put(12 + n, headOf);
    }
    mesh.instanceMatrix.needsUpdate = true;
    light(s);
  }

  return {
    world,
    mesh,
    write,
    dispose() {
      (mesh.material as MeshStandardMaterial).dispose();
      mesh.dispose();
      sun.dispose();
      floor.geometry.dispose();
      floor.material.dispose();
    },
  };
}
