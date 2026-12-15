// 私人素材不走网络，不写入网页缓存或 JSON 分享文件。
function store(mode, run) {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open("lanlan-local-gift", 1);
    req.onupgradeneeded = () => req.result.createObjectStore("media");
    req.onerror = () => reject(req.error);
    req.onsuccess = () => {
      const db = req.result,
        tx = db.transaction("media", mode),
        obj = tx.objectStore("media");
      const result = run(obj);
      tx.oncomplete = () => {
        db.close();
        resolve(result?.result);
      };
      tx.onerror = () => {
        db.close();
        reject(tx.error);
      };
    };
  });
}
export async function putMedia(photo, voice) {
  if (
    (photo && (!photo.type.startsWith("image/") || photo.size > 8388608)) ||
    (voice && (!voice.type.startsWith("audio/") || voice.size > 8388608))
  )
    throw Error("请使用 8 MB 以内的图片或音频");
  if (photo || voice)
    await store("readwrite", (obj) => {
      if (photo) obj.put(photo, "photo");
      if (voice) obj.put(voice, "voice");
    });
}
export async function openMedia(panel) {
  const host = document.createElement("div");
  panel.querySelector("section").before(host);
  for (let k of ["photo", "voice"]) {
    const f = await store("readonly", (obj) => obj.get(k));
    if (f && host.isConnected && panel.open) {
      let el = document.createElement(k === "photo" ? "img" : "audio");
      el.src = URL.createObjectURL(f);
      el.controls = true;
      el.className = "memory";
      host.append(el);
      panel.addEventListener(
        "close",
        () => {
          if (el.pause) el.pause();
          URL.revokeObjectURL(el.src);
        },
        { once: true },
      );
    }
  }
}
