import * as T from "./three.js";
import {
  group,
  ball,
  box,
  mesh,
  cyl,
  hoop,
  badge,
  bow,
  label,
  merge,
  pink,
  cream,
  plum,
  gold,
  mint,
  rose,
  white,
} from "./art.js";
import { directions, chute } from "./physics.mjs";
export const themes = [
  ["奶油草莓屋", 0xff87a6, 0xec4779, 0xffc2ce, 0xffe1d0, 0],
  ["星空兔兔屋", 0x9c97fa, 0x6153bb, 0xb1ccff, 0x736bbc, 2],
  ["樱花兔兔屋", 0xffaac6, 0xd95d93, 0xffdded, 0xfbbacc, 4],
  ["冬日雪兔屋", 0x8cd9ed, 0x469abf, 0xc0effc, 0xcbeafa, 6],
  ["梦幻月亮屋", 0xd3a1f5, 0x8057ba, 0xffd7a5, 0xada9e9, 8],
];
export function cabinet(scene, index) {
  const root = group(scene),
    g = group(root),
    [name, c, d, p, bg] = themes[index];
  const lit = new T.MeshBasicMaterial({ color: 0xfff8d3 });
  const lid = group(root),
    lights = group(root),
    chrome = new T.MeshStandardMaterial({
      color: 0xd9d9ee,
      metalness: 0.32,
      roughness: 0.27,
    });
  // 足座、玻璃框和天花
  box(g, d, 0, -1.23, 0, 7.17, 0.4, 4.98, 0.19);
  box(g, c, 0, -0.715, 0, 7.15, 1.16, 4.94, 0.26);
  box(g, cream, 0, -0.16, 0, 7.24, 0.32, 5.04, 0.151);
  box(lid, c, 0, 4.535, 0, 7.26, 0.56, 5.07, 0.22);
  box(lid, d, 0, 4.27, 0, 7.02, 0.13, 4.82);
  box(g, bg, 0, 2.14, -2.29, 6.7, 4.31, 0.18);
  for (let k of [-1, 1]) {
    for (let j of [-1, 1]) {
      box(g, c, k * 3.39, 2.16, j * 2.29, 0.35, 4.55, 0.4, 0.15);
      box(
        lights,
        lit,
        k * 3.36,
        2.13,
        j * 2.29 + 0.207,
        0.084,
        4.27,
        0.06,
        0.03,
      );
      cyl(g, d, k * 2.8, -1.52, j * 1.78, 0.36, 0.28);
    }
    box(g, cream, k * 3.32, 2.14, -2.12, 0.18, 4.33, 0.12);
    // 大耳灯箱
    const e = group(lid, k * 1.83, 5.18, 0.37);
    e.rotation.z = -k * 0.31;
    ball(e, cream, 0, 0.29, 0, 0.471, 0.97, 0.273);
    ball(e, c, 0, 0.38, 0.194, 0.282, 0.674, 0.115);
    for (let j = 0; j < 6; j++)
      ball(lid, cream, k * (1.92 + j * 0.263), 4.753, 2.534, 0.071);
  }
  for (let i = 0; i < 20; i++) {
    let x = -3.04 + i * 0.319;
    box(g, i % 2 ? p : cream, x, 2.17, -2.182, 0.321, 4.28, 0.03, 0);
  }
  for (let k of [-1, 1]) {
    for (let j = -2; j < 3; j++)
      ball(
        g,
        white,
        k * 2.01 + j * 0.35,
        2.49 + 0.35 * Math.cos(j * 0.89),
        -2.09,
        0.466,
        0.41,
        0.15,
      );
    box(g, white, k * 2.01, 2.338, -2.09, 2.186, 0.39, 0.25, 0.124);
    if (index === 1 || index === 4)
      for (let j = 0; j < 5; j++)
        badge(
          g,
          gold,
          k * (0.56 + j * 0.51),
          3.98 - 0.15 * (j % 2),
          -1.89,
          0.082,
        );
    if (index === 3)
      for (let j = 0; j < 5; j++)
        ball(
          g,
          white,
          k * (0.32 + j * 0.59),
          3.96 - 0.176 * (j % 2),
          -1.88,
          0.094,
        );
    if (index === 2)
      for (let j = 0; j < 6; j++)
        ball(
          g,
          d,
          k * 2.8 + 0.17 * Math.sin(j * 1.047),
          3.84 + 0.17 * Math.cos(j * 1.047),
          -1.88,
          0.13,
        );

    for (let j = 0; j < 3; j++)
      badge(
        g,
        j === 1 ? cream : gold,
        k * (0.84 + j * 0.94),
        3.42 + Math.sin(j * 4) * 0.28,
        -2.016,
        0.148 + 0.05 * j,
        index === 2 ? "heart" : "star",
      ).rotation.z = k * 0.24;
  }
  box(g, p, 0.92, -0.065, 0, 4.6, 0.14, 4.36, 0.067);
  box(g, p, -2.3, -0.065, -0.93, 1.84, 0.14, 2.5, 0.067);
  for (let j = 0; j < 8; j++)
    for (let i = 0; i < 12; i++) {
      let x = -2.96 + i * 0.536,
        z = -1.92 + j * 0.54;
      if (x < -1.3 && z > 0.23) continue;
      ball(g, (j + i) % 3 ? cream : 0xffe4b6, x, -0.012, z, 0.29, 0.074, 0.294);
    }
  box(g, d, -2.28, -0.68, 2.49, 2.03, 0.92, 0.17, 0.15);
  box(g, 0x833c5b, -2.28, -0.68, 2.572, 1.8, 0.684, 0.13, 0.128);
  box(g, p, -2.28, -0.975, 2.635, 1.76, 0.12, 0.17);
  label(
    root,
    "P R I Z E",
    -2.28,
    -0.65,
    2.656,
    2.12,
    0.62,
    "#ffebbd",
    "#ac5874",
    92,
  );
  for (let k of [-1, 1]) {
    box(g, gold, -2.29 + k * 0.891, 0.037, 1.251, 0.079, 0.097, 1.831);
    box(g, gold, -2.29, 0.037, 1.251 + k * 0.892, 1.85, 0.1, 0.076);
  }
  box(g, plum, -2.29, 0.014, 1.25, 1.74, 0.08, 1.74);
  // 实体控制台
  box(g, d, 1.04, -0.74, 2.648, 4.43, 0.578, 1.19, 0.216);
  box(g, cream, 1.04, -0.52, 2.68, 4.45, 0.332, 1.21, 0.163);
  for (let j = 0; j < 5; j++)
    box(g, d, 1.23 + j * 0.185, -0.76, 3.239, 0.071, 0.191, 0.054);
  const lever = group(root, -0.372, -0.34, 2.75);
  cyl(g, d, -0.372, -0.338, 2.75, 0.338, 0.123);
  cyl(lever, chrome, 0, 0.265, 0, 0.074, 0.54);
  ball(lever, d, 0, 0.555, 0, 0.274);
  ball(lever, cream, -0.076, 0.678, 0.211, 0.049);
  cyl(g, d, 2.363, -0.332, 2.743, 0.475, 0.135);
  const button = cyl(root, gold, 2.363, -0.206, 2.743, 0.398, 0.174);
  badge(g, c, 1.009, -0.325, 2.78, 0.223, "heart").rotation.x = -Math.PI / 2;
  // 品牌灯牌
  box(lid, d, 0, 4.932, 2.44, 6.95, 0.928, 0.31, 0.149);
  box(lid, c, 0, 5.013, 2.542, 6.83, 0.863, 0.339, 0.163);
  box(lid, cream, 0, 5.048, 2.714, 3.825, 1.008, 0.192, 0.094);
  for (let k of [-1, 1]) {
    ball(lid, cream, k * 1.76, 5.037, 2.695, 0.44, 0.503, 0.132);
    badge(lid, gold, k * 2.52, 5.055, 2.739, 0.244).rotation.z = k * 0.24;
    badge(lid, cream, k * 3.064, 5.077, 2.733, 0.129, "heart");
  }
  const brand = label(
    root,
    "岚 岚 兔",
    0,
    5.048,
    2.834,
    4.095,
    1.045,
    "#da4671",
    "#ffdaaf",
    166,
  );
  bow(lid, -1.917, 5.399, 2.919, 0.32, d).rotation.z = 0.31;
  for (let j = 0; j < 14; j++)
    ball(
      lid,
      j % 2 ? p : cream,
      -3.12 + 0.48 * j,
      4.507,
      2.584,
      0.252,
      0.206,
      0.193,
    );
  for (let k of [-1, 1]) {
    box(lid, 0xb789a1, 0, 4.05, k * 1.804, 6.52, 0.128, 0.123);
    box(lid, cream, k * 3.29, 4.034, 0, 0.163, 0.154, 4.384);
  }
  merge(lid);
  merge(g);
  merge(lights, new T.MeshBasicMaterial({ vertexColors: true }));
  const glass = new T.MeshPhysicalMaterial({
    color: 0xe5faff,
    transparent: true,
    opacity: 0.092,
    roughness: 0.16,
    depthWrite: false,
    side: T.DoubleSide,
  });
  for (let k of [-1, 1])
    box(root, glass, 3.346 * k, 2.17, 0, 0.021, 4.22, 4.413, 0);
  const shine = new T.MeshBasicMaterial({
    color: white,
    transparent: true,
    opacity: 0.21,
    depthWrite: false,
  });
  for (let k of [-1, 1])
    for (let i = 0; i < 2; i++)
      box(
        root,
        shine,
        k * 2.84 + i * 0.19,
        3.49 - k * 0.3,
        2.354,
        0.073 + i * 0.032,
        0.52 + i * 0.15,
        0.012,
      ).rotation.z = -0.436;
  const claw = group(root),
    cord = cyl(root, plum, 0, 0, 0, 0.041, 1),
    fingers = [];
  const track = box(root, chrome, 0, 4.056, 0, 0.159, 0.126, 4.327);
  cyl(claw, chrome, 0, 0.139, 0, 0.16, 0.279);
  cyl(claw, d, 0, 0, 0, 0.325, 0.265, 0.378);
  cyl(claw, cream, 0, -0.14, 0, 0.373, 0.122);
  cyl(claw, gold, 0, -0.214, 0, 0.31, 0.071);
  badge(claw, cream, 0, 0.004, 0.36, 0.092, "heart");
  for (let [x, z] of directions) {
    const f = group(claw);
    f.rotation.y = Math.atan2(x, z);
    const top = box(f, chrome, 0, 0, 0, 0.132, 1, 0.13),
      lower = box(f, chrome, 0, 0, 0, 0.113, 1, 0.117);
    const joint = ball(f, d, 0, 0, 0, 0.106),
      tip = ball(f, gold, 0, 0, 0, 0.108);
    ball(f, plum, 0, -0.2, 0.268, 0.108);
    fingers.push({ top, lower, joint, tip });
  }
  const aim = group(root),
    aimMat = new T.MeshBasicMaterial({
      color: 0xff3864,
      transparent: true,
      opacity: 0.84,
      depthTest: false,
    });
  hoop(aim, aimMat, 0, 0, 0, 0.406, 0.019).rotation.x = Math.PI / 2;
  const line = new T.Line(
    new T.BufferGeometry().setFromPoints([
      new T.Vector3(),
      new T.Vector3(0, 1, 0),
    ]),
    new T.LineDashedMaterial({
      color: 0xef4568,
      dashSize: 0.101,
      gapSize: 0.079,
      transparent: true,
      opacity: 0.82,
    }),
  );
  line.computeLineDistances();
  aim.add(line);
  function link(o, y, z, u, v) {
    o.position.set(0, (y + u) / 2, (z + v) / 2);
    o.scale.y = Math.hypot(u - y, v - z);
    o.rotation.x = Math.atan2(v - z, u - y);
  }
  function sync(m, dx, dz, tilt, camera) {
    lid.visible = brand.visible = tilt < 0.455;
    const top = tilt > 1.05;
    claw.visible = cord.visible = track.visible = !top;

    claw.position.set(m.x, m.y, m.z);
    track.position.x = m.x;
    cord.position.set(m.x, (m.y + 4.09) / 2, m.z);
    cord.scale.y = 4.09 - m.y;
    for (let { top, lower, joint, tip } of fingers) {
      const radius = 0.395 + 0.403 * m.open,
        y = -1.024 + 0.176 * m.open,
        knee = 0.626 + 0.23 * m.open;
      link(top, -0.2, 0.268, -0.564, knee);
      link(lower, -0.564, knee, y, radius);
      joint.position.set(0, -0.564, knee);
      tip.position.set(0, y, radius);
    }
    aim.visible = m.phase === "aim";
    let highest = 0,
      near = 9;
    for (let o of m.toys) {
      const h = m.head(o),
        d = Math.hypot(h.x - m.x, h.z - m.z);
      if (d < near) {
        near = d;
        highest = d < 0.54 ? h.y + 0.28 : 0.17;
      }
    }
    aim.position.set(m.x, highest, m.z);
    line.scale.y = m.y - 0.3 - highest;
    line.visible = !top;
    line.material.depthTest = false;
    line.renderOrder = 6;
    aimMat.color.set(near < (m.hard ? 0.202 : 0.337) ? 0x14a889 : 0xf04874);
    aim.children[0].renderOrder = 7;

    lever.rotation.z = -dx * 0.38;
    lever.rotation.x = dz * 0.38;
    button.position.y = m.phase === "aim" ? -0.206 : -0.29;
  }
  return { root, sync, lid, brand, button, lever };
}
