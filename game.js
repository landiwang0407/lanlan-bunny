import { localSession } from "./session.js";
import { putMedia, openMedia } from "./media.js";
const session = localSession();
import { celebration } from "./confetti.js";
import { lounge, furnish } from "./lounge.js";
import { defaults, validate } from "./settings.js";
import * as T from "./three.js";
import {
  load,
  bunny,
  group,
  ball,
  cyl,
  box,
  mesh,
  cream,
  pink,
  gold,
  plum,
  names,
  intros,
  number,
  rarity,
  carrot,
} from "./art.js";
import { Machine, dt, clamp } from "./physics.mjs";
import { cabinet, themes } from "./cabinet.js";
const $ = (s) => document.querySelector(s),
  canvas = $("canvas"),
  panel = $("dialog");
const icons = {
  book: "M12 6Q7 2 2 5V20Q7 17 12 21Q17 17 22 20V5Q17 2 12 6V21",
  room: "M2 11L12 2L22 11H20V21H4V11ZM10 21V14H14V21",
  settings: "M3 6H21M3 12H21M3 18H21M8 4V8M15 10V14M10 16V20",
};
for (let k in icons)
  $("#" + k).innerHTML =
    '<svg viewBox="0 0 24 24"><path d="' +
    icons[k] +
    '" fill="' +
    { room: "#ff9bb2", book: "#ffe18b", settings: "none" }[k] +
    '" stroke="#7c4053" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>';
let state = {
  version: 1,
  coins: 10,
  theme: 0,
  hard: false,
  counts: Array(18).fill(0),
  records: {},
  style: {},
  round: 0,
  music: 26,
  sound: 65,
  decor: 0,
  fav: -1,
  order: [],
  track: 0,
};
const key = "lanlan.bunny.v1";
let storageWarning = false;
try {
  const raw = localStorage.getItem(key);
  if (raw) {
    const data = JSON.parse(raw);
    data.order ??= [];
    Object.assign(state, validate(data));
  }
} catch {
  try {
    const backup = localStorage.getItem(key + ".previous");
    if (backup) Object.assign(state, validate(JSON.parse(backup)));
    storageWarning = true;
  } catch {
    storageWarning = true;
  }
}
let toastTimer;
function toast(t, d = 1900) {
  clearTimeout(toastTimer);
  $("#notice").hidden = false;
  $("#notice").textContent = t;
  toastTimer = setTimeout(() => ($("#notice").hidden = true), d);
}
function save() {
  try {
    const old = localStorage.getItem(key);
    if (old && !storageWarning) localStorage.setItem(key + ".previous", old);
    localStorage.setItem(key, JSON.stringify(state));
    storageWarning = false;
  } catch {
    toast("存储空间不足，请先导出收藏");
  }
  hud();
}
const total = () => state.counts.filter(Boolean).length;
function hud() {
  $("#coins").textContent = state.coins;
  $("#book").dataset.count = total();
  $("#theme").textContent = themes[state.theme][0];
  $("#mode").textContent = state.hard ? "挑战模式" : "治愈模式";
}
let audio;
function beep(hz, d = 0.14, amp = 0.065) {
  if (!audio) return;
  let o = audio.createOscillator(),
    g = audio.createGain();
  o.frequency.value = hz;
  g.gain.setValueAtTime((amp * state.sound) / 100, audio.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + d);
  o.connect(g).connect(audio.destination);
  o.start();
  o.stop(audio.currentTime + d);
}
document.addEventListener("pointerdown", (e) => {
  audio ??= new AudioContext();
  if (audio.state === "suspended") audio.resume();
  if (e.target.closest("button")) beep(625);
});
function close() {
  panel.close();
}
function modal(title, text, actions = {}, html = "") {
  clear();
  close();
  panel.innerHTML =
    '<button class="close">×</button><h2></h2><p></p>' +
    html +
    "<section></section>";
  panel.querySelector("h2").textContent = title;
  panel.querySelector("p").textContent = text;
  panel.querySelector("button").onclick = close;
  buttons(panel.querySelector("section"), actions);
  panel.showModal();
}
function buttons(node, actions) {
  node.replaceChildren();
  for (const [text, fn] of Object.entries(actions)) {
    let b = document.createElement("button");
    b.textContent = text;
    b.onclick = fn;
    node.append(b);
  }
}
const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true }),
  scene = new T.Scene(),
  camera = new T.PerspectiveCamera(31, 1, 0.05, 110);
const sun = new T.DirectionalLight(0xfff1dd, 1.84),
  rim = new T.DirectionalLight(0xffdbed, 1.48);
