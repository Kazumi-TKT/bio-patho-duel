/* =====================================================================
 * js/imagedb.js  自作カードの画像の取り込みと保存
 * ---------------------------------------------------------------------
 * ・選んだ画像をアプリ内で 512×512px の WebP に縮小・圧縮します
 * ・保存先は IndexedDB（localStorage は容量が小さいため）
 * ・読み書きはすべて失敗しても止まらないようにしています
 * ===================================================================== */
(function () {
  "use strict";

  var DB_NAME = "bpd-images";
  var STORE = "cards";
  var SIZE = 512;         // 保存する画像の一辺（px）
  var TARGET_BYTES = 50 * 1024;  // 1枚あたりの目安（50KB以下）

  var ImageDB = { available: true };

  function open() {
    return new Promise(function (resolve, reject) {
      if (!window.indexedDB) { ImageDB.available = false; reject(new Error("この環境では画像を保存できません")); return; }
      var req = window.indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = function () {
        var db = req.result;
        if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE);
      };
      req.onsuccess = function () { resolve(req.result); };
      req.onerror = function () { ImageDB.available = false; reject(req.error || new Error("IndexedDBを開けません")); };
    });
  }

  ImageDB.put = function (id, dataUrl) {
    return open().then(function (db) {
      return new Promise(function (resolve, reject) {
        var tx = db.transaction(STORE, "readwrite");
        tx.objectStore(STORE).put(dataUrl, id);
        tx.oncomplete = function () { resolve(true); };
        tx.onerror = function () { reject(tx.error); };
      });
    });
  };

  ImageDB.get = function (id) {
    return open().then(function (db) {
      return new Promise(function (resolve) {
        var tx = db.transaction(STORE, "readonly");
        var r = tx.objectStore(STORE).get(id);
        r.onsuccess = function () { resolve(r.result || null); };
        r.onerror = function () { resolve(null); };
      });
    }).catch(function () { return null; });
  };

  ImageDB.del = function (id) {
    return open().then(function (db) {
      return new Promise(function (resolve) {
        var tx = db.transaction(STORE, "readwrite");
        tx.objectStore(STORE).delete(id);
        tx.oncomplete = function () { resolve(true); };
        tx.onerror = function () { resolve(false); };
      });
    }).catch(function () { return false; });
  };

  // 保存されている画像をまとめて読み込む（起動時に使う）
  ImageDB.all = function () {
    return open().then(function (db) {
      return new Promise(function (resolve) {
        var out = {};
        var tx = db.transaction(STORE, "readonly");
        var req = tx.objectStore(STORE).openCursor();
        req.onsuccess = function () {
          var c = req.result;
          if (!c) { resolve(out); return; }
          out[c.key] = c.value;
          c.continue();
        };
        req.onerror = function () { resolve(out); };
      });
    }).catch(function () { return {}; });
  };

  /* ---------- 画像を 512×512 の WebP にする ----------
   * 中央を正方形に切り取ってから縮小し、50KB以下になるまで品質を下げます。
   * ------------------------------------------------------------------ */
  ImageDB.processFile = function (file) {
    return new Promise(function (resolve, reject) {
      if (!file) { reject(new Error("画像が選ばれていません")); return; }
      if (!/^image\//.test(file.type)) { reject(new Error("画像ファイルを選んでください")); return; }
      var url = URL.createObjectURL(file);
      var img = new Image();
      img.onload = function () {
        try {
          var cv = document.createElement("canvas");
          cv.width = SIZE; cv.height = SIZE;
          var cx = cv.getContext("2d");
          cx.fillStyle = "#15201a";
          cx.fillRect(0, 0, SIZE, SIZE);
          // 中央を正方形に切り取る
          var side = Math.min(img.width, img.height);
          var sx = (img.width - side) / 2, sy = (img.height - side) / 2;
          cx.drawImage(img, sx, sy, side, side, 0, 0, SIZE, SIZE);
          URL.revokeObjectURL(url);

          var q = 0.82, out = cv.toDataURL("image/webp", q);
          if (out.indexOf("data:image/webp") !== 0) {
            // WebPが使えない端末では JPEG で保存する
            q = 0.8; out = cv.toDataURL("image/jpeg", q);
            while (out.length * 0.75 > TARGET_BYTES && q > 0.35) {
              q -= 0.1; out = cv.toDataURL("image/jpeg", q);
            }
          } else {
            while (out.length * 0.75 > TARGET_BYTES && q > 0.3) {
              q -= 0.08; out = cv.toDataURL("image/webp", q);
            }
          }
          resolve({ dataUrl: out, bytes: Math.round(out.length * 0.75), quality: Math.round(q * 100) });
        } catch (e) { reject(e); }
      };
      img.onerror = function () { URL.revokeObjectURL(url); reject(new Error("画像を読み込めませんでした")); };
      img.src = url;
    });
  };

  // 自作カードに画像を割り当てる（起動時に呼ぶ）
  ImageDB.applyAll = function () {
    return ImageDB.all().then(function (map) {
      window.CUSTOM_IMAGES = map;
      (window.CARD_DATA || []).forEach(function (c) {
        if (c.custom && map[c.id]) c.image = map[c.id];
      });
      return map;
    });
  };

  window.ImageDB = ImageDB;
})();
