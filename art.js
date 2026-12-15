import * as T from "./three.js";
export const cream = 0xfff4df,
  pink = 0xff819e,
  rose = 0xe74671,
  gold = 0xffbf4c,
  plum = 0x653955,
  mint = 0x6ed9c0,
  white = 0xffffff;
const geos = new Map(),
  mats = new Map();
function geometry(key, make) {
  if (!geos.has(key)) geos.set(key, make());
  return geos.get(key);
}
export function material(c) {
  if (c?.isMaterial) return c;
  if (!mats.has(c))
    mats.set(c, new T.MeshStandardMaterial({ color: c, roughness: 0.55 }));
  return mats.get(c);
}
export function group(p, x = 0, y = 0, z = 0) {
  const o = new T.Group();
  p.add(o);
  o.position.set(x, y, z);
  return o;
}
export function mesh(p, g, c, x, y, z) {
  let m = new T.Mesh(g, material(c));
  p.add(m);
  m.position.set(x, y, z);
  return m;
}
export function ball(p, c, x, y, z, a, b = a, d = a) {
  let o = mesh(
    p,
    geometry("ball", () => new T.SphereGeometry(1, 16, 10)),
    c,
    x,
    y,
    z,
  );
  o.scale.set(a, b, d);
  return o;
}
export function box(p, c, x, y, z, w, h, d, r = 0.06) {
  return mesh(
    p,
    geometry([w, h, d, r].join(), () =>
      r ? new T.RoundedBoxGeometry(w, h, d, 2, r) : new T.BoxGeometry(w, h, d),
    ),
    c,
    x,
    y,
    z,
  );
}
export function cyl(p, c, x, y, z, r, h, r2 = r) {
  return mesh(
    p,
    geometry(
      ["c", r, h, r2].join(),
      () => new T.CylinderGeometry(r, r2, h, 32),
    ),
    c,
    x,
    y,
    z,
  );
}
export function hoop(p, c, x, y, z, r, t) {
  return mesh(
    p,
    geometry("r" + r + "-" + t, () => new T.TorusGeometry(r, t, 8, 36)),
    c,
    x,
    y,
    z,
  );
}
export function badge(p, c, x, y, z, r, kind = "star") {
  let shape = geometry(kind, () => {
    const s = new T.Shape();
    if (kind === "heart") {
      s.moveTo(0, -0.84);
      s.bezierCurveTo(-2, 0.49, -0.61, 1.36, 0, 0.62);
      s.bezierCurveTo(0.61, 1.36, 2, 0.49, 0, -0.84);
    } else {
      for (let i = 0; i < 10; i++) {
        let a = (i * Math.PI) / 5,
          l = i % 2 ? 0.55 : 1;
        s[i ? "lineTo" : "moveTo"](l * Math.sin(a), l * Math.cos(a));
      }
      s.closePath();
    }
    return new T.ExtrudeGeometry(s, {
      depth: 0.18,
      bevelSize: 0.095,
      bevelThickness: 0.1,
      bevelSegments: 3,
      curveSegments: 10,
    });
  });
  let o = mesh(p, shape, c, x, y, z);
  o.scale.setScalar(r);
  return o;
}
export function bow(p, x, y, z, r, c = rose) {
  let g = group(p, x, y, z);
  g.scale.setScalar(r);
  for (let k of [-1, 1]) {
    ball(g, c, k * 0.62, 0, 0, 0.61, 0.48, 0.27).rotation.z = k * 0.29;
    ball(g, c, k * 0.43, -0.45, -0.08, 0.235, 0.47, 0.125).rotation.z =
      k * 0.45;
  }
  ball(g, gold, 0, 0, 0.16, 0.32);
  return g;
}
export function label(
  p,
  text,
  x,
  y,
  z,
  w,
  h,
  ink = "#ab3963",
  border = "#fff9e9",
  size = 110,
) {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = ink;
  ctx.strokeStyle = border;
  ctx.lineWidth = 14;
  ctx.lineJoin = "round";
  ctx.font =
    "1000 " +
    size +
    'px "Arial Rounded MT Bold","PingFang SC","Microsoft YaHei",sans-serif';
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.strokeText(text, 512, 132, 984);
  ctx.fillText(text, 512, 132, 984);
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return mesh(
    p,
    new T.PlaneGeometry(w, h),
    new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false }),
    x,
    y,
    z,
  );
}
const vertexMat = new T.MeshStandardMaterial({
  vertexColors: true,
  roughness: 0.68,
});
// 合并同一局部坐标系下不需要单独运动的部件，保留颜色与平滑法线。
export function merge(p, mat = vertexMat) {
  p.updateWorldMatrix(true, true);
  const inv = p.matrixWorld.clone().invert(),
    geometries = [];
  p.traverse((o) => {
    if (!o.isMesh) return;
    let g = o.geometry.clone();
    if (!g.index)
      g.setIndex(
        Array.from({ length: g.attributes.position.count }, (_, i) => i),
      );
    for (const key in g.attributes)
      if (!["normal", "position", "color"].includes(key))
        g.deleteAttribute(key);
    g.applyMatrix4(inv.clone().multiply(o.matrixWorld));
    if (!g.attributes.color) {
      let c = o.material.color,
        a = new Float32Array(g.attributes.position.count * 3);
      for (let i = 0; i < a.length; i += 3) c.toArray(a, i);
      g.setAttribute("color", new T.BufferAttribute(a, 3));
    }
    geometries.push(g);
  });
  if (!geometries.length) return;
  const g = T.mergeGeometries(geometries);
  p.clear();
  return mesh(p, g, mat, 0, 0, 0);
}
export const names = [
  "经典岚岚兔",
  "草莓兔",
  "奶糖兔",
  "蓝莓兔",
  "胡萝卜兔",
  "垂耳兔",
  "困困兔",
  "害羞兔",
  "星空兔",
  "樱花兔",
  "雪绒兔",
  "小熊睡衣兔",
  "月亮兔",
  "爱心兔",
  "黄金岚岚兔",
  "超大号抱抱兔",
  "专属守护兔",
  "神秘双子兔",
];
export const intros = [
  "耳朵上别着一朵小小的晴天。",
  "草莓不够甜的时候，抱抱就好。",
  "把一颗奶糖藏在口袋里。",
  "最会把蓝莓酱抹到鼻尖。",
  "认真保管今天的第一根胡萝卜。",
  "垂下耳朵，听听你的秘密。",
  "梦里有一张云朵做的小床。",
  "捂着脸也会偷偷看你。",
  "偷偷摘了一颗最亮的星。",
  "两只耳朵都沾了春天。",
  "围好围巾再去看雪。",
  "穿上小熊睡衣，晚安啦。",
  "把月亮挂在你窗前。",
  "口袋里藏着一封小信。",
  "把黄昏的阳光缝进了毛毛。",
  "拥抱的分量是双倍。",
  "今天换我来保护你。",
  "去哪里都要带上小小的影子。",
];
const colors = [
  0xfff3da, 0xffa5b5, 0xf3c89e, 0xb3a7ee, 0xffdab0, 0xf7e9ff, 0xbddaf4,
  0xffc6d1, 0x7165bf, 0xffb9da, 0xf3fcff, 0xcd9576, 0xffdf98, 0xff91a0,
  0xffc047, 0xffdfd8, 0xbce4df, 0xb4b7ed,
];
export const rarity = (i) => (i < 8 ? "日常款" : i < 14 ? "稀有款" : "隐藏款");
export const number = (i) => "No. " + String(i + 1).padStart(2, "0");
let raw;
export async function load() {
  raw = (await new T.GLTFLoader().loadAsync("./lanlan.glb")).scene;
}
const fabric = new T.MeshStandardMaterial({ vertexColors: true, roughness: 1 });
// 通过局部坐标纤维噪声和随视角变化的绒毛边光模拟短绒，避免独立毛发。
fabric.onBeforeCompile = (shader) => {
  shader.vertexShader =
    "varying vec3 fleece;\n" +
    shader.vertexShader.replace(
      "#include <begin_vertex>",
      "#include <begin_vertex>\n fleece = position;",
    );
  shader.fragmentShader =
    "varying vec3 fleece;\n" +
    shader.fragmentShader
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
 vec3 cell=floor(fleece*vec3(274.,194.,274.));
 vec3 v=fract(cell*.1031);v+=dot(v,v.yzx+33.33);
 float n=fract((v.x+v.y)*v.z);
 float closeup=1.-smoothstep(.004,.015,length(fwidth(fleece)));
 diffuseColor.rgb*=1.+(n-.5)*.31*closeup;
 `,
      )
      .replace(
        "#include <opaque_fragment>",
        `
 float sheen=pow(1.-max(0.,dot(normal,normalize(vViewPosition))),3.);
 outgoingLight+=vec3(1.,.78,.73)*sheen*.24;
 #include <opaque_fragment>`,
      );
};
const patterns = new Map();
function blossom(g, x, y, z, c, s) {
  for (let i = 0; i < 5; i++) {
    let a = i * 1.2566;
    ball(
      g,
      c,
      x + s * Math.sin(a),
      y + s * Math.cos(a),
      z,
      s * 0.77,
      s * 0.77,
      s * 0.54,
    );
  }
  ball(g, gold, x, y, z + 0.031, s * 0.72);
}
export function carrot(g, x, y, z) {
  const c = group(g, x, y, z);
  c.rotation.z = -0.52;
  cyl(c, 0xff8c2b, 0, 0, 0, 0.099, 0.3, 0.022);
  ball(c, 0xff8c2b, 0, 0.145, 0, 0.098, 0.056, 0.098);
  for (let i of [-1, 1])
    ball(c, 0x69bb64, i * 0.038, 0.23, 0, 0.045, 0.108, 0.048).rotation.z =
      -i * 0.47;
  return c;
}
function decorate(g, i, hat) {
  const x = 0.293,
    y = 1.395,
    z = 0.244;
  if (i === 0) blossom(g, x, y, z, 0xff7796, 0.073);
  if (i === 1) {
    ball(g, 0xf73c56, x, y, z, 0.137, 0.156, 0.114);
    for (let j = -1; j <= 1; j++) {
      ball(g, 0x7fc96c, x + 0.067 * j, y + 0.128, z + 0.04, 0.068, 0.04, 0.08);
      ball(g, cream, x + 0.069 * j, y + 0.02 * (j % 2), z + 0.11, 0.014);
    }
  }
  if (i === 2) {
    box(g, 0x9e6545, 0, 1.429, 0.12, 0.32, 0.16, 0.19);
    for (let k of [-1, 1])
      ball(g, gold, k * 0.194, 1.45, 0.13, 0.059, 0.095, 0.068);
  }
  if (i === 3)
    for (let j = 0; j < 3; j++) {
      let a = j * 2.094;
      ball(
        g,
        0x5651ba,
        x + 0.085 * Math.sin(a),
        y + 0.07 * Math.cos(a),
        z,
        0.091,
      );
      ball(
        g,
        0xccdcff,
        x + 0.085 * Math.sin(a),
        y + 0.07 * Math.cos(a),
        z + 0.085,
        0.019,
      );
    }
  if (i === 4) carrot(g, 0, 0.317, 0.474);
  if (i === 5 || i === 7 || i === 13 || hat === 1)
    bow(g, -x, y, 0.31, 0.167, [pink, rose, 0xaf6abb][i % 3]).rotation.z = 0.25;
  if (i === 6) {
    cyl(g, 0x768acb, 0, 1.575, 0.066, 0.04, 0.38, 0.332);
    ball(g, cream, 0, 1.8, 0.06, 0.086);
  }
  if (i === 8 || i === 16)
    for (let k of [-1, 1]) badge(g, gold, k * 0.39, 1.29, 0.25, 0.135);
  if (i === 9)
    for (let k of [-1, 1]) blossom(g, k * 0.35, 1.337, 0.284, 0xff5f98, 0.081);
  if (i === 10)
    for (let j = -4; j <= 4; j++)
      ball(
        g,
        0x81cce4,
        0.37 * Math.sin(j * 0.39),
        0.564,
        0.376 * Math.cos(j * 0.39),
        0.104,
      );
  if (i === 11)
    for (let k of [-1, 1]) {
      ball(g, 0x89573f, k * 0.403, 1.347, 0, 0.18);
      ball(g, 0xf7cca0, k * 0.403, 1.355, 0.105, 0.106);
    }
  if (i === 12) {
    ball(g, gold, x, y, z, 0.15, 0.159, 0.041);
    ball(g, 0xffe3ac, x + 0.055, y + 0.042, z + 0.029, 0.116, 0.118, 0.04);
  }
  if (i === 13 || i === 15)
    badge(g, rose, 0, 0.364, 0.416, i === 15 ? 0.283 : 0.189, "heart");
  if (i === 14 || hat === 2) {
    cyl(g, gold, 0, 1.486, 0.155, 0.203, 0.128, 0.149);
    for (let k = -1; k <= 1; k++) {
      cyl(g, gold, k * 0.131, 1.606, 0.194, 0.01, 0.164, 0.084);
      ball(g, rose, k * 0.131, 1.69, 0.194, 0.028);
    }
  }
  if (i === 16) {
    hoop(g, gold, 0, 2.129, 0, 0.284, 0.028).rotation.x = Math.PI / 2;
    for (let k of [-1, 1])
      ball(g, white, k * 0.43, 0.52, -0.213, 0.281, 0.115, 0.098).rotation.z =
        k * 0.7;
  }
  if (i === 17) {
    ball(g, cream, 0.29, 0.423, 0.478, 0.188, 0.166, 0.131);
    for (let k of [-1, 1]) {
      ball(g, cream, 0.29 + k * 0.073, 0.592, 0.473, 0.055, 0.134, 0.058);
      ball(g, plum, 0.29 + k * 0.063, 0.43, 0.603, 0.016);
    }
  }
}
function prototype(i, hat, coat) {
  const root = new T.Group(),
    stat = group(root),
    eyes = group(root, 0, 0.966, 0.45);
  stat.name = "fixed";
  eyes.name = "eyes";
  for (let k of ["L", "R"]) {
    let e = group(root, k === "L" ? -0.19 : 0.19, 1.284, -0.026);
    e.name = "ear" + k;
    let a = group(root, k === "L" ? -0.343 : 0.343, 0.576, 0.163);
    a.name = "paw" + k;
  }
  for (const obj of raw.children) {
    if (!obj.isMesh) continue;
    const n = obj.name,
      m = obj.clone(),
      side = n.slice(-1);
    let p = /^(Eye|Glint)/.test(n)
      ? eyes
      : /^(Ear|Lining)/.test(n)
        ? root.getObjectByName("ear" + side)
        : n.startsWith("Paw")
          ? root.getObjectByName("paw" + side)
          : stat;
    m.position.sub(p.position);
    p.add(m);
    let c = {
      fur: colors[i],
      berry: [
        rose,
        0xc73651,
        0x76c7cb,
        0x7642ab,
        0x7fb846,
        0xad79d4,
        0x7da2df,
        gold,
      ][i % 8],
      lining: i === 8 ? 0xafa2ff : 0xff99aa,
    }[obj.material.name];
    if ((coat || i === 11) && ["PearBody", "Bib"].includes(n))
      c = [0xa56447, 0xf57598, 0x5faeae, 0x8b80ca][coat];
    if (c) m.material = material(c);
  }
  decorate(stat, i, hat);
  for (let g of root.children) merge(g, fabric);
  return root;
}
export function bunny(i, hat = 0, coat = 0) {
  const key = [i, hat, coat].join("-");
  if (!patterns.has(key)) patterns.set(key, prototype(i, hat, coat));
  const root = patterns.get(key).clone(),
    eyes = root.getObjectByName("eyes"),
    ears = ["L", "R"].map((k) => root.getObjectByName("ear" + k)),
    paws = ["L", "R"].map((k) => root.getObjectByName("paw" + k));
  function pose(t, action = "", amount = 0) {
    const happy = action === "love" || action === "eat",
      sleep = action === "sleep" || (i === 6 && !action),
      shy = action === "shy" || (i === 7 && !action);
    eyes.scale.y = happy || sleep || (t + i * 0.55) % 4.24 < 0.134 ? 0.102 : 1;
    for (let j = 0; j < 2; j++) {
      let k = j ? 1 : -1;
      ears[j].rotation.z =
        -k *
        ((i === 5 ? 2.06 : 0.043) +
          0.048 * Math.sin(t * 2 + i + j) +
          0.21 * Math.sin(t * 18) * Math.max(0, Math.cos(t * 2 + i)) ** 16 +
          (shy ? 0.64 : happy ? 0.23 : 0));
      ears[j].rotation.x = sleep ? 0.42 : 0.08 * Math.sin(t * 3 + j);
      paws[j].rotation.x = shy
        ? -2.23
        : happy
          ? -1.38
          : action === "wave" && j
            ? -2.96
            : -0.09 + amount * 0.27;
      paws[j].rotation.z = shy
        ? -k * 0.33
        : happy
          ? -k * 0.48
          : action === "wave" && j
            ? 0.65 * Math.sin(9 * t)
            : k * 0.11;
    }
  }
  return { root, pose };
}