sun.position.set(-4, 8, 5);
rim.position.set(3, 4, -5);
scene.add(sun, rim, new T.HemisphereLight(0xfff9ff, 0xffc7c4, 1.46));
let pixelRatio = Math.min(devicePixelRatio, 1.65),
  aspect;
function resize() {
  let w = canvas.clientWidth,
    h = canvas.clientHeight;
  aspect = w / h;
  camera.aspect = aspect;
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(pixelRatio);
  renderer.setSize(w, h, false);
}
new ResizeObserver(resize).observe($("#stage"));
resize();
const effects = celebration(scene);
const cabinets = new Map(),
  dens = new Map();
const stage = group(scene),
  toys = group(stage),
  display = group(scene);
let mode = "game",
  m,
  unit,
  focus,
  current,
  earned = [],
  action = "",
  actionEnd = 0,
  theta = 0,
  tilt = 0.213,
  zoom = 1,
  view = 0,
  drag = 0,
  spin = 0;
const angles = [
  ["正面", 0, 0.213],
  ["右侧", 1.24, 0.245],
  ["俯视", 0, 1.423],
  ["左侧", -1.24, 0.245],
  ["特写", 0, 0.38],
];
const joy = new T.Vector2(),
  keys = new Set();
function shadow(p, w) {
  const g = mesh(p, new T.PlaneGeometry(w, w * 0.82), shade, 0, 0.085, 0);
  g.rotation.x = -Math.PI / 2;
  return g;
}
const cv = document.createElement("canvas");
cv.width = cv.height = 64;
const pen = cv.getContext("2d"),
  grad = pen.createRadialGradient(32, 32, 0, 32, 32, 32);
