export const defaults = {
  title: "岚岚兔",
  nickname: "你",
  birthday: "",
  anniversary: "",
  letter: "今天也要开心呀。累了就来看看兔兔吧。",
  hiddenAt: 5,
  rareAt: 1,
};
export function validate(d) {
  const int = (v, n) => Number.isInteger(v) && v >= 0 && v <= n;
  if (
    !d ||
    d.version !== 1 ||
    !Array.isArray(d.counts) ||
    d.counts.length !== 18 ||
    !d.counts.every((x) => int(x, 99999999)) ||
    !int(d.coins, 1e9) ||
    !int(d.theme, 4) ||
    !int(d.track ?? 0, 2) ||
    (d.gift !== undefined && typeof d.gift !== "boolean") ||
    !d.style ||
    typeof d.style !== "object" ||
    Array.isArray(d.style) ||
    !d.records ||
    typeof d.records !== "object" ||
    Array.isArray(d.records) ||
    !int(d.round, 1e8) ||
    !int(d.decor, 2) ||
    !int(d.music, 100) ||
    !int(d.sound, 100) ||
    !Number.isInteger(d.fav) ||
    d.fav < -1 ||
    d.fav > 17 ||
    typeof d.hard !== "boolean"
  )
    throw Error("存档版本或数据无效");
  for (const [i, v] of Object.entries(d.style)) {
    if (
      !int(+i, 17) ||
      i !== String(+i) ||
      !v ||
      typeof v !== "object" ||
      Array.isArray(v) ||
      !int(v.hat ?? 0, 2) ||
      !int(v.coat ?? 0, 3) ||
      typeof (v.name ?? "") !== "string" ||
      (v.name || "").length > 12
    )
      throw Error("换装记录损坏");
  }
  for (const [i, v] of Object.entries(d.records))
    if (!int(+i, 17) || !int(v, 9e13)) throw Error("记录无效");
  if (
    !Array.isArray(d.order) ||
    d.order.length > 18 ||
    !d.order.every((x) => int(x, 17)) ||
    new Set(d.order).size !== d.order.length
  )
    throw Error("展示顺序无效");
  return Object.fromEntries(
    [
      "version",
      "coins",
      "theme",
      "hard",
      "counts",
      "records",
      "style",
      "round",
      "music",
      "sound",
      "decor",
      "fav",
      "order",
      "gift",
      "track",
    ]
      .filter((k) => Object.hasOwn(d, k))
      .map((k) => [k, d[k]]),
  );
}
