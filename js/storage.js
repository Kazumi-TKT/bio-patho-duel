/* =====================================================================
 * js/storage.js  セーブとロード、コイン・所持カード・デッキの管理
 * ---------------------------------------------------------------------
 * localStorage が使えない環境（プライベートモードなど）でもゲームが
 * 止まらないよう、読み書きはすべて try/catch で包んでいます。
 *
 * 【保存されるもの】
 *   coins       … コイン
 *   owned       … 所持カード { カードID: 枚数 }
 *   decks       … デッキの一覧 [{ id, name, cards:[カードID…] }]
 *   currentDeck … 対戦で使うデッキのid
 *   stats       … 成績
 *   settings    … 演出の速さなどの設定
 *
 * 保存先はサイトのURLごとに分かれます。URLが変わると引き継がれないため、
 * 設定画面の書き出し・読み込みで移してください。
 * ===================================================================== */
(function () {
  "use strict";

  var KEY = "bpd_save_v1";   // 保存キー（互換のため名前はそのまま）

  // 同名カードの上限（レアリティ別）。デッキ編集と所持上限の両方に使う。
  var COPY_LIMIT = { common: 3, rare: 2, superrare: 1 };

  var DEFAULT = {
    v: 2,
    coins: 0,
    owned: {},
    decks: [],
    currentDeck: null,
    seen: {},
    customCards: [],      // カード作成画面で作ったカード
    stats: { play: 0, win: 0, lose: 0, draw: 0, firstHR: false, firstETI: false },
    settings: { fx: true, speed: "slow", lang: null }   // lang: "ja" / "en" / null（端末の言語で決める）
  };

  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  // 英語に切り替えられるよう、文の形を辞書のキーにして差し込む
  function L(s, v) {
    if (typeof window !== "undefined" && window.TF) return window.TF(s, v || {});
    var out = s;
    for (var k in (v || {})) out = out.split("{" + k + "}").join(v[k]);
    return out;
  }

  var Storage = {
    available: true,
    data: clone(DEFAULT),
    COPY_LIMIT: COPY_LIMIT,

    /* ---------- 自作カード ----------
     * 保存されている自作カードを window.CARD_DATA に加えて、
     * 図鑑・デッキ編集・対戦でそのまま使えるようにします。
     * ------------------------------------------------------------------ */
    registerCustomCards: function () {
      var list = this.data.customCards || [];
      var self = this;
      list.forEach(function (c) {
        c.custom = true;
        var i = -1;
        for (var k = 0; k < window.CARD_DATA.length; k++) {
          if (window.CARD_DATA[k].id === c.id) { i = k; break; }
        }
        if (i >= 0) window.CARD_DATA[i] = c;
        else window.CARD_DATA.push(c);
        // 自作カードはデッキ上限ぶんだけ最初から持っている扱いにする
        var lim = COPY_LIMIT[c.rarity] || 1;
        if ((self.data.owned[c.id] || 0) < lim) self.data.owned[c.id] = lim;
      });
    },

    nextCustomId: function () {
      var n = 1;
      var used = {};
      (this.data.customCards || []).forEach(function (c) { used[c.id] = true; });
      while (used["CUS-" + String(n).padStart(3, "0")]) n++;
      return "CUS-" + String(n).padStart(3, "0");
    },

    saveCustomCard: function (card) {
      var list = this.data.customCards || (this.data.customCards = []);
      var i = -1;
      for (var k = 0; k < list.length; k++) if (list[k].id === card.id) { i = k; break; }
      card.custom = true;
      if (i >= 0) list[i] = card; else list.push(card);
      this.registerCustomCards();
      this.save();
    },

    removeCustomCard: function (id) {
      this.data.customCards = (this.data.customCards || []).filter(function (c) { return c.id !== id; });
      for (var k = window.CARD_DATA.length - 1; k >= 0; k--) {
        if (window.CARD_DATA[k].id === id) window.CARD_DATA.splice(k, 1);
      }
      delete this.data.owned[id];
      // デッキからも取り除く
      (this.data.decks || []).forEach(function (d) {
        d.cards = d.cards.filter(function (x) { return x !== id; });
      });
      if (window.ImageDB) window.ImageDB.del(id);
      this.save();
    },

    limitOf: function (card) {
      return COPY_LIMIT[card.rarity] || 1;
    },

    load: function () {
      try {
        var raw = window.localStorage.getItem(KEY);
        if (raw) {
          var d = JSON.parse(raw);
          this.data = Object.assign(clone(DEFAULT), d);
          this.data.stats = Object.assign(clone(DEFAULT.stats), d.stats || {});
          this.data.settings = Object.assign(clone(DEFAULT.settings), d.settings || {});
        }
      } catch (e) {
        this.available = false;
        this.data = clone(DEFAULT);
      }
      this.initIfNeeded();
      return this.data;
    },

    // 初回起動時（またはデータが壊れていたとき）に初期デッキ2つと所持カードを用意する
    initIfNeeded: function () {
      var d = this.data;
      if (!d.decks || !d.decks.length) {
        d.decks = [
          { id: "d1", name: "バランス型", cards: window.STARTER_DECKS.balanced.slice() },
          { id: "d2", name: "共生型", cards: window.STARTER_DECKS.symbiotic.slice() }
        ];
        d.currentDeck = "d1";
      }
      if (!d.owned || !Object.keys(d.owned).length) {
        // 初期デッキ2つをどちらも組めるだけのカードを配る
        var owned = {};
        d.decks.forEach(function (deck) {
          var c = {};
          deck.cards.forEach(function (id) { c[id] = (c[id] || 0) + 1; });
          for (var id in c) owned[id] = Math.max(owned[id] || 0, c[id]);
        });
        d.owned = owned;
      }
      this.registerCustomCards();
      if (!d.currentDeck || !this.deckById(d.currentDeck)) {
        d.currentDeck = d.decks[0] ? d.decks[0].id : null;
      }
      d.v = 2;
      this.save();
    },

    save: function () {
      try {
        window.localStorage.setItem(KEY, JSON.stringify(this.data));
        return true;
      } catch (e) {
        this.available = false;
        return false;
      }
    },

    reset: function () {
      this.data = clone(DEFAULT);
      this.initIfNeeded();
    },

    /* ---------- コイン ---------- */
    addCoins: function (n) {
      this.data.coins = Math.max(0, this.data.coins + n);
      this.save();
      return this.data.coins;
    },
    canPay: function (n) { return this.data.coins >= n; },
    pay: function (n) {
      if (!this.canPay(n)) return false;
      this.data.coins -= n;
      this.save();
      return true;
    },

    /* ---------- 所持カード ---------- */
    ownedCount: function (id) { return this.data.owned[id] || 0; },
    has: function (id) { return this.ownedCount(id) > 0; },

    // カードを1枚入手する。上限を超えた分はコインに変える（ダブり変換）。
    addCard: function (card) {
      var lim = this.limitOf(card);
      var now = this.ownedCount(card.id);
      if (now >= lim) {
        var back = card.rarity === "superrare" ? 120 : card.rarity === "rare" ? 50 : 15;
        this.data.coins += back;
        this.save();
        return { duplicate: true, coins: back };
      }
      this.data.owned[card.id] = now + 1;
      this.save();
      return { duplicate: false, isNew: now === 0 };
    },

    /* ---------- デッキ ---------- */
    deckById: function (id) {
      var list = this.data.decks || [];
      for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
      return null;
    },
    currentDeckCards: function () {
      var d = this.deckById(this.data.currentDeck) || this.data.decks[0];
      return d ? d.cards.slice() : window.STARTER_DECKS.balanced.slice();
    },
    saveDeck: function (deck) {
      var cur = this.deckById(deck.id);
      if (cur) { cur.name = deck.name; cur.cards = deck.cards.slice(); }
      else this.data.decks.push({ id: deck.id, name: deck.name, cards: deck.cards.slice() });
      this.save();
    },
    newDeckId: function () {
      var n = 1;
      while (this.deckById("d" + n)) n++;
      return "d" + n;
    },
    removeDeck: function (id) {
      this.data.decks = this.data.decks.filter(function (d) { return d.id !== id; });
      if (this.data.currentDeck === id) {
        this.data.currentDeck = this.data.decks[0] ? this.data.decks[0].id : null;
      }
      this.save();
    },
    // デッキが使える状態か調べる（20枚ちょうど・所持枚数・同名上限）
    validateDeck: function (cards) {
      var errs = [];
      if (cards.length !== 20) errs.push(L("20枚ちょうどにしてください（いまは {n} 枚）", { n: cards.length }));
      var c = {};
      cards.forEach(function (id) { c[id] = (c[id] || 0) + 1; });
      for (var id in c) {
        var card = window.Engine.byId(id);
        if (!card) { errs.push(L("{id} は存在しないカードです", { id: id })); continue; }
        var lim = this.limitOf(card);
        if (c[id] > lim) errs.push(L("{c} は {n}枚までです", { c: card.name.split("（")[0].split(" (")[0], n: lim }));
        if (c[id] > this.ownedCount(id)) errs.push(L("{c} の所持枚数が足りません", { c: card.name.split("（")[0].split(" (")[0] }));
      }
      return errs;
    },

    /* ---------- 成績 ---------- */
    recordResult: function (result) {
      var s = this.data.stats;
      s.play++;
      if (result === "win") s.win++;
      else if (result === "lose") s.lose++;
      else s.draw++;
      this.save();
    },

    markSeen: function (ids) {
      var self = this;
      (ids || []).forEach(function (id) { self.data.seen[id] = true; });
      this.save();
    },

    /* ---------- 書き出し・読み込み ---------- */
    exportJSON: function () { return JSON.stringify(this.data, null, 2); },
    importJSON: function (text) {
      try {
        var d = JSON.parse(text);
        if (typeof d !== "object" || d === null) return false;
        this.data = Object.assign(clone(DEFAULT), d);
        this.data.stats = Object.assign(clone(DEFAULT.stats), d.stats || {});
        this.data.settings = Object.assign(clone(DEFAULT.settings), d.settings || {});
        this.initIfNeeded();
        return this.save();
      } catch (e) {
        return false;
      }
    }
  };

  window.Save = Storage;
  Storage.load();
})();