grad.addColorStop(0, "#69243e9c");
grad.addColorStop(1, "#69243e00");
pen.fillStyle = grad;
pen.fillRect(0, 0, 64, 64);
const shade = new T.MeshBasicMaterial({
  map: new T.CanvasTexture(cv),
  transparent: true,
  depthWrite: false,
});
const floorShadow = shadow(stage, 10);
floorShadow.position.y = -1.691;
function reset() {
  keys.clear();
  joy.set(0, 0);
  $("#grab").disabled = false;
  if (unit) unit.root.visible = false;
  if (!cabinets.has(state.theme))
    cabinets.set(state.theme, cabinet(stage, state.theme));
  unit = cabinets.get(state.theme);
  unit.root.visible = true;
  toys.clear();
  const palette = [
    ["#ffe2e8", "#e2daff"],
    ["#b3b9ee", "#9986cc"],
    ["#ffcfec", "#efbed9"],
    ["#d5f5ff", "#a8ccf6"],
    ["#d6c3ff", "#ffddad"],
  ][state.theme];
  document.body.style.setProperty("--a", palette[0]);
  document.body.style.setProperty("--b", palette[1]);
  sun.color.set(
    [0xfff1dd, 0xdfdeff, 0xffdeeb, 0xdbedff, 0xffdfbd][state.theme],
  );
  const pool = [
    0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17,
  ].filter(
    (i) =>
      i < 8 ||
      (i < 14 && total() >= defaults.rareAt) ||
      (i >= 14 && total() >= defaults.hiddenAt),
  );
  let ids = Array.from(
    { length: 11 },
    (_, j) => pool[(state.round * 3 + state.theme * 2 + j) % pool.length],
  );
  if (!state.round) ids = [0, 1, 3, 4, 5, 7, 2, 6, 2, 4, 5];
  else {
    let feature = [1, 8, 9, 10, 12][state.theme];
    if (pool.includes(feature) && !ids.includes(feature)) ids[5] = feature;
    const missing = pool.find((i) => !state.counts[i] && !ids.includes(i));
    if (missing !== undefined) ids[8] = missing;
  }
  m = new Machine(ids, event);
  for (const o of m.toys) {
    let a = bunny(o.id);
    o.art = a;
    toys.add(a.root);
    a.root.scale.setScalar(o.size);
    o.shade = shadow(toys, 1.41);
  }
  setView(0);
  hud();
}
function setView(i) {
  if (m && m.phase !== "aim" && i !== 0) return;
  view = (i + angles.length) % angles.length;
  [, theta, tilt] = angles[view];
  zoom = view === 4 ? 1.53 : 1;
  $("#view").textContent = angles[view][0];
}
function toggle(next) {
  close();
  if (den) den.root.visible = false;
  mode = next;
  document.body.dataset.scene = next;
  stage.visible = next === "game";
  display.visible = !stage.visible;
  $("#prize").hidden = stage.visible;
  $("#game").hidden = !stage.visible;
  resize();
}
function play() {
  toggle("game");
  display.clear();
  if (m.toys.length === 0) reset();
  setView(0);
}
function event(phase, o) {
  session.publish(phase, o ? { id: o.id } : null);
  if (phase === "finish" || phase === "miss") session.finish();
  if (phase === "miss") {
    action = "shy";
    actionEnd = performance.now() + 1500;
  }

  if (phase === "carry" && Math.abs(theta) < 0.6) {
    theta = -0.08;
    tilt = 0.15;
  }

  const text = {
    down: "瞄准了，出发！",
    close: "轻轻抱紧…",
    lift: "慢慢升起来",
    carry: "向出口移动",
    release: "松爪啦",
    slip: "哎呀，滑走啦",
    return: "送到啦！",
    aim: "移动摇杆瞄准 · 拖动画面换视角",
  };
  if (text[phase]) $("#tip").textContent = text[phase];
  if (phase === "close" || phase === "release") beep(322, 0.3);
  if (phase === "prize") {
    toys.remove(o.art.root, o.shade);
    let i = o.id;
    state.counts[i]++;
    state.records[i] ??= Date.now();
    state.coins += state.counts[i] === 1 ? 5 : 2;
    earned.push(i);
    save();
    beep(880, 0.48);
  }
  if (phase === "finish") {
    if (earned.length) inspect(earned.shift(), true);
  }
  if (phase === "miss") {
    toast("差一点点，再试一次吧 ♡");
    beep(392, 0.35);
    $("#grab").disabled = false;
  }
}
function drop() {
  if (mode !== "game" || panel.open || m.phase !== "aim" || !m.toys.length)
    return;
  session.begin();
  m.drop(state.hard);
  state.round++;
  save();
  $("#grab").disabled = true;
  beep(416, 0.36);
  navigator.vibrate?.(16);
  if (tilt > 0.83 || Math.abs(theta) > 1.4 || zoom > 1.2) setView(0);
}
function inspect(i, win = false) {
  toggle("inspect");
  current = i;
  display.clear();
  spin = 0;
  let style = state.style[i] || {};
  actionEnd = 0;
  focus = bunny(i, style.hat, style.coat);
  display.add(focus.root);
  shadow(display, 1.9).position.y = 0.011;
  cyl(display, cream, 0, -0.09, 0, 1.07, 0.188);
  cyl(display, pink, 0, -0.199, 0, 1.05, 0.077);
  $("#rarity").textContent =
    (win ? (state.counts[i] === 1 ? "新朋友  ✦  " : "再次相遇  ✦  ") : "") +
    number(i) +
    "  ·  " +
    rarity(i) +
    "  × " +
    state.counts[i];
  $("h1").textContent = style.name || names[i];
  $("#prize p").textContent = intros[i];
  buttons($("#tools"), {
    摸摸: () => react("love"),
    喂萝卜: () => react("eat"),
    换装: () => dress(i),
    安置: () => arrange(i),
    拍照: photo,
  });
  buttons($("#actions"), {
    收藏馆: room,
    继续抓: () => {
      if (earned.length) return inspect(earned.shift(), true);
      play();
    },
  });
  if (win) {
    react("wave");
    [523, 659, 784, 1047, 1319].forEach((n, j) =>
      setTimeout(() => beep(n, 0.48), j * 94),
    );
  }
  $("#grab").disabled = false;
}
function react(a) {
  effects.burst(a);
  action = a;
  actionEnd = performance.now() + 1900;
  beep(a === "shy" ? 670 : 840, 0.19);
  setTimeout(() => beep(1090, 0.2), 115);
}
function dress(i) {
  let s = (state.style[i] ??= {});
  modal(
    "兔兔衣橱",
    "给它一个只有你知道的小名。",
    {
      保存: () => {
        s.name = $("#nick").value.trim().slice(0, 12);
        s.hat = $("#hat").selectedIndex;
        s.coat = $("#coat").selectedIndex;
        save();
        inspect(i);
      },
    },
    '<input id="nick" maxlength="12" placeholder="兔兔昵称"><select id="hat"><option>原装</option><option>蝴蝶结</option><option>小皇冠</option></select> <select id="coat"><option>原装</option><option>蜜桃粉</option><option>薄荷绿</option><option>葡萄紫</option></select>',
  );
  $("#nick").value = s.name || "";
  $("#hat").selectedIndex = s.hat || 0;
  $("#coat").selectedIndex = s.coat || 0;
}
function album() {
  modal(
    "兔兔图鉴 · " + total() + "/18",
    "收集 1 款出现稀有兔，5 款出现隐藏兔。点击已收藏的兔兔。",
    {},
    '<div class="album"></div>',
  );
  names.forEach((n, i) => {
    let b = document.createElement("button");
    b.textContent = (state.counts[i] ? "♥ " : "") + n;
    let pic = document.createElement("i");
    pic.className = "thumb";
    pic.style.backgroundPosition =
      (i % 6) * 20 + "% " + Math.floor(i / 6) * 50 + "%";
    b.prepend(pic);
    let note = document.createElement("small");
    note.textContent = state.counts[i] ? "× " + state.counts[i] : rarity(i);
    b.append(note);
    if (!state.counts[i]) {
      b.className = "locked";
      b.onclick = () => {
        panel.querySelector("p").textContent =
          number(i) +
          " · " +
          intros[i] +
          " " +
          (i < 8
            ? "在娃娃机里找到它吧。"
            : i < 14
              ? "集齐 1 款后出现。"
              : "集齐 5 款后出现。");
      };
    } else b.onclick = () => inspect(i);
    $(".album").append(b);
  });
}
let den,
  placed,
  page = 0,
  bed,
  quilt = false;
