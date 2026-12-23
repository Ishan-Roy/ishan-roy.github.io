import { CanvasTexture, Color, Vector3, type BufferGeometry, type MeshStandardMaterial } from "three";
import { INITIALS, SIGNATURE } from "@/generated/marks";
import { INK } from "@/generated/palette";

/**
 * Ishan's name on the white block, because he is what joins the two sides: signed on its long faces, initials on its
 * short ones. It is part of the block's own surface, so it turns, stretches and catches the light with it.
 * The ink runs from the colour of the side it is read from to the colour of the other one.
 */
const WIDE = 1024;
const HIGH = 512;

/** Draws a mark on the sheet and says where it is: left, top, width, height. */
function draw(c: CanvasRenderingContext2D, { w, h, rings }: typeof SIGNATURE, left: number, top: number, k: number, bold = 0) {
  c.beginPath();
  for (const ring of rings.split("|")) {
    const n = ring.split(" ").map(Number);
    const x = (i: number) => left + n[(i * 2) % n.length] * k;
    const y = (i: number) => top + n[(i * 2 + 1) % n.length] * k;
    c.moveTo((x(0) + x(1)) / 2, (y(0) + y(1)) / 2);
    for (let i = 1; i <= n.length / 2; i++) c.quadraticCurveTo(x(i), y(i), (x(i) + x(i + 1)) / 2, (y(i) + y(i + 1)) / 2);
  }
  c.fill("evenodd");
  c.lineWidth = bold;
  if (bold) c.stroke();
  return `vec4(${[left, top, w * k, h * k].map((v) => v.toFixed(1))})`;
}

/** `block`: which instance carries the name. */
export function createMark(material: MeshStandardMaterial, geometry: BufferGeometry, block: number) {
  const sheet = document.createElement("canvas");
  sheet.width = WIDE;
  sheet.height = HIGH;
  const c = sheet.getContext("2d")!;
  c.fillRect(0, 0, WIDE, HIGH);
  c.fillStyle = c.strokeStyle = "#fff";
  // Well apart: seen from afar, neighbours on the sheet run into each other.
  const name = draw(c, SIGNATURE, 24, 24, 0.75);
  const initials = draw(c, INITIALS, 24, 290, 0.66);
  const small = draw(c, INITIALS, 420, 290, 0.66, 11);
  const map = new CanvasTexture(sheet);
  map.anisotropy = 8;

  const now = {
    uSheet: { value: map },
    uInk: { value: INK.map((hex) => new Color(hex)) },
    /** the block's size at this moment */
    uBlock: { value: new Vector3() },
    /** 1: read from the business bank, -1: from the other one. The top turns to the reader, unseen, halfway. */
    uFrom: { value: 1 },
    /** how far the top has been signed: 0 not yet, 1.2 all of it */
    uSigned: { value: 0 },
    /** 0: too small on screen to read a name, so it is initials everywhere, in a bolder cut */
    uNear: { value: 1 },
    /** 1: the block glows, and there is nothing to read on it */
    uHeat: { value: 0 },
  };

  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, now);
    const add = (part: "vertexShader" | "fragmentShader", after: string, code: string) =>
      (shader[part] = shader[part].replace(`#include <${after}>`, `#include <${after}>\n${code}`));

    // The geometry has as many corners on each of its sides: right, left, top, bottom, front, back.
    add("vertexShader", "common", `
      uniform vec3 uBlock;
      uniform float uFrom, uSigned, uNear, uHeat;
      varying vec4 vBox;
      varying vec2 vAt;
      varying float vInk, vWay, vEnd;`);
    add("vertexShader", "begin_vertex", `
      vInk = 0.0;
      int side = gl_VertexID / ${geometry.attributes.position.count / 6};
      if (gl_InstanceID == ${block} && side != 3) {
        vec3 at = position * uBlock;
        vec2 room = side < 2 ? uBlock.zy : side == 2 ? uBlock.xz : uBlock.xy;
        vAt = side == 0 ? vec2(-at.z, at.y) : side == 1 ? at.zy : side == 2 ? vec2(at.x, -at.z) * sign(uFrom) : side == 4 ? at.xy : vec2(-at.x, at.y);
        vWay = side == 2 ? sign(uFrom) : side == 1 || side == 5 ? -1.0 : 1.0;
        // One mark fades out before the other comes in, as the face gets longer or the block comes nearer.
        float tall = smoothstep(1.5, 2.7, room.x / room.y);
        float name = tall * uNear;
        vBox = name > 0.5 ? ${name} : uNear > 0.5 ? ${initials} : ${small};
        vInk = smoothstep(0.2, 0.8, abs(name * 2.0 - 1.0)) * (1.0 - uHeat);
        vEnd = 9.0;
        if (side == 2) {
          vInk *= smoothstep(0.2, 0.8, abs(tall * 2.0 - 1.0)) * min(1.0, abs(uFrom) * 3.0);
          if (tall > 0.5) vEnd = uSigned;
        }
        room = room * 0.83 - 0.04; // clear of the rounded edges
        float high = min(room.y, room.x * vBox.w / vBox.z);
        vAt = vAt / vec2(high * vBox.z / vBox.w, high) + 0.5;
      }`);

    add("fragmentShader", "common", `
      uniform sampler2D uSheet;
      uniform vec3 uInk[5];
      varying vec4 vBox;
      varying vec2 vAt;
      varying float vInk, vWay, vEnd;
      float inkAt(vec2 at) {
        vec2 px = clamp(vBox.xy + vec2(at.x, 1.0 - at.y) * vBox.zw, vBox.xy - 20.0, vBox.xy + vBox.zw + 20.0);
        return texture2D(uSheet, vec2(px.x / ${WIDE}.0, 1.0 - px.y / ${HIGH}.0)).r * (1.0 - smoothstep(vEnd - 0.15, vEnd, at.x)) * vInk;
      }`);
    add("fragmentShader", "color_fragment", `
      vec2 carved = vec2(0.0);
      if (vInk > 0.0) {
        vec2 across = dFdx(vAt), up = dFdy(vAt);
        carved = 0.5 * vec2(inkAt(vAt + across) - inkAt(vAt - across), inkAt(vAt + up) - inkAt(vAt - up));
        float t = clamp(vWay > 0.0 ? vAt.x : 1.0 - vAt.x, 0.0, 0.999) * 4.0;
        diffuseColor.rgb = mix(diffuseColor.rgb, mix(uInk[int(t)], uInk[int(t) + 1], fract(t)), inkAt(vAt));
      }`);
    add("fragmentShader", "normal_fragment_maps", "normal = normalize(normal + vec3(carved, 0.0));"); // cut in, so its edges catch the light
  };

  return { ...now, dispose: () => map.dispose() };
}
