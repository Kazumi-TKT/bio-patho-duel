/* =====================================================================
 * lang.js ― 日本語／英語の切り替え
 *
 * 【しくみ】
 *   1) カード・植物・天候・NPC の文章は、言語を切り替えた瞬間に
 *      データそのものを英語版に差し替えます（data/i18n_cards.js）。
 *      こうすると、画面を描く側のコードはそのままで英語になります。
 *   2) ボタンやログなどの画面の文言は、表示する直前に T() を通して
 *      英語に置き換えます（data/i18n_ui.js）。
 *
 * 【フォールバック】
 *   辞書に無い項目は日本語のまま出ます。訳が抜けていても画面は壊れません。
 *   自分で作ったカードも、入力したままの言葉で表示されます。
 *
 * 【訳を足したいとき】
 *   data/i18n_ui.js の UI（そのままの文）か PATTERNS（数字や名前が
 *   入る文）に1行足すだけです。カードは data/i18n_cards.js です。
 * ===================================================================== */
(function () {
  "use strict";
  var Lang = {};
  var cur = "ja";
  var JA = { cards: {}, plants: {}, weather: {}, npcs: {} };   // 日本語の控え

  function dict() {
    return (window.I18N && window.I18N.en) || {};
  }

  /* ---------- 画面の文言をその場で訳す ----------
   * 完成した文字列をそのまま渡します。辞書に無ければ日本語のまま返します。
   */
  Lang.t = function (s) {
    if (cur === "ja" || s === undefined || s === null) return s;
    var str = String(s);
    var d = dict();
    if (d.ui && Object.prototype.hasOwnProperty.call(d.ui, str)) return d.ui[str];
    var pats = d.patterns || [];
    for (var i = 0; i < pats.length; i++) {
      var m = str.match(pats[i][0]);
      if (m) {
        return pats[i][1].replace(/\$(\d)/g, function (_, n) {
          return m[+n] === undefined ? "" : m[+n];
        });
      }
    }
    return str;
  };

  /* タグ（「細菌」など）は中身の判定に使うので、表示のときだけ訳す */
  Lang.tag = function (t) {
    if (cur === "ja") return t;
    var d = dict();
    return (d.tags && d.tags[t]) || t;
  };
  Lang.tags = function (list) {
    return (list || []).map(Lang.tag);
  };
  /* カード詳細のキーワード */
  Lang.kw = function (k) {
    if (cur === "ja") return k;
    var d = dict();
    return (d.kw && d.kw[k]) || k;
  };

  /* ---------- データの差し替え ---------- */
  function keep(store, id, obj, fields) {
    if (store[id]) return;
    var bak = {};
    for (var i = 0; i < fields.length; i++) {
      var f = fields[i];
      bak[f] = (f === "text" && obj.text) ? { basic: obj.text.basic, synergy: obj.text.synergy } : obj[f];
    }
    store[id] = bak;
  }
  function put(obj, src) {
    if (!src) return;
    for (var k in src) {
      if (!Object.prototype.hasOwnProperty.call(src, k)) continue;
      if (k === "text" && src.text) {
        obj.text = obj.text || {};
        if (src.text.basic !== undefined) obj.text.basic = src.text.basic;
        if (src.text.synergy !== undefined) obj.text.synergy = src.text.synergy;
      } else {
        obj[k] = src[k];
      }
    }
  }

  var CARD_F = ["name", "text", "flavor", "study", "simplified", "keywords"];
  var PLANT_F = ["name", "family", "trait", "flavor", "study", "simplified"];
  var WX_F = ["name", "flavor", "study", "simplified"];
  var NPC_F = ["name", "flavor"];

  Lang.apply = function () {
    var d = dict();
    var en = (cur === "en");
    (window.CARD_DATA || []).forEach(function (c) {
      keep(JA.cards, c.id, c, CARD_F);
      put(c, en ? ((d.cards && d.cards[c.id]) || JA.cards[c.id]) : JA.cards[c.id]);
    });
    (window.PLANT_DATA || []).forEach(function (p) {
      keep(JA.plants, p.key, p, PLANT_F);
      put(p, en ? ((d.plants && d.plants[p.key]) || JA.plants[p.key]) : JA.plants[p.key]);
    });
    (window.WEATHER_DATA || []).forEach(function (w) {
      keep(JA.weather, w.key, w, WX_F);
      put(w, en ? ((d.weather && d.weather[w.key]) || JA.weather[w.key]) : JA.weather[w.key]);
    });
    (window.NPC_DATA || []).forEach(function (n) {
      keep(JA.npcs, n.key, n, NPC_F);
      put(n, en ? ((d.npcs && d.npcs[n.key]) || JA.npcs[n.key]) : JA.npcs[n.key]);
    });
  };

  Lang.get = function () { return cur; };
  Lang.isEN = function () { return cur === "en"; };

  Lang.set = function (code) {
    cur = (code === "en") ? "en" : "ja";
    try {
      if (window.Save && window.Save.data) {
        window.Save.data.settings.lang = cur;
        window.Save.save();
      }
    } catch (e) { /* 保存できなくても表示は切り替える */ }
    Lang.apply();
    document.documentElement.setAttribute("lang", cur);
  };

  /* 起動時：保存された設定があればそれ、無ければ端末の言語で決める */
  Lang.init = function () {
    var saved = null;
    try { saved = window.Save && window.Save.data && window.Save.data.settings.lang; } catch (e) { }
    if (saved !== "ja" && saved !== "en") {
      var nav = (navigator.language || "ja").toLowerCase();
      saved = (nav.indexOf("ja") === 0) ? "ja" : "en";
    }
    cur = saved;
    Lang.apply();
    document.documentElement.setAttribute("lang", cur);
  };

  window.Lang = Lang;
  window.T = function (s) { return Lang.t(s); };
  // 差し込みのある文：TF("{w}で強化", {w: "長雨"}) のように使う
  window.TF = function (s, vals) {
    var out = Lang.t(s);
    for (var k in vals) {
      if (Object.prototype.hasOwnProperty.call(vals, k)) out = out.split("{" + k + "}").join(vals[k]);
    }
    return out;
  };
})();