function room(select) {
  if (!idle()) return;
  if (typeof select === "number") bed = select;
  toggle("room");
  display.clear();
  spin = 0;
  quilt = false;
  if (!den || den.index !== state.decor) {
    if (den) den.root.visible = false;
    if (!dens.has(state.decor))
      dens.set(state.decor, lounge(scene, state.decor));
    den = dens.get(state.decor);
    den.index = state.decor;
  }
  den.root.visible = true;
  den.quilt.visible = false;
  placed = furnish(den, state, page, bed);
  const hero = placed.hero;
  $("#rarity").textContent =
    "兔兔收藏馆  ·  " +
    total() +
    " / 18  ·  " +
    (page + 1) +
    " / " +
    placed.pages;
  $("h1").textContent =
    hero === undefined
      ? "等你带我回家"
      : state.style[hero]?.name || names[hero];
  $("#prize p").textContent =
    hero === undefined
      ? "岚岚兔正在这里等你。"
      : "点击兔兔查看，拖动画面拍合照。";
  buttons($("#tools"), {
    盖被子: () => {
      quilt = !quilt;
      den.quilt.visible = quilt;
      beep(440);
    },
    布置: furniture,
    合照: photo,
    ...(placed.pages > 1
      ? {
          换一排: () => {
            page = (page + 1) % placed.pages;
            room();
          },
        }
      : {}),
  });
  buttons($("#actions"), { 图鉴: album, 回到娃娃机: play });
}
function furniture() {
  modal(
    "换一套软装",
    "新配色 5 星星币。同步更换窗帘、床品和地毯。",
    Object.fromEntries(
      ["草莓奶霜", "薄荷汽水", "蓝莓软糖"].map((k, i) => [
        k,
        () => {
          if (i !== state.decor) {
            if (state.coins < 5)
              return (panel.querySelector("p").textContent =
                "还需要一些星星币。");
            state.coins -= 5;
            state.decor = i;
            save();
          }
          room();
        },
      ]),
    ),
  );
}
function arrange(i) {
  const owned = state.counts.map((n, j) => (n ? j : -1)).filter((j) => j >= 0);
  modal(
    "和兔兔一起住",
    "首次遇见 · " + new Date(state.records[i]).toLocaleDateString(),
    {
      [state.fav === i ? "取消最爱" : "设为最爱"]: () => {
        state.fav = state.fav === i ? -1 : i;
        bed = undefined;
        page = 0;
        save();
        room();
      },
      放到小床: () => {
        page = 0;
        room(i);
      },
      坐秋千: () => {
        if (owned.length < 2) {
          panel.querySelector("p").textContent =
            "再带一只兔兔回家，就能一起荡秋千啦。";
          return;
        }
        const other = owned.find((j) => j !== i);
        state.order = [i, ...owned.filter((n) => n !== i)];
        page = 0;
        save();
        room(other);
      },
      换到前排: () => {
        state.order = [i, ...owned.filter((n) => n !== i)];
        page = 0;
        save();
        room(owned.find((j) => j !== i));
      },
      吹泡泡: () => {
        close();
        react("bubble");
      },
      礼物盒: gift,
    },
  );
}
function gift() {
  const today = new Date(),
    md =
      String(today.getMonth() + 1).padStart(2, "0") +
      "-" +
      String(today.getDate()).padStart(2, "0");
  let privateNote = {};
  try {
    privateNote = JSON.parse(localStorage.getItem("lanlan.letter")) || {};
  } catch {}
  const special = [privateNote.birthday, privateNote.anniversary].some(
    (v) => v && v.slice(-5) === md,
  );
  const unlocked = state.counts[13] || special || total() >= 3;
  if (unlocked && !state.gift) {
    state.gift = true;
    state.coins += 8;
    save();
  }
  modal(
    special ? "今天是特别的一天" : "兔耳信箱",
    unlocked || state.gift
      ? (privateNote.nickname || defaults.nickname) +
          "，" +
          (privateNote.letter || defaults.letter)
      : "收集 3 款兔兔、找到爱心兔，或在特别的日子打开这封信。",
    {
      收好: close,
      本机留言: () => {
        modal(
          "写给最喜欢的人",
          "只保存在这个浏览器，不随存档导出。",
          {
            保存留言: async () => {
              try {
                await putMedia($("#picture").files[0], $("#voice").files[0]);
              } catch (e) {
                panel.querySelector("p").textContent = e.message;
                return;
              }
              const obj = {};
              for (let k of ["nickname", "birthday", "anniversary", "letter"])
                obj[k] = $("#" + k).value.trim();
              localStorage.setItem("lanlan.letter", JSON.stringify(obj));
              gift();
            },
          },
          '<input id="nickname" placeholder="昵称" maxlength="16"><input id="letter" placeholder="想说的话" maxlength="180"><label>生日<input id="birthday" type="date"></label><label>纪念日<input id="anniversary" type="date"></label><label>照片<input id="picture" type="file" accept="image/*"></label><label>语音<input id="voice" type="file" accept="audio/*"></label>',
        );
        for (let k of ["nickname", "birthday", "anniversary", "letter"])
          $("#" + k).value = privateNote[k] || defaults[k];
      },
    },
  );
  if (unlocked || state.gift) openMedia(panel).catch(() => {});
}
function settings() {
  modal(
    "游戏设置",
    "拖动旋转，双指缩放。用摇杆或方向键瞄准，按空格下爪。触碰兔耳、脸颊和肚子，看看不同的反应。",
    {
      换一柜兔兔: () => {
        if (!idle()) return;
        state.round++;
        save();
        reset();
        play();
      },
      兔耳信箱: gift,
      换首曲子: () => {
        state.track = ((state.track || 0) + 1) % 3;
        save();
        close();
        toast(["棉花糖", "晴天散步", "星夜摇篮"][state.track]);
      },
      导出进度: () => {
        const a = document.createElement("a");
        a.href = URL.createObjectURL(
          new Blob([JSON.stringify(state)], { type: "application/json" }),
        );
        a.download = "lanlan.save.json";
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 2000);
      },
      恢复进度: () =>
        modal(
          "导入备份",
          "确认后替换当前游戏进度。旧存档将自动留一份本机备份。",
          {
            确认导入: async () => {
              try {
                const file = $("#file").files[0];
                if (!file || file.size > 50000) throw Error();
                let next = validate(JSON.parse(await file.text()));
                localStorage.setItem(key + ".backup", JSON.stringify(state));
                state = next;
                save();
                location.reload();
              } catch {
                panel.querySelector("p").textContent =
                  "没有读取到有效存档，已有收藏保持不变。";
              }
            },
          },
          '<input id="file" type="file" accept=".json">',
        ),
    },
    '<label>音乐<input type="range" min="0" max="100" id="music"></label><label>音效<input type="range" min="0" max="100" id="sound"></label>',
  );
  for (let k of ["music", "sound"]) {
    let slider = $("#" + k);
    slider.value = state[k];
    slider.oninput = () => {
      state[k] = Number(slider.value);
      save();
    };
  }
}

