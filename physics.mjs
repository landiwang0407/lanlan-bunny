import * as C from "./cannon.mjs";
const V = C.Vec3;
export const dt = 1 / 90,
  chute = { x: -2.29, z: 1.23 };
export const directions = [0, 1, 2].map((i) => [
  Math.sin((i * 2 * Math.PI) / 3 + 0.27),
  Math.cos((i * 2 * Math.PI) / 3 + 0.27),
]);
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const smooth = (t) => t * t * (3 - 2 * t);
const slots = [
  [0, 0],
  [-1.37, -0.13],
  [1.33, 0.14],
  [-2.46, -1.39],
  [-1.21, -1.46],
  [0.23, -1.38],
  [1.76, -1.29],
  [2.56, 0.34],
  [-0.61, 1.38],
  [0.77, 1.46],
  [2.13, 1.49],
];
export class Machine {
  constructor(ids, notify = () => {}) {
    this.world = new C.World({ gravity: new V(0, -10, 0), allowSleep: true });
    this.world.solver.iterations = 12;
    Object.assign(this.world.defaultContactMaterial, {
      friction: 0.45,
      restitution: 0.045,
      contactEquationStiffness: 1e5,
    });
    this.notify = notify;
    this.toys = [];
    this.x = 0;
    this.z = 0;
    this.y = 3.79;
    this.open = 1;
    this.phase = "aim";
    this.time = 0;
    const wall = (x, y, z, w, h, d) =>
      this.world.addBody(
        new C.Body({
          shape: new C.Box(new V(w / 2, h / 2, d / 2)),
          position: new V(x, y, z),
        }),
      );
    wall(0.92, -0.13, 0, 4.6, 0.26, 4.36);
    wall(-2.3, -0.13, -0.93, 1.84, 0.26, 2.5);
    for (let k of [-1, 1]) {
      wall(k * 3.33, 1, 0, 0.22, 8, 4.6);
      wall(0, 1, k * 2.29, 6.6, 8, 0.22);
    }
    wall(-1.27, -1.06, 1.25, 0.22, 2.1, 1.86);
    wall(-2.3, -1.06, 0.21, 1.84, 2.1, 0.22);
    wall(-2.3, -1.85, 1.25, 1.84, 0.2, 1.86);
    // 爪尖为运动学探针，弹性接触力在固定步长施加，限制挤压冲量。
    this.tips = directions.map(() => {
      const b = new C.Body({
        type: C.Body.KINEMATIC,
        shape: new C.Sphere(0.108),
        collisionResponse: false,
      });
      this.world.addBody(b);
      return b;
    });
    ids
      .slice(0, slots.length)
      .forEach((id, i) => this.spawn(id, ...slots[i], i));
    for (let i = 0; i < 100; i++) this.step();
  }
  spawn(id, x, z, i = 0) {
    const size = id === 15 ? 1.13 : 1;
    const b = new C.Body({
      mass: 0.54,
      position: new V(x, 0.39 + (i % 3) * 0.08, z),
      linearDamping: 0.49,
      angularDamping: 0.84,
      sleepSpeedLimit: 0.09,
      sleepTimeLimit: 0.5,
    });
    b.addShape(
      new C.Box(new V(0.281 * size, 0.135 * size, 0.233 * size)),
      new V(0, -0.178 * size, 0),
    );
    b.addShape(new C.Sphere(0.37 * size), new V(0, 0.07 * size, 0));
    b.addShape(new C.Sphere(0.522 * size), new V(0, 0.647 * size, 0));
    b.quaternion.setFromEuler(0, Math.sin(i * 7.3) * 0.43, 0);
    this.world.addBody(b);
    const toy = { b, id, size, contacts: new Set() };
    this.toys.push(toy);
    return toy;
  }
  head(o) {
    return o.b.pointToWorldFrame(new V(0, 0.647 * o.size, 0));
  }
  move(x, z) {
    if (this.phase !== "aim") return;
    this.x = clamp(x, -2.58, 2.58);
    this.z = clamp(z, -1.59, 1.59);
  }
  drop(hard = false) {
    if (this.phase !== "aim" || !this.toys.length) return false;
    this.hard = hard;
    this.origin = [this.x, this.z];
    this.won = [];
    this.hit = null;
    this.next("down");
    return true;
  }
  next(p) {
    this.phase = p;
    this.time = 0;
    this.notify(p);
  }
  grip() {
    let best = Infinity;
    for (const o of this.toys) {
      const h = this.head(o),
        d = Math.hypot(h.x - this.x, h.z - this.z),
        up = o.b.quaternion.vmult(new V(0, 1, 0)).y;
      const score =
        d +
        0.18 * Math.abs(h.y - 0.98) +
        0.2 * (1 - up) +
        0.048 * (3 - o.contacts.size);
      if (
        o.contacts.size >= 2 &&
        score < best &&
        score < (this.hard ? 0.225 : 0.44)
      ) {
        this.hit = o;
        best = score;
      }
    }
    if (this.hit) {
      const o = this.hit;
      this.strength = this.hard ? 13.5 - best * 34 : 17.6 - best * 31;
      this.offset = this.head(o).vsub(new V(this.x, this.y - 0.78, this.z));
      o.b.wakeUp();
    }
  }
  step() {
    const p = this.phase,
      seconds = {
        down: 1.04,
        close: 0.55,
        lift: 1.12,
        carry: 1.46,
        release: 0.46,
        settle: 0.82,
        return: 1.02,
      };
    this.time += dt;
    const u = clamp(this.time / (seconds[p] || 1), 0, 1),
      q = smooth(u);
    if (p === "down") this.y = 3.79 - 2.06 * q;
    if (p === "close") this.open = 1 - q;
    if (p === "lift") this.y = 1.73 + 2.06 * q;
    if (p === "carry") {
      this.x = this.origin[0] + (chute.x - this.origin[0]) * q;
      this.z = this.origin[1] + (chute.z - this.origin[1]) * q;
    }
    if (p === "release") {
      this.open = q;
      if (q > 0.12) this.hit = null;
    }
    if (p === "return") {
      this.x = chute.x * (1 - q);
      this.z = chute.z * (1 - q);
    }
    this.tips.forEach((b, i) => {
      const [x, z] = directions[i],
        r = 0.395 + 0.403 * this.open;
      b.position.set(
        this.x + r * x,
        this.y - 1.024 + 0.176 * this.open,
        this.z + r * z,
      );
      b.aabbNeedsUpdate = true;
    });
    for (const o of this.toys) {
      const b = o.b,
        h = this.head(o),
        up = b.quaternion.vmult(new V(0, 1, 0));
      o.contacts.clear();
      if (b.sleepState !== C.Body.SLEEPING) {
        let k = this.hit === o ? 1.4 : 5.8;
        b.torque.x += -up.z * k - b.angularVelocity.x * 0.7;
        b.torque.z += up.x * k - b.angularVelocity.z * 0.7;
      }
      if (p === "close" || p === "down" || p === "lift") {
        this.tips.forEach((tip, i) => {
          const diff = h.vsub(tip.position),
            d = diff.length(),
            over = 0.522 * o.size + 0.108 - d;
          if (over <= 0) return;
          o.contacts.add(i);
          if (this.hit !== o || p !== "lift") {
            b.wakeUp();
            const f = diff.scale(Math.min(3.6, over * 19) / Math.max(0.001, d));
            b.applyForce(f, new V(0, 0.32, 0));
          }
        });
      }
      if (o === this.hit) {
        // 柔性握持，拉力超过接触承载上限时滑脱。阻尼随速度生效。
        const target = new V(this.x, this.y - 0.78, this.z).vadd(
          this.offset.scale(0.72),
        );
        const f = target.vsub(h).scale(98).vsub(b.velocity.scale(11));
        f.y += 5.4;
        if (f.length() > this.strength) f.scale(this.strength / f.length(), f);
        b.applyForce(f, new V(0, 0.15, 0));
        if (h.distanceTo(target) > 0.64) {
          this.hit = null;
          this.notify("slip");
        }
      }
    }
    this.world.step(dt);
    for (const o of [...this.toys]) {
      const v = o.b.position;
      if (v.y < -0.99 && v.x < -1.38 && v.z > 0.32) {
        this.world.removeBody(o.b);
        this.toys.splice(this.toys.indexOf(o), 1);
        if (this.hit === o) this.hit = null;
        this.won ??= [];
        this.won.push(o.id);
        this.notify("prize", o);
      }
    }
    if (u === 1 && p !== "aim") {
      if (p === "close") this.grip();
      const next = {
        down: "close",
        close: "lift",
        lift: this.hit ? "carry" : "miss",
        carry: "release",
        release: "settle",
        settle: "return",
        return: "finish",
      };
      if (p === "lift" && !this.hit) {
        this.open = 1;
        this.next("aim");
        this.notify(this.won.length ? "finish" : "miss");
      } else if (p === "return") {
        this.next("aim");
        this.notify(this.won.length ? "finish" : "miss");
      } else this.next(next[p]);
    }
  }
}
