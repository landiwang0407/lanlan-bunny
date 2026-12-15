import {
  group,
  badge,
  ball,
  pink,
  gold,
  mint,
  cream,
  rose,
  carrot,
} from "./art.js";
import * as T from "./three.js";
export function celebration(scene) {
  const root = group(scene),
    bits = [],
    snack = carrot(root, 0, 0.45, 0.68);
  const glass = new T.MeshPhongMaterial({
    color: 0xc4ecff,
    transparent: true,
    opacity: 0.53,
    shininess: 118,
  });
  for (let i = 0; i < 36; i++) {
    let b = badge(
      root,
      [gold, pink, rose, mint, 0xb296ef, cream][i % 6],
      0,
      0,
      0,
      0.045 + 0.024 * (i % 3),
      i % 3 ? "star" : "heart",
    );
    bits.push(b);
  }
  const bubbles = Array.from({ length: 12 }, () =>
    ball(root, glass, 0, 0, 0, 0.105),
  );
  let start = -10000,
    type = "";
  function burst(kind) {
    type = kind;
    start = performance.now();
  }
  function draw(time, visible) {
    const age = (time - start) / 1000;
    root.visible = visible && age < 2.55;
    if (!root.visible) return;
    snack.visible = type === "eat";
    snack.position.y = 0.48 + 0.25 * Math.abs(Math.sin(age * 6));
    snack.scale.setScalar(Math.max(0, 1.1 - age * 0.55));
    bits.forEach((b, i) => {
      let f = age - (i % 5) * 0.079,
        a = 2.4 * i,
        r = 0.24 + (i % 6) * 0.32;
      b.visible =
        f >= 0 &&
        type !== "bubble" &&
        type !== "sleep" &&
        (type === "wave" || i < 12);
      b.position.set(
        Math.sign(Math.cos(a)) *
          (0.59 + Math.abs(Math.cos(a)) * r * (1 - Math.exp(-3 * f))),
        0.57 + f * (2.76 + (i % 7) * 0.29) - 1.84 * f * f,
        Math.sin(a) * 0.46 + 0.19,
      );
      b.rotation.z = f * 3 + i;
      b.rotation.y = f * 3.24;
    });
    bubbles.forEach((b, i) => {
      b.visible = type === "bubble";
      b.position.set(
        Math.sin(i * 6.95 + age) * 0.84,
        age * 0.89 - (i % 4) * 0.32 + 0.41,
        0.52 * Math.cos(i) + 0.356,
      );
    });
  }
  return { burst, draw };
}