function photo() {
  renderer.render(scene, camera);
  const out = document.createElement("canvas");
  out.width = canvas.width;
  out.height = canvas.height;
  const c = out.getContext("2d"),
    g = c.createLinearGradient(0, 0, out.width, out.height);
  g.addColorStop(0, "#fff1df");
  g.addColorStop(1, "#ffd4e7");
  c.fillStyle = g;
  c.fillRect(0, 0, out.width, out.height);
  c.drawImage(canvas, 0, 0);
  c.fillStyle = "#aa4569";
  c.textAlign = "center";
  c.font = "bold " + Math.max(13, out.width * 0.027) + "px system-ui";
  c.fillText(
    "♡  岚 岚 兔  ·  LANLAN BUNNY  ♡",
    out.width / 2,
    out.height * 0.964,
  );
  const a = document.createElement("a");
  a.download = "lanlan.png";
  a.href = out.toDataURL();
  a.click();
}
function idle() {
  return m?.phase === "aim";
}
$("#home").onclick = () => {
  if (!idle()) return;
  if (mode !== "game") return play();
  modal(
    "岚岚兔 · 兔兔娃娃机",
    "每一爪都免费。第一次可以直接按「抓！」，先把岚岚兔抱回家。",
    {
      开始抓兔兔: close,
      选择机器: () => $("#theme").click(),
      我的收藏: room,
      兔耳信箱: gift,
    },
    '<div class="thumb hero"></div>',
  );
};
$("#room").onclick = () => {
  if (idle()) room();
};
$("#book").onclick = () => {
  if (idle()) album();
};
$("#coins").onclick = () =>
  idle() && modal("星星币", "第一次抓到新款 +5，重复 +2。每一爪都免费。");
