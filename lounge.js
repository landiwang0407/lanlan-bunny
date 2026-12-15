import * as T from "./three.js";
import {
  ball,
  box,
  group,
  cyl,
  badge,
  bow,
  merge,
  cream,
  gold,
  pink,
  mint,
  plum,
  bunny,
  white,
} from "./art.js";
const wood = 0xb97060,
  oak = 0xf1ad78;
export function lounge(scene, index) {
  const root = group(scene),
    g = group(root),
    c = [0xfa8ba4, 0x99d6c9, 0xb49cd9][index],
    soft = [0xffd1cd, 0xcaf1e9, 0xe2dbfe][index];
  box(g, wood, 0, -0.16, 0, 7.2, 0.36, 4.55, 0.171);
  for (let i = -4; i <= 4; i++)
    box(
      g,
      i % 2 ? 0xffd49a : 0xffdea7,
      i * 0.78,
      0.042,
      0,
      0.774,
      0.11,
      4.42,
      0.044,
    );
  box(g, soft, 0, 2.398, -2.14, 7.24, 4.79, 0.29, 0.132);
  box(g, cream, 0, 4.8, -2.14, 7.32, 0.25, 0.388, 0.123);
  for (let k of [-1, 1]) {
    box(g, soft, k * 3.49, 1.29, -0.531, 0.238, 2.598, 3.22, 0.114);
    box(g, cream, k * 3.49, 2.566, -0.531, 0.29, 0.155, 3.22, 0.074);
    box(g, cream, k * 3.49, 3.578, -2.06, 0.268, 2.32, 0.35, 0.125);
  }
  // 窗、云和帘布
  box(g, 0x9bddf3, 1.69, 3.25, -1.933, 2.479, 2.144, 0.134);
  for (let j = 0; j < 4; j++)
    ball(
      g,
      white,
      1.1 + j * 0.451,
      2.66 + Math.sin(j * 2) * 0.18,
      -1.836,
      0.385,
      0.288,
      0.064,
    );
  ball(g, gold, 2.267, 3.65, -1.828, 0.316, 0.316, 0.063);
  for (let k = -1; k <= 1; k++) {
    box(g, cream, 1.69 + k * 1.25, 3.25, -1.721, 0.139, 2.32, 0.186);
    box(g, cream, 1.69, 3.25 + k * 1.1, -1.721, 2.631, 0.138, 0.185);
  }
  for (let k of [-1, 1])
    for (let j = 0; j < 3; j++)
      ball(
        g,
        j % 2 ? soft : c,
        1.69 + k * (1.24 - 0.124 * j),
        3.55,
        -1.53,
        0.132,
        0.991 - j * 0.19,
        0.116,
      ).rotation.z = -k * 0.088;
  // 双层木柜
  box(g, wood, -1.57, 2.156, -1.763, 3.514, 4.192, 0.19);
  for (let k of [-1, 1])
    box(g, oak, -1.57 + k * 1.69, 2.158, -1.232, 0.177, 4.192, 1.169, 0.081);
  for (let i = 0; i < 3; i++)
    box(
      g,
      i === 2 ? cream : oak,
      -1.57,
      0.25 + i * 2.005,
      -1.193,
      3.625,
      0.196,
      1.308,
      0.084,
    );
  bow(g, -1.56, 4.372, -0.516, 0.299, c);
  // 床、台灯、玩具和地毯
  cyl(g, c, -0.31, 0.119, 0.826, 1.261, 0.06).scale.x = 1.625;
  cyl(g, cream, -0.31, 0.154, 0.826, 1.131, 0.018).scale.x = 1.624;
  for (let k of [-1, 1])
    for (let j of [-1, 1])
      cyl(g, wood, 1.965 + k * 1.026, 0.404, -0.213 + j * 0.775, 0.107, 0.67);
  box(g, oak, 1.963, 0.444, -0.213, 2.33, 0.34, 1.85, 0.153);
  box(g, c, 1.963, 1.05, -1.041, 2.38, 1.27, 0.243, 0.112);
  box(g, cream, 1.963, 0.724, -0.185, 2.259, 0.308, 1.731, 0.149);
  box(g, soft, 1.954, 0.97, -0.682, 1.48, 0.31, 0.659, 0.148);
  badge(g, gold, 1.972, 1.44, -0.894, 0.185, "heart");
  cyl(g, wood, 2.839, 0.55, 1.476, 0.085, 0.95);
  cyl(g, oak, 2.839, 0.194, 1.476, 0.282, 0.14);
  cyl(g, 0xffbe65, 2.839, 1.164, 1.476, 0.243, 0.509, 0.411);
  ball(g, cream, 2.839, 0.935, 1.476, 0.179);
  for (let j = 0; j < 4; j++) {
    let x = -2.86 + j * 0.507;
    box(
      g,
      [mint, gold, c, 0x8dc1fa][j],
      x,
      0.37,
      1.519,
      0.47,
      0.474,
      0.47,
      0.08,
    ).rotation.y = 0.17 * Math.cos(j);
    badge(g, cream, x, 0.38, 1.77, 0.129, j % 2 ? "heart" : "star");
  }
  // 暖灯串与书柜背板。空位摆礼物盒，放上兔兔后自动让位。
  for (let j = 0; j < 10; j++) {
    let x = -3.18 + j * 0.704,
      y = 4.55 - 0.269 * Math.sin(j * 0.35);
    cyl(g, wood, x, y + 0.101, -1.938, 0.013, 0.28);
    ball(g, j % 2 ? 0xffda75 : cream, x, y - 0.06, -1.88, 0.093);
  }
  for (let j = 0; j < 4; j++) {
    const x = -2.377 + (j % 2) * 1.62,
      y = 0.35 + Math.floor(j / 2) * 2.005;
    box(g, 0xffd9af, x, y + 0.904, -1.646, 1.571, 1.746, 0.046, 0.02);
    for (let k of [-1, 1])
      badge(g, cream, x + k * 0.536, y + 1.43, -1.603, 0.119, "star");
  }
  for (let j = 0; j < 3; j++) {
    box(
      g,
      [mint, cream, gold][j],
      -2.962 + j * 0.18,
      4.57,
      -1.185,
      0.16,
      0.44 + j * 0.09,
      0.362,
      0.03,
    );
  }
  merge(g);
  const parcels = [];
  for (let j = 0; j < 4; j++) {
    const parcel = group(
      root,
      -2.377 + (j % 2) * 1.62,
      0.35 + Math.floor(j / 2) * 2.005,
      -1.038,
    );
    const color = [mint, pink, 0xb99bef, 0xfbb254][j];
    box(parcel, color, 0, 0.334, 0, 0.813, 0.668, 0.685, 0.079);
    box(parcel, color, 0, 0.669, 0, 0.882, 0.159, 0.729, 0.047);
    box(parcel, cream, 0, 0.363, 0.009, 0.125, 0.767, 0.752, 0.023);
    bow(parcel, 0, 0.839, 0.015, 0.193, cream);
    badge(parcel, cream, 0.219, 0.326, 0.351, 0.085, "heart");
    merge(parcel);
    parcels.push(parcel);
  }
  const quilt = box(root, c, 1.959, 1.097, 0.497, 2.252, 0.461, 0.627, 0.205);
  const swing = group(root, -0.042, 2.97, 1.07);
  for (let k of [-1, 1]) {
    cyl(root, oak, k * 0.888, 1.55, 1.07, 0.059, 2.911);
    cyl(swing, cream, k * 0.612, -1.18, 0, 0.029, 2.37);
  }
  box(root, wood, 0, 3.005, 1.07, 2.129, 0.146, 0.133);
  box(swing, c, 0, -2.332, 0, 1.456, 0.152, 0.79);
  const friends = group(root);
  return { root, swing, quilt, friends, parcels };
}
export function furnish(room, s, page, selected) {
  const owned = s.counts
    .map((n, i) => (n ? i : -1))
    .filter((i) => i !== -1)
    .sort((a, b) => s.order.indexOf(a) - s.order.indexOf(b));
  room.friends.clear();
  room.swing.children.slice(3).forEach((o) => room.swing.remove(o));
  const list = [],
    hero = owned.includes(selected)
      ? selected
      : owned.includes(s.fav)
        ? s.fav
        : owned[0];
  const rest = owned.filter((i) => i !== hero);
  function add(i, x, y, z, k, parent = room.friends) {
    if (i === undefined) return;
    const style = s.style[i] || {},
      a = bunny(i, style.hat, style.coat);
    parent.add(a.root);
    a.root.position.set(x, y, z);
    a.root.scale.setScalar(k);
    a.root.userData.id = i;
    list.push({ ...a, id: i, y });
  }
  add(hero, 1.963, 0.871, -0.07, 0.907);
  if (!owned.length) add(0, 1.963, 0.871, -0.07, 0.907);
  add(rest[page * 5], 0, -2.256, 0, 0.68, room.swing);
  room.parcels.forEach(
    (g, j) => (g.visible = rest[page * 5 + j + 1] === undefined),
  );
  rest
    .slice(page * 5 + 1, page * 5 + 5)
    .forEach((i, j) =>
      add(
        i,
        -2.371 + (j % 2) * 1.62,
        0.353 + Math.floor(j / 2) * 2.005,
        -1.118,
        0.864,
      ),
    );
  return { list, pages: Math.max(1, Math.ceil(rest.length / 5)), hero };
}
