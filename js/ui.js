/* =====================================================================
 * js/ui.js  画面表示と操作
 * ===================================================================== */
(function () {
  "use strict";

  var UI = {
    screen: "home",
    game: null,
    deckKey: "balanced",
    npcKey: "student",
    targetMode: null,   // { card, kind:"myUnitOnOpp"|"unitOnMe"|"weather" }
    busy: false
  };

  // 自分がどちらのプレイヤーかを返す（NPC戦は常に0、オンライン対戦では部屋に入った側が1）
  function ME() { return UI.me || 0; }
  function OPP() { return ME() === 0 ? 1 : 0; }

  var TYPE_LABEL = {
    disease_agent: "病害要因", defense: "防御", symbiont: "共生微生物",
    metabolite: "分泌物質", environment: "天候", farmer: "農家",
    fertilizer: "肥料", special: "特殊", pest: "害虫"
  };
  var TYPE_SHORT = {
    disease_agent: "病", defense: "防", symbiont: "共", metabolite: "物",
    environment: "天", farmer: "農", fertilizer: "肥", special: "特", pest: "虫"
  };
  var TYPE_CLASS = {
    disease_agent: "dis", defense: "def", symbiont: "sym", metabolite: "met",
    environment: "env", farmer: "frm", fertilizer: "fer", special: "spc", pest: "pst"
  };
  var RARITY_LABEL = { common: "コモン", rare: "レア", superrare: "スーパーレア" };
  var LIFESTYLE_LABEL = {
    biotroph: "活物寄生性", hemibiotroph: "半活物寄生性", necrotroph: "殺生性"
  };

  /* ---------- 小さな道具 ---------- */
  // 画面に出る文字はほぼここを通るので、描く直前に訳す。
  // 辞書に無いものは日本語のまま出る（フォールバック）。
  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html !== undefined) e.innerHTML = window.Lang ? window.Lang.t(html) : html;
    return e;
  }
  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }
  function shortName(n) { return String(n).split("（")[0].split(" (")[0].trim(); }

  /* ---------- 画像がないときは emoji で代わりに表示 ---------- */
  function artNode(obj, big) {
    var box = el("div", big ? "bigart" : "art");
    if (obj.image) {
      var img = document.createElement("img");
      img.loading = "lazy";
      img.alt = "";
      img.src = obj.image;
      img.onerror = function () { box.innerHTML = ""; fallbackArt(box, obj); };
      box.appendChild(img);
    } else {
      fallbackArt(box, obj);
    }
    return box;
  }

  // 画像がないときの表示：微生物カードはSVGのイラスト、それ以外は絵文字
  function fallbackArt(box, obj) {
    if (window.CardArt && obj.tags && window.CardArt.has(obj)) {
      box.classList.add("svgart");
      box.innerHTML = window.CardArt.svg(obj) + window.CardArt.hostBadge(obj);
    } else {
      box.textContent = obj.emoji || "🧬";
    }
  }

  /* ---------- カードの見た目 ---------- */
  function cardNode(card, opts) {
    opts = opts || {};
    var cls = "card " + (TYPE_CLASS[card.type] || "") + " " + card.rarity;
    if (opts.mini) cls += " mini";
    if (opts.big) cls += " big";
    if (opts.locked) cls += " locked";
    if (opts.playable) cls += " playable";
    if (opts.synergy) cls += " synergy";
    var e = el("div", cls);
    e.appendChild(el("div", "cst", String(card.cost)));
    e.appendChild(el("div", "ty", TYPE_SHORT[card.type] || "？"));
    e.appendChild(artNode(card));
    e.appendChild(el("div", "nm", esc(shortName(card.name))));
    if (!opts.noTap) {
      e.addEventListener("click", function () { openCardSheet(card, opts); });
    }
    return e;
  }

  /* =====================================================================
   * カード詳細シート
   * ===================================================================== */
  function openSheet(buildFn) {
    var bg = $("sheetbg"), sh = $("sheet");
    sh.innerHTML = "";
    sh.appendChild(el("div", "grip"));
    buildFn(sh);
    bg.classList.add("open");
    sh.classList.add("open");
    sh.scrollTop = 0;
  }
  function closeSheet() {
    $("sheetbg").classList.remove("open");
    $("sheet").classList.remove("open");
  }
  UI.closeSheet = closeSheet;
  UI.openSheetCustom = openSheet;   // カード作成画面から使う

  function synergyActive(card) {
    if (!UI.game || UI.screen !== "battle") return false;
    var ctx = { me: ME(), opp: OPP(), card: card };
    var b = window.Effects.build(UI.game, ctx, card, "play");
    return b.synergyFired && b.factor >= 1;
  }

  function openCardSheet(card, opts) {
    opts = opts || {};
    openSheet(function (sh) {
      sh.appendChild(artNode(card, true));
      var head = el("div");
      head.appendChild(el("div", "", "<b style='font-size:1.02rem'>" + esc(card.name) + "</b>"));
      var line = el("div", "row wrap");
      line.style.marginTop = "4px";
      line.appendChild(el("span", "rarity " + card.rarity, RARITY_LABEL[card.rarity]));
      line.appendChild(el("span", "tag", TF("コスト {n}", { n: card.cost })));
      line.appendChild(el("span", "tag", TYPE_LABEL[card.type] || ""));
      head.appendChild(line);
      var tags = el("div");
      tags.style.marginTop = "4px";
      (card.tags || []).forEach(function (t) { tags.appendChild(el("span", "tag", esc(window.Lang.tag(t)))); });
      head.appendChild(tags);
      sh.appendChild(head);

      if (card.unit) {
        var u = card.unit;
        // 「影響：4　宿主：トマト」などの行。訳せるように部品ごとに組み立てる。
        var hosts = u.host.indexOf("all") >= 0 ? T("すべての植物") :
          u.host.map(function (h) { return window.Engine.plantByKey(h).name; }).join(T("・"));
        var wx = [];
        for (var k in (u.weather || {})) {
          var wd = window.WEATHER_DATA.filter(function (w) { return w.key === k; })[0];
          if (wd) wx.push(TF(u.weather[k] > 1 ? "{w}で強化" : "{w}で弱体化", { w: wd.name }));
        }
        var box = el("div", "eff-box");
        box.appendChild(el("div", "lbl", "病害要因のデータ"));
        if (window.CardArt && window.CardArt.shapeLabel(card)) {
          box.appendChild(el("div", "dim", T("かたち") + T("：") + esc(T(window.CardArt.shapeLabel(card)))));
        }
        var rows = [];
        rows.push(T("影響") + T("：") + "<b>" + u.power + "</b>" + T("　") + T("宿主") + T("：") + esc(hosts));
        rows.push(T("生活様式") + T("：") + T(LIFESTYLE_LABEL[u.lifestyle] || "—"));
        rows.push("PAMP" + T("：") + (u.pamp || T("なし")));
        if (u.soilborne) rows.push(T("土壌伝染性"));
        if (wx.length) rows.push(T("天候") + T("：") + esc(wx.join(T("、"))));
        box.appendChild(el("div", "", rows.join("<br>")));
        sh.appendChild(box);
      }

      var b1 = el("div", "eff-box");
      b1.appendChild(el("div", "lbl", "① 基本効果"));
      b1.appendChild(el("div", "", esc(card.text.basic)));
      sh.appendChild(b1);

      var b2 = el("div", "eff-box syn" + (synergyActive(card) ? " active" : ""));
      b2.appendChild(el("div", "lbl", T("② 相乗効果") + (synergyActive(card) ? T("（いま成立中）") : "")));
      b2.appendChild(el("div", "", esc(card.text.synergy)));
      sh.appendChild(b2);

      sh.appendChild(el("p", "flavor", T("「") + esc(card.flavor) + T("」")));

      // 相性のよい／悪いカード
      if ((card.related && card.related.length) || (card.antagonists && card.antagonists.length)) {
        var rel = el("div");
        if (card.related && card.related.length) {
          rel.appendChild(el("div", "dim", "相性の良いカード"));
          var r1 = el("div", "rel");
          card.related.forEach(function (id) {
            var c = window.Engine.byId(id);
            if (!c) return;
            var ch = el("button", "chip", id + " " + esc(shortName(c.name)));
            ch.addEventListener("click", function () { openCardSheet(c, {}); });
            r1.appendChild(ch);
          });
          rel.appendChild(r1);
        }
        if (card.antagonists && card.antagonists.length) {
          rel.appendChild(el("div", "dim", "相性の悪いカード"));
          var r2 = el("div", "rel");
          card.antagonists.forEach(function (id) {
            var c2 = window.Engine.byId(id);
            if (!c2) return;
            var ch2 = el("button", "chip bad", id + " " + esc(shortName(c2.name)));
            ch2.addEventListener("click", function () { openCardSheet(c2, {}); });
            r2.appendChild(ch2);
          });
          rel.appendChild(r2);
        }
        sh.appendChild(rel);
      }

      // 「詳しく読む」
      var more = el("div");
      more.style.display = "none";
      more.appendChild(el("div", "hr"));
      more.appendChild(el("h3", "", "詳しい解説"));
      more.appendChild(el("p", "", esc(card.study)));
      if (card.keywords && card.keywords.length) {
        var kw = el("div");
        kw.appendChild(el("div", "dim", "キーワード"));
        card.keywords.forEach(function (k) { kw.appendChild(el("span", "tag", esc(window.Lang.kw(k)))); });
        more.appendChild(kw);
      }
      if (card.simplified) {
        more.appendChild(el("h3", "", "ゲーム上の単純化"));
        more.appendChild(el("p", "dim", esc(card.simplified)));
      }
      var mb = el("button", "btn sub", "📖 詳しく読む");
      mb.addEventListener("click", function () {
        var open = more.style.display === "none";
        more.style.display = open ? "block" : "none";
        mb.textContent = T(open ? "▲ 解説を閉じる" : "📖 詳しく読む");
      });
      sh.appendChild(mb);
      sh.appendChild(more);

      // 対戦中：使うボタン
      if (opts.canPlay) {
        var pb = el("button", "btn primary", TF("このカードを使う（コスト {n}）", { n: card.cost }));
        pb.addEventListener("click", function () { closeSheet(); playFromHand(card); });
        sh.appendChild(pb);
      } else if (opts.inHand) {
        sh.appendChild(el("div", "center dim", "いまは使えません（コストや置き場所を確認してください）"));
      }
      var cb = el("button", "btn sub", "閉じる");
      cb.addEventListener("click", closeSheet);
      sh.appendChild(cb);
    });
  }
  UI.openCardSheet = openCardSheet;

  /* =====================================================================
   * 画面の切り替え
   * ===================================================================== */
  // 言語を切り替えたときなど、開いている画面をまとめて描き直す
  // 言語を切り替えたとき、対戦中のプレイヤー名も付け直す
  // （対戦の開始時に控えた名前なので、放っておくと前の言語のまま残る）
  function relabelPlayers() {
    var g = UI.game;
    if (!g || UI.mode === "online") return;   // オンラインは相手が名乗った名前をそのままにする
    g.players[0].name = T("あなた");
    g.players[0].tag = T("あなた");
    g.players[1].tag = T("相手");
    for (var i = 0; i < window.NPC_DATA.length; i++) {
      if (window.NPC_DATA[i].key === UI.npcKey) g.players[1].name = window.NPC_DATA[i].name;
    }
  }

  function renderAll() {
    relabelPlayers();
    // HTMLに直接書いてある文字（下のタブ、更新バー、タップ送りなど）をまとめて訳す
    Array.prototype.forEach.call(document.querySelectorAll("[data-ja]"), function (b) {
      b.textContent = T(b.dataset.ja);
    });
    if (UI.game && UI.screen === "battle") renderBattle();
    var map = { codex: renderCodex, home: renderHome, shop: renderShop,
                online: renderOnline, howto: renderHowto, deck: renderDeckList };
    if (map[UI.screen]) map[UI.screen]();
    if (UI.screen === "maker" && window.Maker) window.Maker.render();
  }

  function showScreen(name) {
    UI.screen = name;
    ["home", "battle", "result", "codex", "howto", "settings", "shop", "deck", "online", "maker"].forEach(function (s) {
      var e = $(s);
      if (e) e.classList.toggle("active", s === name);
    });
    if (name !== "battle") { var bt = $("battle"); if (bt) bt.classList.remove("turn-me", "turn-opp"); }
    $("nav").classList.toggle("hide", name === "battle");
    Array.prototype.forEach.call($("nav").children, function (b) {
      b.classList.toggle("on", b.dataset.screen === name);
    });
    window.scrollTo(0, 0);
    if (name === "codex") renderCodex();
    if (name === "home") renderHome();
    if (name === "shop") renderShop();
    if (name === "online") renderOnline();
    if (name === "maker") window.Maker.render();
  }
  UI.showScreen = showScreen;

  /* =====================================================================
   * ホーム画面
   * ===================================================================== */
  function renderHome() {
    var h = $("home");
    h.innerHTML = "";
    var head = el("div", "home-head");
    head.appendChild(el("div", "logo", "BIO-PATHO DUEL"));
    head.appendChild(el("div", "sub", "植物病理学 対戦カードゲーム"));
    var cw = el("div", "center");
    cw.style.marginTop = "6px";
    cw.appendChild(el("span", "coin", TF("🪙 {n} コイン", { n: window.Save.data.coins })));
    head.appendChild(cw);
    h.appendChild(head);

    h.appendChild(el("h2", "", "使うデッキ"));
    var cur = window.Save.deckById(window.Save.data.currentDeck) || window.Save.data.decks[0];
    var deckErr = cur ? window.Save.validateDeck(cur.cards) : ["デッキがありません"];
    var db = el("button", "btn sub");
    db.innerHTML = "<div style='text-align:left;width:100%'><b>🎴 " + esc(T(cur ? cur.name : "—")) +
      "</b> <small>" + TF("（{n}枚）", { n: (cur ? cur.cards.length : 0) }) + "</small>" +
      (deckErr.length ? "<br><small style='color:#ff9aa5'>⚠️ " + esc(T(deckErr[0])) + "</small>" : "") +
      "<br><small>" + T("タップしてデッキを選ぶ・編集する") + "</small></div>";
    db.addEventListener("click", function () { renderDeckList(); showScreen("deck"); });
    h.appendChild(db);

    h.appendChild(el("h2", "", "対戦相手を選ぶ"));
    window.NPC_DATA.forEach(function (n) {
      var b = el("button", "btn" + (UI.npcKey === n.key ? " primary" : " sub"));
      b.innerHTML = "<div style='text-align:left;width:100%'><b>" + n.emoji + " " + esc(n.name) +
        "</b> <small>" + TF("難易度 {s}", { s: "★".repeat(n.level) }) +
        "</small><br><small>" + esc(n.flavor) + "</small></div>";
      b.addEventListener("click", function () { UI.npcKey = n.key; renderHome(); });
      h.appendChild(b);
    });

    var start = el("button", "btn primary", "⚔️ 対戦を始める");
    start.disabled = deckErr.length > 0;
    start.addEventListener("click", startBattle);
    h.appendChild(start);
    if (deckErr.length) h.appendChild(el("p", "dim center", "デッキを20枚ちょうどにすると対戦できます。"));

    var vs = el("button", "btn sub", "🌐 友達と対戦（4桁の番号で合流）");
    vs.disabled = deckErr.length > 0;
    vs.addEventListener("click", function () { showScreen("online"); });
    h.appendChild(vs);

    h.appendChild(el("div", "hr"));
    var row = el("div", "row wrap");
    [["🛒 ショップ", "shop"], ["🎴 デッキ", "deck"], ["📚 図鑑", "codex"], ["🛠 カード作成", "maker"], ["❓ 遊び方", "howto"], ["⚙️ 設定", "settings"]]
      .forEach(function (x) {
        var b = el("button", "btn sub small", x[0]);
        b.addEventListener("click", function () {
          if (x[1] === "deck") renderDeckList();
          if (x[1] === "howto") renderHowto();
          if (x[1] === "settings") renderSettings();
          showScreen(x[1]);
        });
        row.appendChild(b);
      });
    h.appendChild(row);
    var st = window.Save.data.stats;
    h.appendChild(el("p", "dim center", TF("{p}戦 {w}勝 {l}敗 {d}分　／　カードは全 {n} 種類",
      { p: st.play, w: st.win, l: st.lose, d: st.draw, n: window.CARD_DATA.length })));
  }

  /* =====================================================================
   * カード図鑑
   * ===================================================================== */
  var codexFilter = { type: "all", rarity: "all" };
  function renderCodex() {
    var c = $("codex");
    c.innerHTML = "";
    c.appendChild(el("h1", "", "カード図鑑"));
    var have = window.CARD_DATA.filter(function (x) { return window.Save.has(x.id); }).length;
    c.appendChild(el("p", "dim", TF("カードをタップすると、効果と詳しい解説が開きます。入手済み <b>{h}</b> / {n} 種類（未入手はシルエット表示）。",
      { h: have, n: window.CARD_DATA.length })));

    var f1 = el("div", "filters");
    [["all", "すべて"]].concat(Object.keys(TYPE_LABEL).map(function (k) { return [k, TYPE_LABEL[k]]; }))
      .forEach(function (x) {
        var b = el("button", "chipbtn" + (codexFilter.type === x[0] ? " on" : ""), x[1]);
        b.addEventListener("click", function () { codexFilter.type = x[0]; renderCodex(); });
        f1.appendChild(b);
      });
    c.appendChild(f1);

    var f2 = el("div", "filters");
    [["all", "レアリティすべて"], ["common", "コモン"], ["rare", "レア"], ["superrare", "スーパーレア"]]
      .forEach(function (x) {
        var b = el("button", "chipbtn" + (codexFilter.rarity === x[0] ? " on" : ""), x[1]);
        b.addEventListener("click", function () { codexFilter.rarity = x[0]; renderCodex(); });
        f2.appendChild(b);
      });
    c.appendChild(f2);

    var list = window.CARD_DATA.filter(function (card) {
      return (codexFilter.type === "all" || card.type === codexFilter.type) &&
        (codexFilter.rarity === "all" || card.rarity === codexFilter.rarity);
    });
    var grid = el("div", "grid");
    grid.style.marginTop = "10px";
    list.forEach(function (card) {
      var n = cardNode(card, { locked: !window.Save.has(card.id) });
      if (card.custom) {
        var bd = el("div", "custombadge", "自作");
        n.appendChild(bd);
      }
      grid.appendChild(n);
    });
    c.appendChild(grid);

    c.appendChild(el("h2", "", "植物"));
    var pg = el("div", "grid");
    window.PLANT_DATA.forEach(function (p) {
      var e = el("div", "card");
      e.appendChild(artNode(p));
      e.appendChild(el("div", "nm", esc(p.name) + "<br><small>" + esc(p.family) + "</small>"));
      e.addEventListener("click", function () { openInfoSheet(p, p.name + "（" + p.family + "）", p.trait); });
      pg.appendChild(e);
    });
    c.appendChild(pg);

    c.appendChild(el("h2", "", "天候"));
    var wg = el("div", "grid");
    window.WEATHER_DATA.forEach(function (w) {
      var e = el("div", "card");
      e.appendChild(artNode(w));
      e.appendChild(el("div", "nm", esc(w.name)));
      e.addEventListener("click", function () { openInfoSheet(w, w.name, ""); });
      wg.appendChild(e);
    });
    c.appendChild(wg);
  }


  /* =====================================================================
   * ショップ（カードパック）
   * ===================================================================== */
  var PACK = {
    price: 150,
    size: 5,
    rate: { common: 78, rare: 18, superrare: 4 },   // 1〜4枚目の確率（％）
    lastRate: { rare: 85, superrare: 15 }           // 5枚目はレア以上が確定
  };

  function pickByRate(rate) {
    var total = 0, k;
    for (k in rate) total += rate[k];
    var r = Math.random() * total;
    for (k in rate) {
      r -= rate[k];
      if (r <= 0) return k;
    }
    return "common";
  }

  function randomCardOf(rarity) {
    var list = window.CARD_DATA.filter(function (c) { return c.rarity === rarity; });
    if (!list.length) list = window.CARD_DATA;
    return list[Math.floor(Math.random() * list.length)];
  }

  function drawPack() {
    var got = [];
    for (var i = 0; i < PACK.size; i++) {
      var rarity = (i === PACK.size - 1) ? pickByRate(PACK.lastRate) : pickByRate(PACK.rate);
      var card = randomCardOf(rarity);
      var res = window.Save.addCard(card);
      got.push({ card: card, res: res });
    }
    return got;
  }

  function renderShop() {
    var sc = $("shop");
    sc.innerHTML = "";
    sc.appendChild(el("h1", "", "ショップ"));
    var cw = el("div", "center");
    cw.appendChild(el("span", "coin", TF("🪙 {n} コイン", { n: window.Save.data.coins })));
    sc.appendChild(cw);

    var box = el("div", "review");
    box.appendChild(el("div", "t", TF("カードパック（{s}枚入り）　{p}コイン", { s: PACK.size, p: PACK.price })));
    box.appendChild(el("div", "dim",
      TF("1〜4枚目の確率：コモン {c}％／レア {r}％／スーパーレア {s}％", 
        { c: PACK.rate.common, r: PACK.rate.rare, s: PACK.rate.superrare }) + "<br>" +
      TF("{n}枚目は<b>レア以上が確定</b>（レア {r}％／スーパーレア {s}％）",
        { n: PACK.size, r: PACK.lastRate.rare, s: PACK.lastRate.superrare }) + "<br>" +
      T("すでに上限まで持っているカードが出たときは、コインに変わります（コモン15／レア50／スーパーレア120）。")));
    sc.appendChild(box);

    var buy = el("button", "btn primary", TF("🎴 パックを引く（{p}コイン）", { p: PACK.price }));
    buy.disabled = !window.Save.canPay(PACK.price);
    buy.addEventListener("click", function () {
      if (!window.Save.pay(PACK.price)) return;
      var got = drawPack();
      showPackResult(got);
    });
    sc.appendChild(buy);
    if (!window.Save.canPay(PACK.price)) {
      sc.appendChild(el("p", "dim center", "コインが足りません。対戦するとコインがもらえます（勝利100／引き分け60／敗北30）。"));
    }

    // 所持状況
    sc.appendChild(el("h2", "", "入手状況"));
    var total = window.CARD_DATA.length;
    var have = window.CARD_DATA.filter(function (c) { return window.Save.has(c.id); }).length;
    sc.appendChild(el("p", "", TF("図鑑：<b>{h}</b> / {n} 種類を入手", { h: have, n: total })));
    ["common", "rare", "superrare"].forEach(function (r) {
      var all = window.CARD_DATA.filter(function (c) { return c.rarity === r; });
      var h = all.filter(function (c) { return window.Save.has(c.id); }).length;
      sc.appendChild(el("div", "dim", T(RARITY_LABEL[r]) + T("：") + h + " / " + all.length));
    });

    var b = el("button", "btn sub", "ホームに戻る");
    b.addEventListener("click", function () { showScreen("home"); });
    sc.appendChild(b);
  }

  /* ---------- パックを1枚ずつめくる ----------
   * 裏向きのカードをタップすると、1枚ずつ表になります。
   * ------------------------------------------------------------------ */
  function showPackResult(got) {
    var idx = 0;
    openSheet(function (sh) {
      sh.appendChild(el("h3", "center", "🎴 カードパック"));
      var stage = el("div", "packstage");
      sh.appendChild(stage);
      var hint = el("div", "center dim", TF("カードをタップしてめくってください（{n}枚）", { n: got.length }));
      sh.appendChild(hint);
      var done = el("div");
      sh.appendChild(done);

      function showNext() {
        stage.innerHTML = "";
        if (idx >= got.length) { finish(); return; }
        var g = got[idx];
        var wrap = el("div", "packcard");
        var back = el("div", "packback", "<span>BIO<br>PATHO</span>");
        wrap.appendChild(back);
        hint.textContent = TF("{i} / {n} 枚目　タップしてめくる", { i: idx + 1, n: got.length });
        wrap.addEventListener("click", function () {
          if (wrap.classList.contains("opened")) return;
          wrap.classList.add("opened");
          back.classList.add("fx-flip");
          setTimeout(function () {
            wrap.innerHTML = "";
            var face = el("div", "packface " + g.card.rarity);
            face.appendChild(cardNode(g.card, { noTap: true, big: true }));
            var tag = el("div", "packtag " + (g.res.duplicate ? "dup" : (g.res.isNew ? "new" : "")),
              g.res.duplicate ? TF("ダブり → 🪙 +{n}", { n: g.res.coins }) :
                T(g.res.isNew ? "NEW！ はじめて入手" : "もう1枚 入手"));
            face.appendChild(tag);
            face.appendChild(el("div", "dim center", RARITY_LABEL[g.card.rarity]));
            wrap.appendChild(face);
            idx++;
            hint.textContent = T(idx >= got.length ? "すべてめくりました" : "タップして次の1枚へ");
            var go = el("button", "btn sub small", idx >= got.length ? "結果を見る" : "次の1枚 ▶");
            go.addEventListener("click", function (ev) { ev.stopPropagation(); showNext(); });
            wrap.appendChild(go);
          }, 420);
        });
        stage.appendChild(wrap);
      }

      function finish() {
        hint.textContent = "";
        stage.innerHTML = "";
        var grid = el("div", "grid");
        grid.style.justifyContent = "center";
        got.forEach(function (g) {
          var w = el("div");
          w.style.cssText = "text-align:center";
          w.appendChild(cardNode(g.card, { mini: true }));
          var t = el("div", g.res.duplicate ? "dim" : "newtag",
            g.res.duplicate ? "＋" + g.res.coins : (g.res.isNew ? "NEW!" : "追加"));
          t.style.fontSize = ".62rem";
          w.appendChild(t);
          grid.appendChild(w);
        });
        stage.appendChild(grid);
        done.innerHTML = "";
        done.appendChild(el("p", "center dim", TF("所持コイン：🪙 {n}", { n: window.Save.data.coins })));
        var again = el("button", "btn primary", TF("もう1回引く（{p}コイン）", { p: PACK.price }));
        again.disabled = !window.Save.canPay(PACK.price);
        again.addEventListener("click", function () {
          if (!window.Save.pay(PACK.price)) return;
          showPackResult(drawPack());
        });
        done.appendChild(again);
        var toDeck = el("button", "btn sub", "デッキ編集へ");
        toDeck.addEventListener("click", function () { closeSheet(); renderDeckList(); showScreen("deck"); });
        done.appendChild(toDeck);
        var cb = el("button", "btn sub", "閉じる");
        cb.addEventListener("click", function () { closeSheet(); renderShop(); });
        done.appendChild(cb);
      }

      showNext();
    });
  }

  /* =====================================================================
   * デッキ編集
   * ===================================================================== */
  var deckFilter = "all";

  function renderDeckList() {
    var d = $("deck");
    d.innerHTML = "";
    d.appendChild(el("h1", "", "デッキ"));
    d.appendChild(el("p", "dim", "対戦で使うデッキを選びます。デッキは20枚ちょうどで保存できます。"));

    window.Save.data.decks.forEach(function (deck) {
      var errs = window.Save.validateDeck(deck.cards);
      var row = el("div", "review");
      var head = el("div", "row");
      var nm = el("div", "t", esc(T(deck.name)) + "　<span class='dim'>" +
        TF("{n}枚", { n: deck.cards.length }) + "</span>" +
        (window.Save.data.currentDeck === deck.id ? "　<span class='usingtag'>" + T("使用中") + "</span>" : ""));
      nm.style.flex = "1";
      head.appendChild(nm);
      row.appendChild(head);
      if (errs.length) row.appendChild(el("div", "warn-txt", "⚠️ " + esc(T(errs[0]))));
      var btns = el("div", "row wrap");
      btns.style.marginTop = "6px";
      var use = el("button", "btn small" + (errs.length ? " sub" : " primary"), "これで戦う");
      use.disabled = errs.length > 0;
      use.addEventListener("click", function () {
        window.Save.data.currentDeck = deck.id;
        window.Save.save();
        renderDeckList();
      });
      btns.appendChild(use);
      var ed = el("button", "btn sub small", "編集");
      ed.addEventListener("click", function () { startEditDeck(deck); });
      btns.appendChild(ed);
      var cp = el("button", "btn sub small", "複製");
      cp.addEventListener("click", function () {
        var id = window.Save.newDeckId();
        window.Save.saveDeck({ id: id, name: TF("{n}のコピー", { n: deck.name }), cards: deck.cards.slice() });
        renderDeckList();
      });
      btns.appendChild(cp);
      if (window.Save.data.decks.length > 1) {
        var dl = el("button", "btn sub small", "削除");
        dl.addEventListener("click", function () {
          if (confirm(TF("「{n}」を削除しますか？", { n: deck.name }))) {
            window.Save.removeDeck(deck.id);
            renderDeckList();
          }
        });
        btns.appendChild(dl);
      }
      row.appendChild(btns);
      d.appendChild(row);
    });

    var add = el("button", "btn sub", "＋ 新しいデッキを作る");
    add.addEventListener("click", function () {
      startEditDeck({ id: window.Save.newDeckId(), name: "新しいデッキ", cards: [] });
    });
    d.appendChild(add);

    var b = el("button", "btn sub", "ホームに戻る");
    b.addEventListener("click", function () { showScreen("home"); });
    d.appendChild(b);
  }

  function startEditDeck(deck) {
    UI.editDeck = { id: deck.id, name: deck.name, cards: deck.cards.slice() };
    deckFilter = "all";
    renderDeckEdit();
    showScreen("deck");
  }

  function renderDeckEdit() {
    var d = $("deck");
    var ed = UI.editDeck;
    d.innerHTML = "";

    var head = el("div", "deckhead");
    var input = document.createElement("input");
    input.type = "text";
    input.value = ed.name;
    input.className = "deckname";
    input.addEventListener("input", function () { ed.name = input.value; });
    head.appendChild(input);
    var cnt = el("div", "deckcount" + (ed.cards.length === 20 ? " ok" : ""), TF("{n} / 20 枚", { n: ed.cards.length }));
    head.appendChild(cnt);
    d.appendChild(head);

    var errs = window.Save.validateDeck(ed.cards);
    var btns = el("div", "row wrap");
    var save = el("button", "btn small" + (errs.length ? " sub" : " primary"), "💾 保存する");
    save.disabled = errs.length > 0;
    save.addEventListener("click", function () {
      window.Save.saveDeck(ed);
      window.Save.data.currentDeck = ed.id;
      window.Save.save();
      UI.editDeck = null;
      renderDeckList();
    });
    btns.appendChild(save);
    var cancel = el("button", "btn sub small", "やめる");
    cancel.addEventListener("click", function () { UI.editDeck = null; renderDeckList(); });
    btns.appendChild(cancel);
    var clear = el("button", "btn sub small", "全部外す");
    clear.addEventListener("click", function () { ed.cards = []; renderDeckEdit(); });
    btns.appendChild(clear);
    d.appendChild(btns);
    if (errs.length) d.appendChild(el("div", "warn-txt", "⚠️ " + esc(T(errs[0]))));

    // 種類でしぼりこむ
    var f = el("div", "filters");
    [["all", "すべて"]].concat(Object.keys(TYPE_LABEL).map(function (k) { return [k, TYPE_LABEL[k]]; }))
      .forEach(function (x) {
        var b = el("button", "chipbtn" + (deckFilter === x[0] ? " on" : ""), x[1]);
        b.addEventListener("click", function () { deckFilter = x[0]; renderDeckEdit(); });
        f.appendChild(b);
      });
    d.appendChild(f);

    var counts = {};
    ed.cards.forEach(function (id) { counts[id] = (counts[id] || 0) + 1; });

    var list = window.CARD_DATA.filter(function (c) {
      return window.Save.has(c.id) && (deckFilter === "all" || c.type === deckFilter);
    });
    if (!list.length) d.appendChild(el("p", "dim", "この種類の所持カードはありません。"));

    list.forEach(function (c) {
      var inDeck = counts[c.id] || 0;
      var own = window.Save.ownedCount(c.id);
      var lim = Math.min(window.Save.limitOf(c), own);
      var row = el("div", "deckrow" + (inDeck ? " in" : ""));
      row.appendChild(cardNode(c, { mini: true }));
      var info = el("div", "dkinfo");
      info.appendChild(el("div", "dknm", esc(shortName(c.name))));
      info.appendChild(el("div", "dim", TF("コスト{c}", { c: c.cost }) + T("・") + T(RARITY_LABEL[c.rarity]) +
        T("・") + T(TYPE_LABEL[c.type]) +
        "<br>" + TF("所持 {o}枚／1デッキ {l}枚まで", { o: own, l: window.Save.limitOf(c) })));
      row.appendChild(info);
      var ctl = el("div", "dkctl");
      var minus = el("button", "btn sub small icon", "−");
      minus.disabled = inDeck <= 0;
      minus.addEventListener("click", function () {
        var i = ed.cards.indexOf(c.id);
        if (i >= 0) ed.cards.splice(i, 1);
        renderDeckEdit();
      });
      ctl.appendChild(minus);
      ctl.appendChild(el("div", "dknum", String(inDeck)));
      var plus = el("button", "btn sub small icon", "＋");
      plus.disabled = inDeck >= lim || ed.cards.length >= 20;
      plus.addEventListener("click", function () {
        ed.cards.push(c.id);
        renderDeckEdit();
      });
      ctl.appendChild(plus);
      row.appendChild(ctl);
      d.appendChild(row);
    });
  }

  function openInfoSheet(obj, title, extra) {
    openSheet(function (sh) {
      sh.appendChild(artNode(obj, true));
      sh.appendChild(el("div", "", "<b style='font-size:1.02rem'>" + esc(title) + "</b>"));
      if (extra) {
        var b = el("div", "eff-box");
        b.appendChild(el("div", "lbl", "特性"));
        b.appendChild(el("div", "", esc(extra)));
        sh.appendChild(b);
      }
      sh.appendChild(el("p", "flavor", "「" + esc(obj.flavor) + "」"));
      sh.appendChild(el("h3", "", "詳しい解説"));
      sh.appendChild(el("p", "", esc(obj.study)));
      if (obj.simplified) {
        sh.appendChild(el("h3", "", "ゲーム上の単純化"));
        sh.appendChild(el("p", "dim", esc(obj.simplified)));
      }
      var cb = el("button", "btn sub", "閉じる");
      cb.addEventListener("click", closeSheet);
      sh.appendChild(cb);
    });
  }

  /* =====================================================================
   * 対戦画面
   * ===================================================================== */
  /* ---------- 演出のテンポ ----------
   * 設定の「演出の速さ」で1ステップの待ち時間を変える。
   * "tap" にすると、タップするまで次に進まない（じっくり読みたいとき用）。
   * ------------------------------------------------------------------ */
  var SPEEDS = { slow: 1500, normal: 1000, fast: 500, tap: 0 };
  var SPEED_LABEL = { slow: "ゆっくり", normal: "ふつう", fast: "はやい", tap: "タップで進む" };
  var SPEED_ORDER = ["slow", "normal", "fast", "tap"];

  function speedKey() {
    var k = window.Save.data.settings.speed;
    return SPEEDS[k] === undefined ? "slow" : k;
  }

  // 1ステップ待ってから次へ進む
  function waitStep(cb, scale) {
    var k = speedKey();
    if (k === "tap") {
      var ov = $("tapnext");
      ov.classList.add("on");
      ov.onclick = function () {
        ov.classList.remove("on");
        ov.onclick = null;
        cb();
      };
      return;
    }
    setTimeout(cb, Math.round(SPEEDS[k] * (scale || 1)));
  }

  /* ---------- 横から流れるキャプション ----------
   * ターンの交代、天候の変化、試合開始などの「場面の切り替え」を知らせます。
   * ------------------------------------------------------------------ */
  function showBanner(text, kind, cb) {
    var bar = $("banner");
    if (!bar) { if (cb) cb(); return; }
    bar.className = "banner " + (kind || "");
    bar.innerHTML = esc(T(text));   // el() を通らないのでここで訳す
    // いったん消してから入れ直すことで、同じ文でも必ず動かす
    bar.classList.remove("in");
    void bar.offsetWidth;
    bar.classList.add("in");
    var hold = speedKey() === "tap" ? 900 : Math.max(900, SPEEDS[speedKey()] * 1.1);
    setTimeout(function () { bar.classList.remove("in"); }, hold);
    if (cb) setTimeout(cb, Math.min(hold, 1100));
  }
  UI.showBanner = showBanner;

  // 手番が替わったことを知らせる
  function turnBanner(who, cb) {
    var mine = (who === ME());
    showBanner(T(mine ? "あなたのターン" : "相手のターン"), mine ? "me" : "opp", cb);
  }

  // 演出用の短い待ち（「タップで進む」でも自動で進む長さ）
  function pause(ms, cb) {
    var k = speedKey();
    var scale = k === "fast" ? 0.6 : (k === "normal" ? 0.85 : 1);
    setTimeout(cb, Math.round(ms * scale));
  }

  // 指定したカード（通し番号）を一時的に光らせる
  function highlight(uids, cls, ms, cb) {
    UI.hlUids = {};
    (uids || []).forEach(function (u) { if (u) UI.hlUids[u] = cls; });
    renderBattle();
    pause(ms || 700, function () {
      UI.hlUids = null;
      renderBattle();
      if (cb) cb();
    });
  }

  function fx(text) {
    if (!window.Save.data.settings.fx) return;
    var box = $("fx");
    var e = el("div", "fx-txt", esc(text));
    box.innerHTML = "";
    box.appendChild(e);
    setTimeout(function () { if (box.firstChild === e) box.innerHTML = ""; }, 1100);
  }

  /* ---------- 実況エリア（中段）に1行流す ---------- */
  function announce(text, kind) {
    UI.feed = UI.feed || [];
    UI.feed.push({ text: T(text), kind: kind || "" });
    if (UI.feed.length > 12) UI.feed.shift();
    renderFeed();
  }
  function renderFeed() {
    var box = $("feed");
    if (!box) return;
    box.innerHTML = "";
    (UI.feed || []).slice(-4).forEach(function (f, idx, arr) {
      var e = el("div", "fd " + f.kind + (idx === arr.length - 1 ? " now" : ""), esc(f.text));
      box.appendChild(e);
    });
    box.scrollTop = box.scrollHeight;
  }

  // 直前の操作で増えたログを1行ずつ流す
  function flushLogs(from, cb, skip) {
    var lines = UI.game.log.slice(from).filter(function (t) {
      return t !== skip && t.indexOf("― ") !== 0;
    });
    var i = 0;
    (function next() {
      if (i >= lines.length) { cb(); return; }
      announce(lines[i++], "log");
      renderBattle();
      waitStep(next, 0.6);
    })();
  }

  /* ---------- エンドフェーズの手順を1つずつ処理する ---------- */
  function runSteps(steps, onDone) {
    var i = 0;
    (function next() {
      if (i >= steps.length) { onDone(); return; }
      var s = steps[i++];
      if (UI.game.over && s.kind !== "turnend") { onDone(); return; }
      if (!s.text) {
        if (s.kind === "turnend") {
          // ここで天候が変わったり、手番が交代したりする
          var wxB = UI.game.weather, actB = UI.game.active;
          s.run();
          renderBattle();
          var afterWx = function () {
            if (!UI.game.over && UI.game.active !== actB) turnBanner(UI.game.active, next);
            else next();
          };
          if (UI.game.weather !== wxB) {
            weatherTransition(wxB, UI.game.weather, function () {
              weatherImpact(wxB, UI.game.weather, afterWx);
            });
          } else afterWx();
          return;
        }
        var bf = uidSnapshot();
        s.run();
        markNew(bf);
        renderBattle();
        collectGhosts();
        next();
        return;
      }
      // ---- QS上昇：テロップ → 対象の細菌 → QSの数値、の順に見せる ----
      if (s.kind === "qs") {
        announce(s.text, "qs");
        renderBattle();
        showBanner("QS上昇！", "qs", function () {
          highlight(s.uids, "fx-qs", 900, function () {
            var mark = UI.game.log.length;
            s.run();
            UI.qsBurst = { who: s.who, gain: s.gain, until: Date.now() + 1400 };
            renderBattle();
            pause(1300, function () {
              UI.qsBurst = null;
              renderBattle();
              flushLogs(mark, next);
            });
          });
        });
        return;
      }

      announce(s.text, s.kind);
      if (s.kind === "damage") fx(s.text.split("（")[0]);
      renderBattle();
      // 攻撃するユニットを相手のほうへ動かす
      if ((s.kind === "damage" || s.kind === "blocked") && s.uid) {
        var el2 = document.querySelector('#battle [data-uid="' + s.uid + '"]');
        if (el2) el2.classList.add(s.attacker === ME() ? "fx-strike-up" : "fx-strike-down");
      }
      var applyStep = function () {
        var mark = UI.game.log.length;
        var before = uidSnapshot();
        s.run();
        markNew(before);
        renderBattle();
        collectGhosts();
        flushLogs(mark, next);
      };
      var afterStrike = function () {
        // ---- 守りの演出：PTIや植物の特性が効いたカードを目立たせる ----
        var hasDefense = s.pti || s.trait || s.kind === "blocked";
        if (!hasDefense) {
          if (s.kind === "damage") {
            var bars = document.querySelectorAll("#battle .hpbar");
            var bar = (s.defender === ME()) ? bars[bars.length - 1] : bars[0];
            if (bar) bar.classList.add("fx-hit");
          }
          applyStep();
          return;
        }
        var label = s.pti ? T("PTI：受容体がPAMPを認識して防いだ")
          : (s.trait ? TF("{t} で弱めた", { t: T(s.traitLabel || "植物の特性") }) : T("影響を抑えた"));
        announce(label, "blocked");
        if (s.ptiUid) {
          UI.hlUids = {};
          UI.hlUids[s.ptiUid] = "fx-defend";
        }
        if (s.trait) UI.defendPlant = s.defender;
        var u2 = document.querySelector('#battle [data-uid="' + s.uid + '"]');
        if (u2) u2.classList.add("fx-guard");
        renderBattle();
        pause(900, function () {
          UI.hlUids = null;
          UI.defendPlant = null;
          if (s.kind === "damage") {
            var bars2 = document.querySelectorAll("#battle .hpbar");
            var bar2 = (s.defender === ME()) ? bars2[bars2.length - 1] : bars2[0];
            if (bar2) bar2.classList.add("fx-hit");
          }
          applyStep();
        });
      };
      waitStep(afterStrike);
    })();
  }

  /* ---------- カードを画面の中央に大きく見せる ---------- */
  function showReveal(who, card, cb) {
    var g = UI.game;
    var ov = $("reveal");
    ov.innerHTML = "";
    var box = el("div", "reveal-box");
    box.appendChild(el("div", "reveal-who " + (g.first === who ? "first" : "second"),
      TF("{n}　{o}", { n: (who === ME() ? T("あなた") : esc(g.players[OPP()].name)),
        o: T(g.first === who ? "先攻" : "後攻") })));
    box.appendChild(cardNode(card, { noTap: true, big: true }));
    box.appendChild(el("div", "reveal-eff", esc(card.text.basic)));
    ov.appendChild(box);
    ov.classList.add("on");
    waitStep(function () {
      ov.classList.remove("on");
      ov.innerHTML = "";
      cb();
    }, 1.2);
  }

  /* ---------- 試合開始の案内 ---------- */
  function showStartOverlay(cb) {
    var g = UI.game;
    var wi = g.weatherInfo();
    var f = g.players[g.first], sc = g.players[g.opp(g.first)];
    var nameOf = function (p) { return p.index === ME() ? T("あなた") : p.name; };
    var ov = $("reveal");
    ov.innerHTML = "";
    var box = el("div", "reveal-box start");
    box.appendChild(el("div", "start-title", "ゲームスタート！"));
    box.appendChild(el("div", "start-wx", wi.emoji + TF("　現在の天候：<b>{w}</b>", { w: esc(wi.name) })));
    box.appendChild(el("div", "start-row first", TF("先攻　<b>{n}</b>（{p}）", { n: esc(nameOf(f)), p: esc(f.plant.name) })));
    box.appendChild(el("div", "start-row second", TF("後攻　<b>{n}</b>（{p}）", { n: esc(nameOf(sc)), p: esc(sc.plant.name) })));
    ov.appendChild(box);
    ov.classList.add("on");
    waitStep(function () {
      ov.classList.remove("on");
      ov.innerHTML = "";
      cb();
    }, 1.8);
  }

  /* ---------- 天候の切り替え演出 ----------
   * いまの天候アイコンを中央に大きく出して消し、新しい天候が現れる。
   * 「場面が変わった」ことを、盤面を見る前に分からせるための演出です。
   * ------------------------------------------------------------------ */
  // 速度設定を、長い演出の伸び縮みの倍率に変える。
  // 「速い」でもテンポが崩れない程度にとどめている。
  function fxScale() {
    var k = speedKey();
    if (k === "fast") return 0.78;
    if (k === "normal") return 1;
    return 1.15;   // ゆっくり／タップ送り
  }

  function weatherInfoOf(key) {
    for (var i = 0; i < window.WEATHER_DATA.length; i++) {
      if (window.WEATHER_DATA[i].key === key) return window.WEATHER_DATA[i];
    }
    return window.WEATHER_DATA[0];
  }

  function weatherTransition(oldKey, newKey, cb) {
    var ov = $("wxfx");
    if (!ov || oldKey === newKey) { cb(); return; }
    var a = weatherInfoOf(oldKey), b = weatherInfoOf(newKey);
    ov.innerHTML = "";
    ov.className = "on wx-" + newKey;
    var box = el("div", "wxbox");
    var oldEl = el("div", "wxold");
    oldEl.innerHTML = "<div class='wxicon'>" + a.emoji + "</div><div class='wxname'>" + esc(a.name) + "</div>";
    var newEl = el("div", "wxnew");
    newEl.innerHTML = "<div class='wxicon'>" + b.emoji + "</div><div class='wxname'>" + esc(b.name) + "</div>";
    var ray = el("div", "wxray");
    box.appendChild(ray);
    box.appendChild(oldEl);
    box.appendChild(newEl);
    ov.appendChild(box);
    ov.appendChild(el("div", "wxlead", "天候が変わる"));

    var scale = fxScale();
    var total = Math.round(3000 * scale);
    ov.style.setProperty("--wxs", scale);
    announce(TF("天候が {w} に変わった", { w: b.name }), "wx");
    setTimeout(function () {
      ov.className = "";
      ov.innerHTML = "";
      ov.style.removeProperty("--wxs");
      renderBattle();
      cb();
    }, total);
  }

  /* ---------- どのユニットの影響が変わったかを見せる ----------
   * SA/JAシグナル、殺菌剤、細胞壁分解酵素、ETIなど、ユニットの影響値を
   * 動かすカードを使ったあとに、変わったユニットを1体ずつ光らせます。
   * 「どのカードが、どの菌に、いくつ効いたか」を見えるようにするための表示です。
   * ------------------------------------------------------------------ */
  function powerSnapshot() {
    var g = UI.game, m = {};
    if (!g) return m;
    [0, 1].forEach(function (i) {
      g.players[i].disease.forEach(function (u) { m[u.uid] = u.card.unit.power + u.bonus; });
    });
    return m;
  }

  function powerChanges(before, cb) {
    var g = UI.game;
    if (!g) { cb(); return; }
    var list = [];
    [0, 1].forEach(function (i) {
      g.players[i].disease.forEach(function (u) {
        var b = before[u.uid];
        var now = u.card.unit.power + u.bonus;
        if (b !== undefined && b !== now) {
          list.push({ uid: u.uid, from: b, to: now, name: shortName(u.card.name) });
        }
      });
    });
    if (!list.length) { cb(); return; }
    var i = 0;
    (function nextOne() {
      if (i >= list.length) { UI.hlUids = null; renderBattle(); cb(); return; }
      var x = list[i++];
      var down = x.to < x.from;
      announce(TF(down ? "{n} の影響 {a} → {b}（弱まった）" : "{n} の影響 {a} → {b}（強まった）",
        { n: x.name, a: x.from, b: Math.max(0, x.to) }), down ? "blocked" : "damage");
      highlight([x.uid], down ? "fx-weaken" : "fx-boost", 800, nextOne);
    })();
  }

  /* ---------- 天候の影響を1体ずつ見せる ----------
   * 天候が変わったとき、強くなる菌・弱くなる菌を順番に光らせます。
   * ------------------------------------------------------------------ */
  function weatherImpact(oldW, newW, cb) {
    var g = UI.game;
    if (!g || oldW === newW) { cb(); return; }
    var list = [];
    [0, 1].forEach(function (di) {
      g.players[di].disease.forEach(function (u) {
        var w = u.card.unit.weather || {};
        var a = w[oldW] || 1, b = w[newW] || 1;
        if (a !== b) list.push({ uid: u.uid, up: b > a, name: shortName(u.card.name), mul: b });
      });
    });
    if (!list.length) { cb(); return; }
    var i = 0;
    (function nextOne() {
      if (i >= list.length) { UI.hlUids = null; renderBattle(); cb(); return; }
      var x = list[i++];
      announce(TF(x.up ? "{n} は {w} で強くなった（×{m}）" : "{n} は {w} で弱くなった（×{m}）",
        { n: x.name, w: g.weatherInfo().name, m: x.mul }), x.up ? "damage" : "blocked");
      highlight([x.uid], x.up ? "fx-wx-up" : "fx-wx-down", 850, nextOne);
    })();
  }

  function startBattle() {
    UI.mode = "npc";
    UI.me = 0;
    if (window.Online) window.Online.reset();
    var npc = window.NPC_DATA.filter(function (n) { return n.key === UI.npcKey; })[0] || window.NPC_DATA[0];
    UI.npc = npc;
    UI.feed = [];
    UI.game = new window.Engine.Game({
      decks: [window.Save.currentDeckCards(), npc.deck],
      names: [T("あなた"), npc.name],
      onLog: function (t) { UI.lastLog = t; },
      onEffect: fx
    });
    UI.targetMode = null;
    UI.busy = true;
    resetVals();
    announce(TF("ゲームスタート！　天候 {w}／先攻 {f}", {
      w: UI.game.weatherInfo().name, f: UI.game.players[UI.game.first].tag }), "info");
    showScreen("battle");
    renderBattle();
    showStartOverlay(function () {
      renderBattle();
      turnBanner(UI.game.active, function () {
        UI.busy = false;
        renderBattle();
        if (UI.game.active === OPP()) cpuTurn();
      });
    });
  }
  UI.startBattle = startBattle;

  function unitNode(unit, defIdx, selectable) {
    var g = UI.game;
    var e = el("div", "unit" + (unit.owner === ME() ? " mine" : "") +
      (UI.newUids && UI.newUids[unit.uid] ? " fx-appear" : "") +
      (UI.hlUids && UI.hlUids[unit.uid] ? " " + UI.hlUids[unit.uid] : ""));
    if (unit.uid) e.dataset.uid = unit.uid;
    e.appendChild(el("div", "u-em", unit.card.emoji || "🦠"));
    e.appendChild(el("div", "u-nm", esc(shortName(unit.card.name))));
    var r = g.unitDamage(unit, defIdx);
    e.appendChild(el("div", "u-pw", TF("影響 {n}", { n: r.value })));
    var bd = el("div", "badges");
    if (r.pti) bd.appendChild(el("span", "bdg pti", "PTI"));
    if (r.nonHost) bd.appendChild(el("span", "bdg", "非宿主"));
    if (unit.effector) bd.appendChild(el("span", "bdg eff", unit.effector.mutated ? T("変異") : unit.effector.id));
    if ((unit.idle || 0) > 0) bd.appendChild(el("span", "bdg idle", TF("未定着{a}/{b}", { a: unit.idle, b: window.Engine.RULES.idleLimit })));
    e.appendChild(bd);
    e.addEventListener("click", function (ev) {
      ev.stopPropagation();
      if (selectable) { chooseTarget(unit); return; }
      openCardSheet(unit.card, {});
    });
    return e;
  }

  // 自陣スロットに置かれたカード1枚分の表示
  function fieldNode(entry, pickable) {
    var card = entry.card;
    var fe = el("div", "unit" + (UI.newUids && UI.newUids[entry.uid] ? " fx-appear" : "") +
      (UI.hlUids && UI.hlUids[entry.uid] ? " " + UI.hlUids[entry.uid] : ""));
    if (entry.uid) fe.dataset.uid = entry.uid;
    fe.appendChild(el("div", "u-em", card.emoji || "🧬"));
    fe.appendChild(el("div", "u-nm", esc(shortName(card.name))));
    fe.addEventListener("click", function (ev) {
      ev.stopPropagation();
      if (pickable) { chooseFieldTarget(entry); return; }
      openCardSheet(card, {});
    });
    return fe;
  }

  function slotRow(units, count, defIdx, cls, selectable, lockedSlots) {
    var row = el("div", "slots");
    var ghosts = ghostsFor(cls, defIdx);   // 消えたカードの残像（空きスロットに順に置く）
    for (var i = 0; i < count; i++) {
      var locked = lockedSlots && i >= count - lockedSlots;
      var s = el("div", "slot " + cls + (locked ? " locked" : ""));
      if (units[i]) {
        if (units[i].card) {
          if (cls === "disease") {
            s.appendChild(unitNode(units[i], defIdx, selectable && isSelectable(units[i])));
            if (selectable && isSelectable(units[i])) s.classList.add("selectable");
          } else {
            var pickable = selectable && cls === "field" &&
              UI.targetMode && UI.targetMode.kind === "ownField" && defIdx === ME();
            if (pickable) s.classList.add("selectable");
            // ※ ループの中で関数を作ると、var は最後の値を共有してしまう。
            //   fieldNode に引数で渡すことで、1枠ごとに正しいカードを覚えさせる。
            s.appendChild(fieldNode(units[i], pickable));
          }
        }
      } else {
        var gh = ghosts.shift();
        if (gh) {
          var ge = el("div", "unit fx-leave");
          ge.appendChild(el("div", "u-em", gh.emoji || "🦠"));
          ge.appendChild(el("div", "u-nm", esc(shortName(cardNameOf(gh.cardId)))));
          ge.appendChild(el("div", "u-gone", "消滅"));
          s.appendChild(ge);
        } else {
          s.textContent = T(locked ? "使用不可" : (cls === "disease" ? "病害スロット" : "空き"));
        }
      }
      row.appendChild(s);
    }
    return row;
  }

  function cardNameOf(id) {
    var c = window.Engine.byId(id);
    return c ? c.name : id;
  }

  // この列に出す残像の一覧
  function ghostsFor(cls, defIdx) {
    if (!UI.ghosts || !UI.ghosts.length) return [];
    var zone = (cls === "disease") ? "disease" : "field";
    return UI.ghosts.filter(function (g) {
      return g.zone === zone && g.defIdx === defIdx;
    });
  }

  // 直前の操作で場を離れたカードを拾って、残像として表示する
  function collectGhosts() {
    var g = UI.game;
    if (!g) return;
    var mark = UI.removedMark || 0;
    if (g.removed.length > mark) {
      UI.ghosts = g.removed.slice(mark);
      UI.removedMark = g.removed.length;
      renderBattle();
      setTimeout(function () {
        UI.ghosts = [];
        if (UI.screen === "battle") renderBattle();
      }, 900);
    }
  }

  // 場に出たばかりのカードに印をつける
  function markNew(before) {
    var g = UI.game, now = {};
    [0, 1].forEach(function (i) {
      g.players[i].disease.forEach(function (u) { if (u.uid && !before[u.uid]) now[u.uid] = true; });
      g.players[i].field.forEach(function (f) { if (f.uid && !before[f.uid]) now[f.uid] = true; });
    });
    UI.newUids = now;
    setTimeout(function () { UI.newUids = null; }, 900);
  }

  function uidSnapshot() {
    var g = UI.game, m = {};
    if (!g) return m;
    [0, 1].forEach(function (i) {
      g.players[i].disease.forEach(function (u) { if (u.uid) m[u.uid] = true; });
      g.players[i].field.forEach(function (f) { if (f.uid) m[f.uid] = true; });
    });
    return m;
  }

  function isSelectable(unit) {
    if (!UI.targetMode) return false;
    if (UI.targetMode.kind === "myUnitOnOpp" || UI.targetMode.kind === "unitOnMe") {
      return window.Engine.canTargetUnit(UI.targetMode.card, unit, ME());
    }
    return false;
  }

  /* ---------- 値が変わったところを光らせる ----------
   * HP・防御レベル・QSが変わったとき、その数字を一時的に目立たせ、
   * 増減の量（+2 / −3）を横に出します。何がどこに効いたのかを追えるようにする表示です。
   * ------------------------------------------------------------------ */
  function numSpan(pi, key, label, value, cls) {
    var k = pi + "-" + key;
    UI.prevVals = UI.prevVals || {};
    UI.valFlash = UI.valFlash || {};
    var raw = (typeof value === "string") ? parseInt(value, 10) : value;
    if (UI.prevVals[k] === undefined) UI.prevVals[k] = raw;
    else if (UI.prevVals[k] !== raw) {
      // 変化したときだけ記録する。表示は2.2秒続き、アニメーションは最初の1回だけ。
      UI.valFlash[k] = { delta: raw - UI.prevVals[k], until: Date.now() + 2200, shown: false };
      UI.prevVals[k] = raw;
      setTimeout(function () {
        if (UI.screen === "battle" && UI.game) renderBattle();
      }, 2300);
    }
    var f = UI.valFlash[k];
    var on = f && f.until > Date.now();
    var anim = false;
    if (on && !f.shown) { f.shown = true; anim = true; }
    var dir = on ? (f.delta > 0 ? " up" : " down") : "";
    var badge = on ? "<i class='delta" + dir + "'>" + (f.delta > 0 ? "+" : "−") + Math.abs(f.delta) + "</i>" : "";
    return "<span class='" + (cls || "") + (on ? " fx-num" + dir : "") + (anim ? " anim" : "") + "'>" + T(label) +
      " <b>" + value + "</b>" + badge + "</span>";
  }

  function resetVals() { UI.prevVals = {}; UI.valFlash = {}; }

  function plantBar(p, isOpp) {
    var box = el("div", "plantbar" + (UI.defendPlant === p.index ? " fx-defend-plant" : ""));
    var face = el("div", "face");
    face.textContent = p.plant.emoji;
    box.appendChild(face);
    var info = el("div", "info");
    var isFirst = UI.game.first === p.index;
    info.appendChild(el("div", "nm",
      "<span class='ordbadge " + (isFirst ? "first" : "second") + "'>" + T(isFirst ? "先攻" : "後攻") + "</span>" +
      TF("{n}：{p}（{f}）", { n: esc(p.name), p: esc(p.plant.name), f: esc(p.plant.family) })));
    var bar = el("div", "hpbar" + (p.hp / p.maxHp < 0.35 ? " low" : ""));
    var i = el("i");
    i.style.width = Math.max(0, Math.min(100, p.hp / p.maxHp * 100)) + "%";
    bar.appendChild(i);
    info.appendChild(bar);
    var qsBig = UI.qsBurst && UI.qsBurst.who === p.index && UI.qsBurst.until > Date.now();
    var st = el("div", "stats" + (qsBig ? " qsburst" : ""));
    st.innerHTML =
      numSpan(p.index, "hp", "HP", Math.max(0, p.hp) + "/" + p.maxHp) +
      numSpan(p.index, "def", "防御", p.defense) +
      numSpan(p.index, "qs", "QS", p.qs,
        (p.qs >= window.Engine.RULES.qsThreshold ? "qs on" : "qs") + (qsBig ? " fx-qsnum" : "")) +
      "<span>" + TF("手札 <b>{n}</b>", { n: p.hand.length }) + "</span>" +
      "<span>" + TF("山札 <b>{n}</b>", { n: p.deck.length }) + "</span>";
    info.appendChild(st);

    // ---- 状態変化はまとめて別枠に（黄色）----
    var states = [];
    if (p.hormone) states.push(p.hormone === "SA" ? "SAシグナル優勢" : "JAシグナル優勢");
    if (p.qs >= window.Engine.RULES.qsThreshold) states.push("QS発動中");
    if (p.nitrogen > 0) states.push("窒素過多");
    if (p.prrDisabled > 0) states.push(TF("PRR停止 残り{n}", { n: p.prrDisabled }));
    if (p.gm) states.push("GM導入（コスト−1）");
    if (p.lockedSlots > 0) states.push(TF("自陣{n}枠が使用不可", { n: p.lockedSlots }));
    if (p.resistNext) states.push("耐性株：次は打ち消されない");
    if (p.trap) states.push("トラップ設置");
    if (states.length) {
      var sb = el("div", "statusbox");
      states.forEach(function (t) { sb.appendChild(el("span", "stchip", esc(T(t)))); });
      info.appendChild(sb);
    }
    box.appendChild(info);
    var pb = el("button", "btn sub small", "詳細");
    pb.addEventListener("click", function () { openInfoSheet(p.plant, p.plant.name + "（" + p.plant.family + "）", p.plant.trait); });
    box.appendChild(pb);
    return box;
  }

  function renderBattle() {
    var g = UI.game;
    if (!g) return;
    var b = $("battle");
    b.innerHTML = "";
    // 手番によって画面全体の色みを変える（自分=青、相手=赤）
    b.className = "screen active " + (g.over ? "" : (g.active === ME() ? "turn-me" : "turn-opp"));
    var me = g.players[ME()], op = g.players[OPP()];

    b.appendChild(el("div", "wx-bg wx-" + g.weather));

    // ===== 上段：相手 =====
    var top = el("div", "side");
    top.appendChild(plantBar(op, true));
    top.appendChild(el("div", "dim", "相手の自陣スロット"));
    top.appendChild(slotRow(op.field, window.Engine.RULES.fieldSlots, OPP(), "field", false, op.lockedSlots));
    top.appendChild(el("div", "dim", "相手の病害スロット（あなたが送り込んだ病害）"));
    top.appendChild(slotRow(op.disease, window.Engine.RULES.diseaseSlots, OPP(), "disease",
      UI.targetMode && UI.targetMode.kind === "myUnitOnOpp"));
    if (op.trap) top.appendChild(el("div", "dim", "⚠️ 相手のトラップ枠にカードが伏せてあります"));
    b.appendChild(top);

    // ===== 中段：天候・ターン・コスト・実況 =====
    var wi = g.weatherInfo();
    var mid = el("div", "mid");
    mid.appendChild(el("div", "wx", wi.emoji + " " + wi.name));
    mid.appendChild(el("div", "tn", "<span class='turnled " + (g.active === ME() ? "me" : "op") + "'></span>" +
      "T" + Math.min(g.turn, window.Engine.RULES.maxTurn) + "/6"));
    mid.appendChild(el("div", "spacer"));
    mid.appendChild(el("div", "cost", "💧" + me.cost));
    var spb = el("button", "btn sub small icon", "⏱");
    spb.title = T("演出の速さ");
    spb.addEventListener("click", function () {
      var i = SPEED_ORDER.indexOf(speedKey());
      window.Save.data.settings.speed = SPEED_ORDER[(i + 1) % SPEED_ORDER.length];
      window.Save.save();
      announce(TF("演出の速さ：{s}", { s: T(SPEED_LABEL[speedKey()]) }), "info");
      renderBattle();
    });
    mid.appendChild(spb);
    var lb = el("button", "btn sub small icon", "≡");
    lb.title = T("バトルログ");
    lb.addEventListener("click", showLog);
    mid.appendChild(lb);
    b.appendChild(mid);

    var feed = el("div");
    feed.id = "feed";
    feed.addEventListener("click", showLog);
    b.appendChild(feed);

    // ===== 下段：自分 =====
    var bot = el("div", "side");
    bot.appendChild(el("div", "dim", "あなたの病害スロット（相手が送り込んだ病害）"));
    bot.appendChild(slotRow(me.disease, window.Engine.RULES.diseaseSlots, ME(), "disease",
      UI.targetMode && UI.targetMode.kind === "unitOnMe"));
    bot.appendChild(el("div", "dim", "あなたの自陣スロット／トラップ枠"));
    var fr = el("div", "row");
    fr.style.gap = "5px";
    var fieldRow = slotRow(me.field, window.Engine.RULES.fieldSlots, ME(), "field",
      UI.targetMode && UI.targetMode.kind === "ownField", me.lockedSlots);
    fieldRow.style.flex = "1";
    fr.appendChild(fieldRow);
    var trap = el("div", "slot trap");
    trap.textContent = T(me.trap ? "🪤 伏せカード" : "トラップ枠");
    fr.appendChild(trap);
    bot.appendChild(fr);
    bot.appendChild(plantBar(me, false));
    b.appendChild(bot);

    // ===== 手札 =====
    var wrap = el("div", "handwrap");
    if (UI.targetMode) {
      var tbar = el("div", "bar");
      var msg = el("div", "", UI.targetMode.kind === "weather" ? "天候を選んでください" :
        (UI.targetMode.kind === "ownField" ? "取り除く自陣のカードを選んでください" : "光っているユニットを選んでください"));
      msg.style.cssText = "flex:1;font-size:.82rem;color:#f2c14e;font-weight:700;display:flex;align-items:center";
      tbar.appendChild(msg);
      var cc = el("button", "btn sub small", "やめる");
      cc.addEventListener("click", function () { UI.targetMode = null; renderBattle(); });
      tbar.appendChild(cc);
      wrap.appendChild(tbar);
      if (UI.targetMode.kind === "weather") {
        var wrow = el("div", "row wrap");
        wrow.style.padding = "0 10px 8px";
        window.WEATHER_DATA.forEach(function (w) {
          var wb = el("button", "btn sub small", w.emoji + " " + w.name);
          wb.addEventListener("click", function () { chooseWeather(w.key); });
          wrow.appendChild(wb);
        });
        wrap.appendChild(wrow);
      }
    }
    var hand = el("div");
    hand.id = "hand";
    me.hand.forEach(function (card) {
      var can = g.canPlay(ME(), card) && !UI.busy && g.active === ME();
      var ctx = { me: ME(), opp: OPP(), card: card };
      var built = window.Effects.build(g, ctx, card, "play");
      hand.appendChild(cardNode(card, {
        playable: can, synergy: can && built.synergyFired && built.factor >= 1,
        canPlay: can, inHand: true
      }));
    });
    wrap.appendChild(hand);
    var bar = el("div", "bar");
    var endb = el("button", "btn primary small", "ターンを終える ▶");
    endb.style.flex = "1";
    endb.disabled = UI.busy || g.active !== ME() || !!UI.targetMode;
    endb.addEventListener("click", endMyTurn);
    bar.appendChild(endb);
    var qb = el("button", "btn sub small", "投了");
    qb.addEventListener("click", function () {
      if (!confirm("投了してホームに戻りますか？")) return;
      if (UI.mode === "online") {
        window.Online.push({ t: "quit" });
        setTimeout(function () { window.Online.leave(); }, 400);
        UI.mode = "npc";
        UI.me = 0;
      }
      showScreen("home");
    });
    bar.appendChild(qb);
    wrap.appendChild(bar);
    b.appendChild(wrap);

    renderFeed();
  }
  UI.renderBattle = renderBattle;

  function showLog() {
    openSheet(function (sh) {
      sh.appendChild(el("h3", "", "バトルログ"));
      var box = el("div");
      UI.game.log.slice().reverse().forEach(function (t) {
        var l = el("div", "", esc(t));
        l.style.cssText = "font-size:.82rem;padding:4px 0;border-bottom:1px solid #2a3a2f";
        box.appendChild(l);
      });
      sh.appendChild(box);
      var cb = el("button", "btn sub", "閉じる");
      cb.addEventListener("click", closeSheet);
      sh.appendChild(cb);
    });
  }

  /* ---------- プレイヤーの操作 ---------- */
  function playFromHand(card) {
    var g = UI.game;
    if (!g || g.active !== ME() || UI.busy) return;
    if (card.target === "myUnitOnOpp" || card.target === "unitOnMe" ||
        card.target === "weather" || card.target === "ownField") {
      UI.targetMode = { card: card, kind: card.target };
      renderBattle();
      return;
    }
    doPlay(card, {});
  }

  function chooseTarget(unit) {
    if (!UI.targetMode) return;
    var card = UI.targetMode.card;
    UI.targetMode = null;
    doPlay(card, { unitRef: unit });
  }
  function chooseFieldTarget(entry) {
    if (!UI.targetMode) return;
    var card = UI.targetMode.card;
    UI.targetMode = null;
    doPlay(card, { fieldRef: entry });
  }

  function chooseWeather(key) {
    if (!UI.targetMode) return;
    var card = UI.targetMode.card;
    UI.targetMode = null;
    doPlay(card, { weather: key });
  }

  /* ---------- カードを1枚プレイする（誰のカードでも共通の見せ方） ----------
   * ① 「だれが・どのカードを・どんな効果で」を先に表示して一拍おく
   * ② 実際に処理する
   * ③ 起きたことを1行ずつ流す
   * ------------------------------------------------------------------ */
  function playWithPacing(who, card, choice, done) {
    var g = UI.game;
    var line = g.players[who].tag + " → " + shortName(card.name);
    announce(line, "play");
    renderBattle();
    showReveal(who, card, function () {
      specialFX(card, function () { afterReveal(who, card, choice, done, line); });
    });
  }

  // 特別演出を持つカードなら、効果を出す前に見せ場をはさむ
  function specialFX(card, cb) {
    if (!window.CardFX || !window.CardFX.has(card)) { cb(); return; }
    if (!window.Save.data.settings.fx) { cb(); return; }
    window.CardFX.play(card, fxScale(), cb);
  }

  function afterReveal(who, card, choice, done, line) {
    var g = UI.game;
    {
      var mark = g.log.length;
      var before = uidSnapshot();
      var powBefore = powerSnapshot();
      var wxBefore = g.weather;
      g.play(who, card, choice);
      markNew(before);          // 置かれたカードをフェードインさせる
      renderBattle();
      collectGhosts();          // 消えたカードをフェードアウトさせる
      var afterLogs = function () {
        // どのユニットの影響が変わったかを1体ずつ見せてから片づける
        powerChanges(powBefore, function () {
          g.cleanupUnits();
          collectGhosts();
          renderBattle();
          done();
        });
      };
      if (g.weather !== wxBefore) {
        // 天候カードで天気が変わったときも、場面の切り替えと影響を知らせる
        flushLogs(mark, function () {
          weatherTransition(wxBefore, g.weather, function () {
            weatherImpact(wxBefore, g.weather, afterLogs);
          });
        }, line);
      } else {
        flushLogs(mark, afterLogs, line);
      }
    }
  }

  function doPlay(card, choice) {
    var g = UI.game;
    UI.busy = true;
    renderBattle();
    if (UI.mode === "online") window.Online.push(encodeAction(card, choice));
    playWithPacing(ME(), card, choice, function () {
      UI.busy = false;
      renderBattle();
      if (g.over) setTimeout(showResult, 900);
    });
  }

  function endMyTurn() {
    var g = UI.game;
    if (!g || g.active !== ME() || UI.busy) return;
    UI.busy = true;
    if (UI.mode === "online") window.Online.push({ t: "end" });
    announce("― あなたのエンドフェーズ", "phase");
    renderBattle();
    waitStep(function () {
      runSteps(g.endTurnSteps(), function () {
        renderBattle();
        if (g.over) { setTimeout(showResult, 900); return; }
        if (UI.mode === "online") {
          UI.busy = false;
          announce("― 相手の手番です", "phase");
          renderBattle();
          return;
        }
        cpuTurn();
      });
    }, 0.5);
  }

  /* ---------- CPUの手番 ---------- */
  function cpuTurn() {
    var g = UI.game;
    UI.busy = true;
    renderBattle();
    step();
    function step() {
      if (g.over) { UI.busy = false; renderBattle(); setTimeout(showResult, 900); return; }
      if (g.active !== OPP()) { UI.busy = false; renderBattle(); return; }
      var mv = window.CPU.chooseMove(g, OPP(), UI.npc.style);
      if (mv) {
        playWithPacing(OPP(), mv.card, mv.choice, step);
        return;
      }
      announce(TF("― {p}のエンドフェーズ", { p: g.players[OPP()].name }), "phase");
      renderBattle();
      waitStep(function () {
        runSteps(g.endTurnSteps(), function () {
          renderBattle();
          if (g.over) { setTimeout(showResult, 900); return; }
          if (g.active === 1) { step(); return; }
          UI.busy = false;
          announce("― あなたの手番です", "phase");
          renderBattle();
        });
      }, 0.5);
    }
  }


  /* =====================================================================
   * 友達とのオンライン対戦
   * ---------------------------------------------------------------------
   * 両方の端末が同じ乱数の種から同じ盤面を作り、「どのカードを使ったか」
   * だけをやり取りします。盤面そのものは送りません。
   * ===================================================================== */

  // 自分の行動を、相手の端末でも再現できる形に変える
  function encodeAction(card, choice) {
    var g = UI.game, a = { t: "play", id: card.id };
    if (card.target === "myUnitOnOpp") a.ti = g.players[OPP()].disease.indexOf(choice.unitRef);
    else if (card.target === "unitOnMe") a.ti = g.players[ME()].disease.indexOf(choice.unitRef);
    else if (card.target === "weather") a.wk = choice.weather;
    else if (card.target === "ownField") a.fi = g.players[ME()].field.indexOf(choice.fieldRef);
    return a;
  }

  // 相手の行動を自分の端末で再現する
  function applyRemoteAction(a, done) {
    var g = UI.game, actor = OPP();
    if (a.t === "end") {
      announce(TF("― {p}のエンドフェーズ", { p: g.players[actor].name }), "phase");
      renderBattle();
      waitStep(function () {
        runSteps(g.endTurnSteps(), function () { renderBattle(); done(); });
      }, 0.5);
      return;
    }
    if (a.t === "quit") { onlineEnded("相手が投了しました"); return; }
    var hand = g.players[actor].hand, card = null;
    for (var k = 0; k < hand.length; k++) {
      if (hand[k].id === a.id) { card = hand[k]; break; }
    }
    if (!card) { done(); return; }   // 食い違いが起きたときは飛ばす
    var choice = {};
    if (card.target === "myUnitOnOpp") choice.unitRef = g.players[ME()].disease[a.ti];
    else if (card.target === "unitOnMe") choice.unitRef = g.players[actor].disease[a.ti];
    else if (card.target === "weather") choice.weather = a.wk;
    else if (card.target === "ownField") choice.fieldRef = g.players[actor].field[a.fi];
    playWithPacing(actor, card, choice, done);
  }

  function applyRemoteItems(items) {
    UI.applyingRemote = true;
    UI.busy = true;
    var i = 0;
    (function next() {
      if (i >= items.length || !UI.game || UI.game.over) {
        UI.applyingRemote = false;
        UI.busy = false;
        renderBattle();
        if (UI.game && UI.game.over) setTimeout(showResult, 900);
        return;
      }
      var a = items[i++];
      window.Online.appliedOpp++;
      applyRemoteAction(a, next);
    })();
  }

  function onlineEnded(msg) {
    window.Online.stopPolling();
    announce(msg, "phase");
    renderBattle();
    setTimeout(function () {
      alert(msg);
      window.Online.leave();
      UI.mode = "npc";
      UI.me = 0;
      showScreen("home");
    }, 400);
  }

  function startOnlineLoop() {
    var O = window.Online;
    O.startPolling(1500, function (j) {
      if (!UI.game) return;
      if (j.oppGone) { onlineEnded("相手との接続が切れました。中断します。"); return; }
      if (j.status === "closed" && !UI.game.over) { onlineEnded("相手が対戦を終了しました。"); return; }
      if (UI.game.over) { window.Online.stopPolling(); return; }
      if (j.items && j.items.length && !UI.busy && !UI.applyingRemote) applyRemoteItems(j.items);
    }, function () { /* 一時的な通信の失敗は無視して次の確認を待つ */ },
      function () {
        // 自分の手番のあいだは、生存確認のためにゆっくり確認する
        if (UI.applyingRemote) return false;
        if (UI.game && !UI.game.over && UI.game.active === ME()) {
          return (Date.now() - (window.Online.lastPollAt || 0)) > 8000;
        }
        return true;
      });
  }

  function startOnlineBattle(hostDeckIds, guestDeckIds, hostName, guestName) {
    var O = window.Online;
    UI.mode = "online";
    UI.me = (O.role === "h") ? 0 : 1;
    UI.feed = [];
    UI.game = new window.Engine.Game({
      decks: [hostDeckIds, guestDeckIds],
      names: [hostName || T("プレイヤー1"), guestName || T("プレイヤー2")],
      first: O.first,
      rnd: window.Engine.makeRnd(O.seed),
      onLog: function (t) { UI.lastLog = t; },
      onEffect: fx
    });
    UI.game.players[ME()].tag = "あなた";
    UI.game.players[OPP()].tag = "相手";
    UI.targetMode = null;
    UI.busy = true;
    resetVals();
    announce(TF("ゲームスタート！　天候 {w}／先攻 {f}", {
      w: UI.game.weatherInfo().name, f: UI.game.players[UI.game.first].tag }), "info");
    showScreen("battle");
    renderBattle();
    showStartOverlay(function () {
      renderBattle();
      turnBanner(UI.game.active, function () {
        UI.busy = false;
        renderBattle();
        startOnlineLoop();
      });
    });
  }

  /* ---------- ロビー画面 ---------- */
  var lobby = { view: "menu", code: "", msg: "", busy: false, input: "" };

  function renderOnline() {
    var o = $("online");
    o.innerHTML = "";
    o.appendChild(el("h1", "", "友達と対戦"));

    var cur = window.Save.deckById(window.Save.data.currentDeck) || window.Save.data.decks[0];
    var errs = cur ? window.Save.validateDeck(cur.cards) : ["デッキがありません"];
    o.appendChild(el("p", "dim", TF("使うデッキ：<b>{d}</b>（{n}枚）", {
      d: esc(T(cur ? cur.name : "—")), n: (cur ? cur.cards.length : 0) })));
    if (errs.length) {
      o.appendChild(el("div", "warn-txt", "⚠️ " + esc(T(errs[0])) + T("　デッキを20枚にしてから部屋を作ってください。")));
    }

    if (lobby.msg) o.appendChild(el("div", "warn-txt", esc(lobby.msg)));

    if (lobby.view === "menu") {
      o.appendChild(el("p", "", "同じ4桁の番号を使って、2人で対戦できます。部屋を作る人が番号を相手に伝えてください。"));
      var mk = el("button", "btn primary", "🏠 部屋を作る");
      mk.disabled = errs.length > 0 || lobby.busy;
      mk.addEventListener("click", function () {
        lobby.busy = true; lobby.msg = "部屋を作っています…"; renderOnline();
        window.Online.create(cur.cards, "プレイヤー1").then(function (j) {
          window.Online.myDeck = cur.cards.slice();
          lobby.busy = false; lobby.msg = ""; lobby.view = "waiting"; lobby.code = j.code;
          renderOnline();
          waitForGuest();
        }).catch(function (e) {
          lobby.busy = false; lobby.msg = e.message; renderOnline();
        });
      });
      o.appendChild(mk);

      var jn = el("button", "btn sub", "🚪 部屋に入る（番号を入力）");
      jn.disabled = errs.length > 0 || lobby.busy;
      jn.addEventListener("click", function () { lobby.view = "join"; lobby.input = ""; lobby.msg = ""; renderOnline(); });
      o.appendChild(jn);

      o.appendChild(el("p", "dim",
        T("・対戦中はインターネット接続が必要です（NPC戦はオフラインでも遊べます）") + "<br>" +
        T("・部屋は1時間で自動的に消えます") + "<br>" +
        T("・相手が60秒応答しないときは中断になります")));

    } else if (lobby.view === "waiting") {
      o.appendChild(el("p", "center", "この番号を相手に伝えてください"));
      o.appendChild(el("div", "roomcode", esc(lobby.code)));
      o.appendChild(el("p", "center dim", "相手が入るのを待っています…"));
      var cancel = el("button", "btn sub", "やめる");
      cancel.addEventListener("click", function () {
        window.Online.leave();
        lobby.view = "menu"; lobby.msg = ""; renderOnline();
      });
      o.appendChild(cancel);

    } else if (lobby.view === "join") {
      o.appendChild(el("p", "center", "相手から聞いた4桁の番号を入れてください"));
      var inp = document.createElement("input");
      inp.type = "tel";
      inp.inputMode = "numeric";
      inp.maxLength = 4;
      inp.className = "codeinput";
      inp.value = lobby.input;
      inp.placeholder = "0000";
      inp.addEventListener("input", function () {
        lobby.input = inp.value.replace(/[^0-9]/g, "").slice(0, 4);
        inp.value = lobby.input;
        go.disabled = lobby.input.length !== 4 || lobby.busy;
      });
      o.appendChild(inp);
      var go = el("button", "btn primary", "この部屋に入る");
      go.disabled = lobby.input.length !== 4;
      go.addEventListener("click", function () {
        lobby.busy = true; lobby.msg = "部屋をさがしています…"; renderOnline();
        window.Online.join(lobby.input, cur.cards, "プレイヤー2").then(function (j) {
          lobby.busy = false; lobby.msg = "";
          startOnlineBattle(j.hostDeck, j.guestDeck, j.hostName, T("あなた"));
        }).catch(function (e) {
          lobby.busy = false; lobby.msg = e.message; lobby.view = "join"; renderOnline();
        });
      });
      o.appendChild(go);
      var back = el("button", "btn sub", "戻る");
      back.addEventListener("click", function () { lobby.view = "menu"; lobby.msg = ""; renderOnline(); });
      o.appendChild(back);
    }

    var home = el("button", "btn sub", "ホームに戻る");
    home.addEventListener("click", function () {
      if (lobby.view === "waiting") window.Online.leave();
      lobby.view = "menu"; lobby.msg = "";
      showScreen("home");
    });
    o.appendChild(home);
  }

  // 部屋を作った側：相手が入るのを待つ
  function waitForGuest() {
    window.Online.startPolling(2000, function (j) {
      if (j.joined && j.oppDeck) {
        window.Online.stopPolling();
        startOnlineBattle(window.Online.myDeck, j.oppDeck, T("あなた"), j.oppName || T("プレイヤー2"));
      }
    }, function (e) {
      lobby.msg = e.message;
      renderOnline();
    });
  }

  /* =====================================================================
   * リザルト画面
   * ===================================================================== */
  var GIMMICK_NOTE = {
    "PTI": "PRR受容体がPAMPを認識し、病害要因の影響を半分に抑えました（パターン誘導免疫）。",
    "ETI": "R遺伝子が病原菌のエフェクターを認識し、強い抵抗性が働きました（エフェクター誘導免疫／遺伝子対遺伝子説）。",
    "HR": "感染した細胞が自ら死んで病原菌を封じ込めました（過敏感反応）。活物寄生性にはよく効きます。",
    "QS": "病害要因が増えてクオラムセンシングが成立し、分泌物質の効果が強まりました。",
    "非宿主抵抗性": "宿主ではない植物に病原菌が入っても、十分に増えられませんでした（非宿主抵抗性）。",
    "相乗効果": "カードどうしの関係（微生物の共生・競合、ホルモンの拮抗など）が効果に影響しました。",
    "トラップ": "植物の抗菌物質が、侵入してきた微生物の定着を妨げました。",
    "オートクレーブ": "高圧蒸気滅菌で場の微生物がすべて取り除かれました。"
  };

  function showResult() {
    var g = UI.game;
    var r = $("result");
    r.innerHTML = "";
    var win = g.winner === ME(), draw = g.winner === "draw";
    r.appendChild(el("div", "result-head " + (draw ? "" : win ? "win" : "lose"),
      draw ? "引き分け" : win ? "勝利！" : "敗北"));
    r.appendChild(el("p", "center dim",
      TF("あなた（{mp}）HP {mh}　対　{on}（{op}）HP {oh}", {
        mp: g.players[ME()].plant.name, mh: Math.max(0, g.players[ME()].hp),
        on: esc(g.players[OPP()].name), op: g.players[OPP()].plant.name,
        oh: Math.max(0, g.players[OPP()].hp) }) +
      "<br>" + TF("{n}ターンで決着", { n: Math.min(g.turn, window.Engine.RULES.maxTurn) })));

    var coins = draw ? 60 : win ? 100 : 30;
    var notes = [];
    var st = window.Save.data.stats;
    if (g.gimmicks["HR"]) { coins += 20; notes.push("HR発動 +20"); }
    if (g.gimmicks["ETI"]) { coins += 20; notes.push("ETI発動 +20"); }
    if (g.gimmicks["HR"] && !st.firstHR) { coins += 50; st.firstHR = true; notes.push("初めてのHR +50"); }
    if (g.gimmicks["ETI"] && !st.firstETI) { coins += 50; st.firstETI = true; notes.push("初めてのETI +50"); }
    window.Save.addCoins(coins);
    window.Save.recordResult(draw ? "draw" : win ? "win" : "lose");
    r.appendChild(el("p", "center", TF("🪙 獲得コイン <b>{n}</b>", { n: coins }) +
      (notes.length ? "<br><small>" + notes.join("／") + "</small>" : "") +
      "<br><small>" + TF("所持コイン 🪙 {n}", { n: window.Save.data.coins }) + "</small>"));

    r.appendChild(el("h2", "", "この試合で起きたこと"));
    var keys = Object.keys(g.gimmicks);
    if (!keys.length) {
      r.appendChild(el("p", "dim", "特別なギミックは発動しませんでした。受容体やエフェクターのカードを使うと、ジグザグモデルの動きが見られます。"));
    }
    keys.forEach(function (k) {
      var box = el("div", "review");
      box.appendChild(el("div", "t", TF("{k}　{n}回", { k: T(k), n: g.gimmicks[k] })));
      box.appendChild(el("div", "", esc(GIMMICK_NOTE[k] || "")));
      r.appendChild(box);
    });

    if (UI.mode === "online") {
      window.Online.stopPolling();
      var ob = el("button", "btn primary", "🌐 もう一度 友達と対戦する");
      ob.addEventListener("click", function () {
        window.Online.leave();
        UI.mode = "npc"; UI.me = 0;
        lobby.view = "menu"; lobby.msg = "";
        showScreen("online");
      });
      r.appendChild(ob);
    } else {
      var b1 = el("button", "btn primary", "もう一度対戦する");
      b1.addEventListener("click", startBattle);
      r.appendChild(b1);
    }
    var b3 = el("button", "btn sub", "🛒 ショップでパックを引く");
    b3.addEventListener("click", function () { showScreen("shop"); });
    r.appendChild(b3);
    var b2 = el("button", "btn sub", "ホームに戻る");
    b2.addEventListener("click", function () {
      if (UI.mode === "online") { window.Online.leave(); UI.mode = "npc"; UI.me = 0; }
      showScreen("home");
    });
    r.appendChild(b2);
    showScreen("result");
  }

  /* =====================================================================
   * 遊び方・設定
   * ===================================================================== */
  function renderHowto() {
    var h = $("howto");
    h.innerHTML = "";
    h.appendChild(el("h1", "", "遊び方"));
    var R = window.Engine.RULES;
    var secs = [
      ["目的", TF("自分の植物を健全に育てて守りながら、相手の植物に病害を広げます。相手のHP（健全度）を0にすれば勝ち。{n}ターン目（結実）の終わりに両方残っていたら、HPが高い方の勝ちです。",
        { n: R.maxTurn })],
      ["ターンの流れ", TF("ドロー（1枚）→ コスト回復（1ターン目 {a}、毎ターン+1。後攻は1ターン目に+{b}）→ メイン（カードを使う）→ エンド（相手に送り込んだ病害要因が相手のHPを下げ、継続効果を処理）。",
        { a: R.costBase, b: R.secondPlayerBonus })],
      ["盤面", "自陣スロット3枠に共生微生物や受容体を置きます。相手が送り込んだ病害要因は、自分の病害スロット3枠に入ります。トラップ枠1枠には抗菌作用カードを伏せられます。"],
      ["宿主特異性", "病害要因カードには宿主があります。相手の植物と合わないカードは非宿主抵抗性により影響が半分になります。灰色かび病菌のように宿主域の広い菌は、どの植物にも効く代わりに単体の力が控えめです。"],
      ["ジグザグモデル", "①病害要因はPAMP（flg22やキチン）を持ちます。対応するPRR受容体が自陣にあると、その影響は半分になります（PTI）。②エフェクターカードを使うとPTIをかいくぐり、相手の防御レベルも下げます。③ただし相手が対応するR遺伝子を持っていると、ETIが発動してそのユニットは大きく弱まります。④エフェクター変異カードで認識を逃れることもできます。"],
      ["SA/JAの拮抗", "SA系カードは活物寄生性・半活物寄生性に、JA/ET系カードは殺生性に強く効きます。片方を使うと、次の自分の手番までもう片方の効果が半分になります。"],
      ["過敏感反応（HR）", "自分の病害スロットのユニットを取り除けますが、HPが減り自陣スロット1枠が2ターン使えなくなります。殺生性の菌には逆効果です。"],
      ["クオラムセンシング（QS）", TF("エンドフェーズに、相手の病害スロットにいる自分の<b>細菌</b>の数だけQSが増えます（QSは細菌どうしのやり取りなので、糸状菌・卵菌では増えません）。QSが{a}〜{b}のあいだは自分の細菌ユニットの影響が<b>+1</b>、{c}以上では<b>+2</b>になり、分泌物質やバイオフィルム系のカードも強化されます。密度が高いほど病原性が強まるという、細菌に特有のしくみです。クオラムクエンチングカードで下げられます。",
        { a: R.qsTier1, b: R.qsTier2 - 1, c: R.qsTier2 })],
      ["抗菌作用カード（トラップ）", "トラップ枠に伏せておくと、相手が次に微生物カード（病害要因・共生微生物）を出したとき自動で発動し、その効果を打ち消します。耐性株カードの効果を受けたカードは打ち消せません。"],
      ["病害スロットの回転", TF("病害要因ユニットは、①殺菌剤・ETI・SA/JAなどで素の影響値が0以下になると「病斑が治まった」として場を離れます。②PTIや非宿主抵抗性、防御レベルで実際のダメージを0に抑えたエンドが{n}回続くと「定着できなかった」として場を離れます（ユニットに未定着の表示が出ます）。抑え込めばスロットが空き、新しいカードを置けるようになります。",
        { n: R.idleLimit })],
      ["コインとカード集め", "試合が終わるとコインがもらえます（勝利100／引き分け60／敗北30）。HRやETIを発動するとボーナスがつき、初めて発動したときはさらに加算されます。コインはショップでカードパック（5枚入り・150コイン）に使えます。5枚目はレア以上が確定です。上限まで持っているカードが出たときはコインに変わります。"],
      ["演出について", "オートクレーブ・遺伝子組換え・過敏感反応（HR）・土壌消毒の4枚には、使ったときだけ流れる専用の演出があります。<b>画面をタップすると途中で飛ばせます</b>。演出そのものを止めたいときは、設定の「文字演出」をオフにしてください。進む速さは設定の「演出の速さ」で変えられます。"],
      ["デッキ編集", "デッキはちょうど20枚で保存できます。同名カードはコモン3枚、レア2枚、スーパーレア1枚までで、所持している枚数までしか入れられません。デッキは何個でも作れて、ホーム画面で使うデッキを選べます。"],
      ["友達と対戦（オンライン）", "ホーム画面の「友達と対戦」から、片方が部屋を作ると4桁の番号が出ます。相手がその番号を入れると対戦が始まります。やり取りするのは「どのカードを使ったか」という記録だけで、両方の端末が同じ盤面を再現します。対戦中はインターネット接続が必要です。部屋は1時間で消え、相手が60秒応答しないと中断になります。"],
      ["植物の種類", "トマト（システミンでJA系が2倍）、キャベツ（グルコシノレートで殺生性に強い。菌根を作らない）、イネ（ケイ酸で糸状菌の影響−1。湛水で菌根菌が半減）、ブドウ（木本でHPが高いがコスト回復が遅い）、ジャガイモ（塊茎で回復カードの効果+1。ただしHPはやや低く、疫病菌と軟腐病菌の影響+1）の5種類から、試合ごとにランダムで決まります。"],
      ["カード作成", "ホーム画面の「カード作成」から、自分でカードを作れます。効果は用意された部品（回復・HP減少・防御レベル・QS・ドロー・ユニットの除去・天候変更など）と、相乗条件の部品（指定カードが場にある・植物の種類・天候・QSの値・タグなど）を組み合わせて作ります。画像も取り込めます（512×512のWebPに圧縮して端末内に保存）。作ったカードは図鑑とデッキ編集でそのまま使え、data/cards.js と同じ書式で書き出して正式なカードにもできます。"],
      ["天候", "天候は2ターンごとにランダムで変わり、天候カードで上書きできます。病害要因ごとに強化・弱体化します（青枯病菌は高温多湿、いもち病菌やべと病菌は長雨、うどんこ病菌は乾燥で強化）。"]
    ];
    secs.forEach(function (s) {
      h.appendChild(el("h2", "", s[0]));
      h.appendChild(el("p", "", s[1]));
    });
    h.appendChild(el("div", "hr"));
    h.appendChild(el("p", "dim", "このゲームは教育・学習用の教材です。カードの解説は教科書レベルの一般的な知識にとどめ、ゲームのために単純化した点は各カードの「ゲーム上の単純化」に書いてあります。実際の防除は、登録された農薬の使用方法や地域の指導機関の情報にしたがってください。"));
    var b = el("button", "btn sub", "ホームに戻る");
    b.addEventListener("click", function () { showScreen("home"); });
    h.appendChild(b);
  }

  function renderSettings() {
    var s = $("settings");
    s.innerHTML = "";
    s.appendChild(el("h1", "", "設定"));

    // ---- 言語の切り替え（いつでも切り替えられる。対戦中でも大丈夫） ----
    s.appendChild(el("h2", "", "言語 / Language"));
    var lr = el("div", "filters");
    [["ja", "日本語"], ["en", "English"]].forEach(function (pair) {
      var on = (window.Lang.get() === pair[0]);
      var b = el("button", "chipbtn" + (on ? " on" : ""), pair[1]);
      b.addEventListener("click", function () {
        if (window.Lang.get() === pair[0]) return;
        window.Lang.set(pair[0]);
        renderAll();
        renderSettings();
      });
      lr.appendChild(b);
    });
    s.appendChild(lr);
    s.appendChild(el("p", "dim", "訳が用意されていない項目は日本語のまま表示されます。自分で作ったカードは、入力したままの言葉で表示されます。"));

    s.appendChild(el("h2", "", "演出の速さ"));
    s.appendChild(el("p", "dim", "カードの効果や病害の進行を1つずつ表示するときの間の取り方です。「タップで進む」にすると、画面をタップするまで次に進みません。"));
    var sr = el("div", "filters");
    SPEED_ORDER.forEach(function (k) {
      var b = el("button", "chipbtn" + (speedKey() === k ? " on" : ""), SPEED_LABEL[k]);
      b.addEventListener("click", function () {
        window.Save.data.settings.speed = k;
        window.Save.save();
        renderSettings();
      });
      sr.appendChild(b);
    });
    s.appendChild(sr);

    var fxb = el("button", "btn sub", TF("文字演出：{s}", { s: T(window.Save.data.settings.fx ? "オン" : "オフ") }));
    fxb.addEventListener("click", function () {
      window.Save.data.settings.fx = !window.Save.data.settings.fx;
      window.Save.save();
      renderSettings();
    });
    s.appendChild(fxb);

    s.appendChild(el("h2", "", "セーブデータ"));
    if (!window.Save.available) {
      s.appendChild(el("p", "dim", "⚠️ この環境では保存ができません（プライベートモードなどの可能性があります）。ゲームは遊べますが、コインや所持カードは残りません。"));
    }
    s.appendChild(el("p", "dim", "セーブデータはこのサイトのURLごとにブラウザへ保存されます。サイトのURLが変わるとデータは引き継がれません。下の書き出し・読み込みで移してください。"));

    var ta = document.createElement("textarea");
    ta.style.cssText = "width:100%;min-height:120px;background:#121a15;color:var(--text);border:1px solid var(--line);border-radius:10px;padding:8px;font-size:.8rem";
    ta.placeholder = T("ここにJSONを貼り付けて「読み込み」を押します");
    var eb = el("button", "btn sub", "📤 セーブデータを書き出す");
    eb.addEventListener("click", function () { ta.value = window.Save.exportJSON(); });
    var ib = el("button", "btn sub", "📥 セーブデータを読み込む");
    ib.addEventListener("click", function () {
      if (window.Save.importJSON(ta.value)) { alert("読み込みました"); renderSettings(); }
      else alert("読み込めませんでした。JSONを確認してください。");
    });
    s.appendChild(eb);
    s.appendChild(ta);
    s.appendChild(ib);

    var rb = el("button", "btn sub", "🗑️ セーブデータを消す");
    rb.addEventListener("click", function () {
      if (confirm("コイン・成績をすべて消します。よろしいですか？")) { window.Save.reset(); renderSettings(); }
    });
    s.appendChild(rb);

    s.appendChild(el("h2", "", "バランス検証（開発用）"));
    s.appendChild(el("p", "dim", "CPU同士で100試合を自動対戦し、先攻・後攻の勝率と平均ターン数を表示します。"));
    var out = el("pre", "dim");
    out.style.cssText = "white-space:pre-wrap;font-size:.76rem;background:#121a15;border:1px solid var(--line);border-radius:10px;padding:8px";
    var sb = el("button", "btn sub", "▶ 100試合を検証する");
    sb.addEventListener("click", function () {
      out.textContent = T("検証中…");
      setTimeout(function () {
        var r = window.CPU.simulate(100, {
          decks: [window.STARTER_DECKS.balanced, window.STARTER_DECKS.balanced]
        });
        out.textContent = TF("初期デッキ（バランス型）同士 {n}試合", { n: r.n }) + "\n" +
          TF("先攻の勝率：{v}%", { v: r.firstWinRate }) + "\n" +
          TF("後攻の勝率：{v}%", { v: r.secondWinRate }) + "\n" +
          TF("引き分け：{v}%", { v: r.drawRate }) + "\n" +
          TF("平均ターン数：{v}", { v: r.turns }) + "\n" +
          T("ギミック発動（合計）：") + JSON.stringify(r.gimmicks, null, 1);
      }, 30);
    });
    s.appendChild(sb);
    s.appendChild(out);

    s.appendChild(el("h2", "", "ホーム画面に追加"));
    s.appendChild(el("p", "dim", "公開したURLをスマホで開き、iPhoneは共有ボタンから「ホーム画面に追加」、Androidはメニューから「アプリをインストール」を選ぶと、アプリのように全画面・縦画面で起動できます。一度読み込めばオフラインでも対戦できます。"));
    var upb = el("button", "btn sub", "🔄 更新を確認する");
    upb.addEventListener("click", function () {
      if (window.checkAppVersion) {
        window.checkAppVersion();
        setTimeout(function () {
          var bar = $("updatebar");
          if (!bar || !bar.classList.contains("on")) alert(TF("最新のバージョンです（{v}）", { v: window.APP_VERSION }));
        }, 1200);
      } else {
        alert("この開き方では更新の確認はできません。");
      }
    });
    s.appendChild(upb);

    s.appendChild(el("p", "dim", TF("バージョン {v}", { v: window.APP_VERSION || "-" })));
    var b = el("button", "btn sub", "ホームに戻る");
    b.addEventListener("click", function () { showScreen("home"); });
    s.appendChild(b);
  }

  /* =====================================================================
   * 起動
   * ===================================================================== */
  function init() {
    // 言語は画面を描く前に決める（保存した設定、無ければ端末の言語）
    if (window.Lang) window.Lang.init();
    $("sheetbg").addEventListener("click", closeSheet);
    Array.prototype.forEach.call($("nav").children, function (b) {
      b.addEventListener("click", function () {
        var t = b.dataset.screen;
        if (t === "howto") renderHowto();
        if (t === "settings") renderSettings();
        if (t === "deck") { UI.editDeck = null; renderDeckList(); }
        showScreen(t);
      });
    });
    if (window.ImageDB) {
      window.ImageDB.applyAll().then(function () {
        if (UI.screen === "home" || UI.screen === "codex") showScreen(UI.screen);
      }).catch(function () {});
    }
    renderAll();
    renderHome();
    showScreen("home");
  }

  /* ---------- 「更新があります」の表示 ---------- */
  UI.showUpdateBanner = function (reg, version) {
    var bar = $("updatebar");
    if (!bar || bar.classList.contains("on")) return;
    bar.querySelector("span").innerHTML = version
      ? TF("🔄 新しいバージョン（{v}）があります", { v: esc(version) })
      : T("🔄 新しいバージョンがあります");
    bar.classList.add("on");
    $("updatebtn").onclick = function () {
      bar.classList.remove("on");
      if (reg && reg.waiting) reg.waiting.postMessage("SKIP_WAITING");
      else location.reload();
    };
  };

  UI.renderAll = renderAll;         // 言語を切り替えたときに使う
  UI.renderHowto = renderHowto;
  UI.renderSettings = renderSettings;
  UI.renderDeckList = renderDeckList;
  UI.init = init;
  window.UI = UI;
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