$("#grab").onclick = drop;
$("#mode").onclick = () => {
  if (!idle()) return;
  state.hard = !state.hard;
  save();
  toast(state.hard ? "挑战模式 · 对准脸颊中心" : "治愈模式 · 加强抓力");
};
$("#theme").onclick = () => {
  if (idle())
    modal(
      "选择娃娃机",
      "收集不同兔兔，解锁下一间小屋。",
      Object.fromEntries(
        themes.map(([n, , , , , v], i) => [
          total() >= v ? n : n + " · " + v + " 款解锁",
          () => {
            if (total() < v) return;
            close();
            state.theme = i;
            save();
            reset();
          },
        ]),
      ),
    );
};
$("#left").onclick = () => setView(view - 1);
$("#right").onclick = $("#view").onclick = () => setView(view + 1);
$("#settings").onclick = () => {
  if (idle()) settings();
};
const pad = $("#pad"),
  pointers = new Map();
pad.onpointerdown = (e) => {
  const dir = e.target.dataset?.dir;
  if (dir && idle()) {
    let [x, z] = dir.split(",").map(Number);
    m.move(
      m.x + 0.079 * (x * Math.cos(theta) + z * Math.sin(theta)),
      m.z + 0.079 * (z * Math.cos(theta) - x * Math.sin(theta)),
    );
  }
  pad.setPointerCapture(e.pointerId);
  pad.onpointermove(e);
};
pad.onpointermove = (e) => {
  if (!pad.hasPointerCapture(e.pointerId)) return;
  const b = pad.getBoundingClientRect();
  joy
    .set(e.clientX - b.left - b.width / 2, e.clientY - b.top - b.height / 2)
    .divideScalar(b.width * 0.32)
    .clampLength(0, 1);
  pad.querySelector("i").style.transform =
    "translate(" + joy.x * 23 + "px," + joy.y * 23 + "px)";
};
function clear() {
  keys.clear();
  joy.set(0, 0);
  pad.querySelector("i").style.transform = "";
  pointers.clear();
}
pad.onlostpointercapture = clear;
addEventListener("blur", clear);
addEventListener("keydown", (e) => {
  if (panel.open) return;
  if (e.code === "Space") {
    audio ??= new AudioContext();
    audio.resume().catch(() => {});
    e.preventDefault();
    if (!e.repeat) drop();
  }
  keys.add(e.code);
});
addEventListener("keyup", (e) => keys.delete(e.code));
const span = () => {
  let [a, b] = pointers.values();
  return Math.hypot(a.x - b.x, a.y - b.y);
};
canvas.onpointerdown = (e) => {
  canvas.setPointerCapture(e.pointerId);
  pointers.set(e.pointerId, { x: e.clientX, y: e.clientY, len: 0 });
};
canvas.onpointermove = (e) => {
  let p = pointers.get(e.pointerId);
  if (!p) return;
  const dx = e.clientX - p.x,
    dy = e.clientY - p.y,
    k = pointers.size === 2 ? span() : 0;
  p.x += dx;
  p.y += dy;
  p.len += Math.abs(dx) + Math.abs(dy);
  if (k) {
    zoom = clamp((zoom * span()) / k, 0.72, 2.1);
    for (let p of pointers.values()) p.len = 99;
  } else if (mode === "game") {
    theta = clamp(theta - dx * 0.008, -1.52, 1.52);
    tilt = clamp(tilt + dy * 0.006, 0.02, 1.53);
  } else spin += dx * 0.013;
};
canvas.onpointerup = (e) => {
  let p = pointers.get(e.pointerId);
  pointers.delete(e.pointerId);
  if (!p || p.len > 8) return;
  let b = canvas.getBoundingClientRect(),
    x = (p.x - b.left) / b.width,
    y = (p.y - b.top) / b.height;
  if (mode === "inspect")
    return react(y < 0.36 ? "shy" : y > 0.65 ? "eat" : "love");
  const ray = new T.Raycaster();
  ray.setFromCamera({ x: x * 2 - 1, y: 1 - 2 * y }, camera);
  if (mode === "room") {
    if (
      ray.intersectObjects(
        den.parcels.filter((g) => g.visible),
        true,
      ).length
    ) {
      gift();
      return;
    }
    let hit = ray.intersectObjects(
      placed.list.map((o) => o.root),
      true,
    )[0]?.object;
    while (hit && hit.userData.id === undefined) hit = hit.parent;
    if (hit && state.counts[hit.userData.id]) inspect(hit.userData.id);
    return;
  }
  if (mode === "game") {
    if (ray.intersectObject(unit.button).length && tilt < 0.455) {
      drop();
      return;
    }
    let v = ray.ray.intersectPlane(
      new T.Plane(new T.Vector3(0, 1, 0), -0.98),
      new T.Vector3(),
    );
    if (v && idle()) {
      let toy = ray
        .intersectObjects(toys.children, true)
        .find((hit) => !hit.object.material.transparent);
      if (toy && !state.hard) {
        let root = toy.object;
        while (root.parent && root.parent !== toys) root = root.parent;
        let o = m.toys.find((o) => o.art.root === root);
        if (o) {
          const h = m.head(o);
          m.move(h.x, h.z);
          beep(760);
          return;
        }
      }
      m.move(v.x, v.z);
    }
  }
};
canvas.onpointercancel = clear;
canvas.onwheel = (e) => (zoom = clamp(zoom - e.deltaY * 0.001, 0.72, 2.1));
let nextGuide = 0,
  nextTick = 0,
  last = 0,
  acc = 0,
  lagFrames = 0,
  boost = 1,
  look = new T.Vector3(),
  tail = 0;
document.addEventListener("visibilitychange", () => {
  clear();
  if (document.hidden) {
    renderer.setAnimationLoop(null);
    audio?.suspend();
  } else {
    last = performance.now();
    renderer.setAnimationLoop(frame);
    audio?.resume().catch(() => {});
  }
});
const held = (a, b) => Number(keys.has(a) || keys.has(b));
function frame(time) {
  const delta = Math.min(0.065, (time - last) / 1000),
    t = time / 1000;
  last = time;
  if (delta > 0.036) lagFrames++;
  else lagFrames = Math.max(0, lagFrames - 1);
  if (lagFrames > 14 && pixelRatio > 0.9) {
    pixelRatio = Math.max(0.9, pixelRatio - 0.19);
    resize();
    lagFrames = 0;
  }
  if (mode === "game") {
    const dx = joy.x + held("ArrowRight", "KeyD") - held("ArrowLeft", "KeyA"),
      dz = joy.y + held("ArrowDown", "KeyS") - held("ArrowUp", "KeyW");
    const k = (delta * 2.21) / Math.max(1, Math.hypot(dx, dz));
    m.move(
      m.x + k * (dx * Math.cos(theta) + dz * Math.sin(theta)),
      m.z + k * (dz * Math.cos(theta) - dx * Math.sin(theta)),
    );
    acc += delta;
    while (acc >= dt) {
      m.step();
      acc -= dt;
    }
    unit.sync(m, dx, dz, tilt, camera);
    if (idle() && (dx || dz) && time > nextTick) {
      beep(318 + Math.abs(m.x) * 53, 0.079, 0.032);
      nextTick = time + 218;
    }
    if (idle() && time > nextGuide) {
      const dist = Math.min(
        ...m.toys.map((o) => {
          const h = m.head(o);
          return Math.hypot(h.x - m.x, h.z - m.z);
        }),
      );
      $("#tip").textContent =
        dist < (state.hard ? 0.2 : 0.33)
          ? "♡ 已对准  ·  按下抓取键"
          : state.hard
            ? "挑战模式 · 用摇杆微调到兔脸中心"
            : "摇杆移动  ·  点兔兔瞄准  ·  拖动转向";
      nextGuide = time + 180;
    }

    for (const o of m.toys) {
      let { position: v, quaternion: q } = o.b;
      o.art.root.quaternion.copy(q);
      o.art.root.position
        .set(0, -0.313 * o.size, 0)
        .applyQuaternion(q)
        .add(v);
      if (m.hit === o) {
        o.art.root.rotation.z += 0.094 * Math.sin(m.time * 6);
        o.art.root.rotation.x += 0.067 * Math.sin(t * 5);
      }
      o.art.pose(
        t,
        time < actionEnd && action === "shy" ? "shy" : "",
        o === m.hit ? 1 : 0,
      );
      o.shade.position.set(v.x, 0.083, v.z);
      o.shade.visible = v.y > 0.1;
      o.shade.scale.setScalar(1 / (1 + Math.max(0, v.y - 0.35) * 0.39));
    }
    const distance = Math.max(17.85, 14.27 / aspect) + 2.2;
    const closeup = [
      "down",
      "close",
      "lift",
      "carry",
      "release",
      "settle",
    ].includes(m.phase);
    const desired = closeup
      ? m.phase === "release" || m.phase === "settle"
        ? 1.39
        : 1.24
      : 1;
    boost += (desired - boost) * (1 - Math.exp(-delta * 5.4));
    let aim = new T.Vector3(0, tilt > 1.05 ? 0.79 : view === 4 ? 1.9 : 2.19, 0);
    if (closeup) {
      aim.x = m.x * 0.52;
      aim.y = m.phase === "release" || m.phase === "settle" ? 1.29 : 1.98;
    }
    if (!tail) look.copy(aim);
    tail = 1;
    let target = look.lerp(aim, 1 - Math.exp(-delta * 6));
    camera.position
      .set(
        Math.sin(theta) * Math.cos(tilt),
        Math.sin(tilt),
        Math.cos(theta) * Math.cos(tilt),
      )
      .multiplyScalar(distance / (boost * zoom * (tilt > 1.05 ? 1.02 : 1)))
      .add(target);
    camera.lookAt(target);
  } else if (mode === "inspect") {
    const a = time < actionEnd ? action : "",
      f = Math.max(0, (actionEnd - time) / 1900);
    focus.pose(t, a);
    focus.root.rotation.y = spin + Math.sin(t * 1.75) * 0.12;
    focus.root.rotation.z =
      Math.sin(t * (5 + (current % 6))) * f * (0.11 + current * 0.004);
    focus.root.position.y =
      Math.abs(Math.sin(t * (5 + (current % 4)))) *
      f *
      (0.18 + (current % 5) * 0.027);
    camera.position.set(0, 1.63, Math.max(5.13, 4.54 / aspect));
    camera.lookAt(0, 0.964, 0);
  } else if (mode === "room") {
    den.swing.rotation.x = 0.27 * Math.sin(t * 2);
    for (const [j, o] of placed.list.entries()) {
      o.pose(t, j === 0 && quilt ? "sleep" : "");
      o.root.rotation.y = Math.sin(t + j) * 0.11;
      o.root.position.y = o.y + (j === 0 && quilt ? -0.08 : 0);
    }
    spin = clamp(spin, -0.73, 0.73);
    const distance = Math.max(12.83, 13.74 / aspect) + 1.89;
    camera.position.set(
      -Math.sin(spin) * distance,
      2.1 + 0.243 * distance,
      Math.cos(spin) * distance,
    );
    camera.lookAt(0, 2.13, 0);
  }
  effects.draw(time, mode === "inspect");
  renderer.render(scene, camera);
}
try {
  await load();
  reset();
  $("#notice").hidden = true;
  if (storageWarning) toast("存档读取异常，已尝试恢复上次进度");
  renderer.setAnimationLoop(frame);
} catch (e) {
  console.error(e);
  toast("加载失败，请检查网络后刷新", 60000);
}
for (let j = 0; j < 21; j++) {
  let e = document.createElement("i");
  e.style.cssText =
    "left:" +
    ((j * 37 + 4) % 99) +
    "%;top:" +
    ((j * 21 + 14) % 99) +
    "%;animation-delay:-" +
    j * 0.37 +
    "s";
  $("#sky").append(e);
}
let beat = 0;
setInterval(() => {
  if (!audio || document.hidden || !state.music) return;
  const bars = [
    [0, 4, 7, 12, 9, 4, 7, 2, 0, 4, 9, 14, 12, 9, 7, 4],
    [12, 7, 9, 4, 5, 9, 12, 7, 5, 2, 4, 9, 7, 4, 2, 0],
    [0, 7, 12, 16, 14, 7, 9, 12, 0, 4, 7, 9, 7, 4, 2, 7],
  ];
  const osc = audio.createOscillator(),
    gain = audio.createGain(),
    t = audio.currentTime;
  osc.frequency.value =
    196 *
    Math.pow(
      2,
      (bars[(state.theme + (state.track || 0)) % 3][beat++ % 16] +
        [4, 0, 7, 2, 9][state.theme]) /
        12,
    );
  gain.gain.setValueAtTime(0, t);
  gain.gain.linearRampToValueAtTime(state.music * 0.00088, t + 0.042);
  gain.gain.exponentialRampToValueAtTime(0.00001, t + 1.42);
  osc.connect(gain).connect(audio.destination);
  osc.start();
  osc.stop(t + 1.52);
}, 478);
export function diagnostics() {
  return {
    triangles: renderer.info.render.triangles,
    calls: renderer.info.render.calls,
    textures: renderer.info.memory.textures,
    geometries: renderer.info.memory.geometries,
    pixelRatio,
    x: m.x,
    z: m.z,
    phase: m.phase,
    mode,
  };
}
if ("serviceWorker" in navigator && location.protocol === "https:")
  navigator.serviceWorker
    .register("./sw.js")
    .catch(() => toast("离线缓存暂时不可用"));
