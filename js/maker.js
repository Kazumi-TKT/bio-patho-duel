/* =====================================================================
 * js/maker.js  カード作成画面
 * ---------------------------------------------------------------------
 * 効果は自由記述ではなく、用意した「効果パーツ」と「相乗条件パーツ」を
 * 組み合わせて作ります。作ったカードは図鑑・デッキ編集でそのまま使え、
 * data/cards.js と同じ書式で書き出すこともできます。
 * ===================================================================== */
(function () {
  "use strict";

  var Maker = {};
  var S = null;   // 編集中のカード

  /* ---------- 効果パーツの一覧 ----------
   * key    : 効果パーツのop
   * label  : 画面に出す名前
   * fields : 入力する項目（value=数値、to=自分/相手、など）
   * text   : 効果の文を自動で作る関数
   * ------------------------------------------------------------------ */
  var EFFECTS = [
    { key: "heal", label: "HPを回復する", fields: ["value", "to"], def: { value: 2, to: "self" },
      text: function (e) { return TF(e.to === "opp" ? "相手のHP+{v}" : "HP+{v}", { v: e.value }); } },
    { key: "hpDown", label: "HPを減らす", fields: ["value", "to"], def: { value: 2, to: "opp" },
      text: function (e) { return TF(e.to === "self" ? "自分のHP−{v}" : "相手のHP−{v}", { v: e.value }); } },
    { key: "defense", label: "防御レベルを上げ下げする", fields: ["value", "to"], def: { value: 1, to: "self" },
      text: function (e) { return TF(e.to === "opp" ? "相手の防御レベル{v}" : "防御レベル{v}", { v: sign(e.value) }); } },
    { key: "qs", label: "QSを上げ下げする", fields: ["value", "to"], def: { value: 2, to: "self" },
      text: function (e) { return TF(e.to === "opp" ? "相手のQS{v}" : "QS{v}", { v: sign(e.value) }); } },
    { key: "cost", label: "このターンのコストを増やす", fields: ["value"], def: { value: 1 },
      text: function (e) { return TF("このターンのコスト{v}", { v: sign(e.value) }); } },
    { key: "draw", label: "カードを引く", fields: ["value"], def: { value: 1 },
      text: function (e) { return TF("カードを{v}枚引く", { v: e.value }); } },
    { key: "weakenUnits", label: "自分の病害ユニットの影響を減らす", fields: ["value", "filter"], def: { value: 2, filter: {} },
      text: function (e) { return TF("自分の病害スロットの{f}ユニットの影響−{v}", { f: filterText(e.filter), v: e.value }); } },
    { key: "unitPower", label: "対象ユニットの影響を上げ下げする", fields: ["value"], def: { value: 1, unit: "target" },
      text: function (e) { return TF("対象ユニットの影響{v}", { v: sign(e.value) }); } },
    { key: "removeUnit", label: "自分の病害ユニットを1体取り除く", fields: [], def: {},
      text: function () { return T("自分の病害スロットのユニット1体を取り除く"); } },
    { key: "setWeather", label: "天候を変える", fields: [], def: {},
      text: function () { return T("天候を選んで変える（2ターン続く）"); } },
    { key: "hormone", label: "SA／JAの状態にする", fields: ["hormone"], def: { value: "SA" },
      text: function (e) { return TF("{v}の状態になる", { v: e.value }); } },
    { key: "disablePRR", label: "相手のPRR受容体を止める", fields: ["turns"], def: { turns: 2, to: "opp" },
      text: function (e) { return TF("相手のPRR受容体を{n}手番のあいだ無効にする", { n: e.turns }); } },
    { key: "resistNext", label: "次の微生物カードを打ち消されなくする", fields: [], def: {},
      text: function () { return T("次に出す微生物カードは抗菌作用で打ち消されない"); } }
  ];

  /* ---------- 相乗条件パーツの一覧 ---------- */
  var CONDS = [
    { key: "ownField", label: "自陣に指定のカードがある", fields: ["cardId"], def: { id: "SYM-001" },
      text: function (c) { return TF("自陣に「{c}」がある", { c: nameOf(c.id) }); } },
    { key: "oppField", label: "相手の自陣に指定のカードがある", fields: ["cardId"], def: { id: "DEF-001" },
      text: function (c) { return TF("相手の自陣に「{c}」がある", { c: nameOf(c.id) }); } },
    { key: "ownDiscard", label: "自分の捨て札に指定のカードがある", fields: ["cardId"], def: { id: "MET-001" },
      text: function (c) { return TF("自分の捨て札に「{c}」がある", { c: nameOf(c.id) }); } },
    { key: "ownPlant", label: "自分の植物が指定の種類", fields: ["plant"], def: { value: "tomato" },
      text: function (c) { return TF("自分の植物が{p}", { p: plantName(c.value) }); } },
    { key: "oppPlant", label: "相手の植物が指定の種類", fields: ["plant"], def: { value: "rice" },
      text: function (c) { return TF("相手の植物が{p}", { p: plantName(c.value) }); } },
    { key: "weather", label: "天候が指定のもの", fields: ["weather"], def: { values: ["rain"] },
      text: function (c) { return TF("天候が{w}", { w: c.values.map(weatherName).join(T("・")) }); } },
    { key: "qs", label: "QSが一定以上", fields: ["who", "min"], def: { who: "self", min: 6 },
      text: function (c) { return TF(c.who === "opp" ? "相手のQSが{n}以上" : "自分のQSが{n}以上", { n: c.min }); } },
    { key: "selfDiseaseHas", label: "自分の病害スロットに指定のタグのユニットがいる", fields: ["tag"], def: { tags: ["グラム陰性"] },
      text: function (c) { return TF("自分の病害スロットに{t}のユニットがいる", { t: c.tags.map(window.Lang.tag).join(T("・")) }); } },
    { key: "oppHasRgene", label: "相手の自陣にR遺伝子がある", fields: [], def: {},
      text: function () { return T("相手の自陣にR遺伝子がある"); } }
  ];

  var TYPES = [
    ["disease_agent", "病害要因"], ["defense", "防御"], ["symbiont", "共生微生物"],
    ["metabolite", "分泌物質／代謝産物"], ["environment", "天候"], ["farmer", "農家"],
    ["fertilizer", "肥料"], ["special", "特殊"], ["pest", "害虫"]
  ];
  var ZONES = [
    ["none", "使い切り（効果を出して捨て札へ）"], ["field", "自陣スロットに置く"],
    ["disease", "相手の病害スロットに送り込む"], ["trap", "トラップ枠に伏せる"]
  ];
  var RARITIES = [["common", "コモン"], ["rare", "レア"], ["superrare", "スーパーレア"]];
  var LIFESTYLES = [["biotroph", "活物寄生性"], ["hemibiotroph", "半活物寄生性"], ["necrotroph", "殺生性"]];
  var TAG_CHOICES = ["細菌", "グラム陰性", "糸状菌", "卵菌", "原生生物", "共生", "土壌伝染", "受容体", "エフェクター", "分泌物質", "肥料", "トラップ"];

  function sign(v) { return (v >= 0 ? "+" : "−") + Math.abs(v); }
  function nameOf(id) {
    var c = window.Engine.byId(id);
    return c ? c.name.split("（")[0] : id;
  }
  function plantName(k) { return window.Engine.plantByKey(k).name; }
  function weatherName(k) {
    for (var i = 0; i < window.WEATHER_DATA.length; i++) if (window.WEATHER_DATA[i].key === k) return window.WEATHER_DATA[i].name;
    return k;
  }
  function filterText(f) {
    if (!f) return "";
    if (f.tags && f.tags.length) return TF("{t}の", { t: f.tags.map(window.Lang.tag).join(T("・")) });
    if (f.lifestyle && f.lifestyle.length) {
      var m = { biotroph: "活物寄生性", hemibiotroph: "半活物寄生性", necrotroph: "殺生性" };
      return TF("{t}の", { t: f.lifestyle.map(function (x) { return T(m[x]); }).join(T("・")) });
    }
    return "";
  }
  function defOf(list, key) {
    for (var i = 0; i < list.length; i++) if (list[i].key === key) return list[i];
    return null;
  }

  /* ---------- 新しいカードのひな形 ---------- */
  function blank() {
    return {
      id: window.Save.nextCustomId(),
      name: "", rarity: "common", cost: 2, type: "symbiont",
      tags: [], image: "", emoji: "🧬", zone: "field", target: "none",
      basic: [], everyEnd: [], synergy: [],
      text: { basic: "", synergy: "" },
      flavor: "", study: "", keywords: [], simplified: "",
      related: [], antagonists: [], reviewed: false, custom: true,
      unit: null
    };
  }

  /* ---------- 効果の文を自動で作る ---------- */
  function autoText(card) {
    var parts = card.basic.map(function (e) {
      var d = defOf(EFFECTS, e.op);
      return d ? d.text(e) : "";
    }).filter(Boolean);
    var ends = (card.everyEnd || []).map(function (e) {
      var d = defOf(EFFECTS, e.op);
      return d ? d.text(e) : "";
    }).filter(Boolean);
    var head = "";
    if (card.zone === "field") head = T("自陣に置く。");
    else if (card.zone === "disease") head = TF("相手の病害スロットに入る。影響{n}。", { n: card.unit ? card.unit.power : 0 });
    else if (card.zone === "trap") head = T("トラップ枠に伏せ、相手が次に微生物カードを出したとき打ち消す。");
    var basic = head + parts.join(T("、")) + (parts.length ? T("。") : "") +
      (ends.length ? TF("自陣にある間、自分のエンドごとに{e}。", { e: ends.join(T("、")) }) : "");

    var syn = (card.synergy || []).map(function (s) {
      var cond = (s.when || []).map(function (c) {
        var d = defOf(CONDS, c.if);
        return d ? d.text(c) : "";
      }).filter(Boolean).join(T("かつ"));
      var eff;
      if (s.mode === "multiply") eff = s.factor >= 1 ? TF("効果の数値が{n}倍", { n: s.factor }) : T("効果の数値が半分");
      else eff = (s.effects || []).map(function (e) {
        var d = defOf(EFFECTS, e.op);
        return d ? d.text(e) : "";
      }).filter(Boolean).join(T("、"));
      return cond ? TF("{c}なら、{e}。", { c: cond, e: eff }) : "";
    }).filter(Boolean).join(" ");

    return { basic: basic || T("（効果なし）"), synergy: syn || T("（相乗効果なし）") };
  }
  Maker.autoText = autoText;

  /* ---------- 画面 ---------- */
  // 表示の直前に訳す（辞書に無ければ日本語のまま）
  function el(t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h !== undefined) e.innerHTML = window.Lang ? window.Lang.t(h) : h; return e; }
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  function field(label, node, hint) {
    var w = el("div", "mkfield");
    w.appendChild(el("label", "mklabel", esc(label)));
    w.appendChild(node);
    if (hint) w.appendChild(el("div", "dim", esc(hint)));
    return w;
  }
  function input(value, oninput, type) {
    var i = document.createElement("input");
    i.type = type || "text";
    i.className = "mkinput";
    i.value = value == null ? "" : value;
    i.addEventListener("input", function () { oninput(i.value); });
    return i;
  }
  function textarea(value, oninput, rows) {
    var t = document.createElement("textarea");
    t.className = "mkinput";
    t.rows = rows || 3;
    t.value = value || "";
    t.addEventListener("input", function () { oninput(t.value); });
    return t;
  }
  function select(options, value, onchange) {
    var s = document.createElement("select");
    s.className = "mkinput";
    options.forEach(function (o) {
      var op = document.createElement("option");
      op.value = o[0]; op.textContent = T(o[1]);   // 選択肢も訳す
      if (o[0] === value) op.selected = true;
      s.appendChild(op);
    });
    s.addEventListener("change", function () { onchange(s.value); });
    return s;
  }
  function numInput(value, onchange, min, max) {
    var i = document.createElement("input");
    i.type = "number";
    i.className = "mkinput num";
    i.value = value;
    i.min = (min === undefined ? -9 : min);
    i.max = (max === undefined ? 9 : max);
    i.addEventListener("input", function () {
      var v = parseInt(i.value, 10);
      if (!isNaN(v)) onchange(v);
    });
    return i;
  }

  Maker.render = function () {
    var root = $("maker");
    root.innerHTML = "";
    if (!S) S = blank();

    root.appendChild(el("h1", "", "カード作成"));
    root.appendChild(el("p", "dim", "効果は用意された部品を組み合わせて作ります。作ったカードは図鑑とデッキ編集で使えます。"));

    // ===== プレビュー =====
    var t = autoText(S);
    S.text = t;
    var prev = el("div", "mkpreview");
    var pv = el("div", "card " + S.rarity);
    pv.appendChild(el("div", "cst", String(S.cost)));
    var art = el("div", "art");
    if (S.image) {
      var im = document.createElement("img"); im.src = S.image; art.appendChild(im);
    } else art.textContent = S.emoji || "🧬";
    pv.appendChild(art);
    pv.appendChild(el("div", "nm", esc(S.name || "（名前未設定）")));
    prev.appendChild(pv);
    var ptxt = el("div", "mkptxt");
    ptxt.appendChild(el("div", "", "<b>①</b> " + esc(t.basic)));
    ptxt.appendChild(el("div", "dim", "<b>②</b> " + esc(t.synergy)));
    prev.appendChild(ptxt);
    root.appendChild(prev);

    // ===== 基本情報 =====
    root.appendChild(el("h2", "", "基本情報"));
    root.appendChild(field("カード名", input(S.name, function (v) { S.name = v; updatePreview(); })));
    var row1 = el("div", "row");
    row1.appendChild(field("レアリティ", select(RARITIES, S.rarity, function (v) { S.rarity = v; Maker.render(); })));
    row1.appendChild(field("コスト", numInput(S.cost, function (v) { S.cost = Math.max(0, Math.min(9, v)); updatePreview(); }, 0, 9)));
    root.appendChild(row1);
    root.appendChild(field("種類", select(TYPES, S.type, function (v) {
      S.type = v;
      if (v === "disease_agent") { S.zone = "disease"; if (!S.unit) S.unit = { power: 3, host: ["all"], lifestyle: "necrotroph", pamp: null, soilborne: false, weather: {} }; }
      else if (v === "defense" || v === "symbiont") { S.zone = "field"; S.unit = null; }
      else { S.unit = null; }
      Maker.render();
    })));
    root.appendChild(field("置き場所", select(ZONES, S.zone, function (v) {
      S.zone = v;
      if (v === "disease" && !S.unit) S.unit = { power: 3, host: ["all"], lifestyle: "necrotroph", pamp: null, soilborne: false, weather: {} };
      if (v !== "disease") S.unit = null;
      Maker.render();
    })));
    root.appendChild(field("絵文字（画像がないときに表示）", input(S.emoji, function (v) { S.emoji = v.slice(0, 4); updatePreview(); })));

    // タグ
    var tagBox = el("div", "row wrap");
    TAG_CHOICES.forEach(function (tg) {
      var on = S.tags.indexOf(tg) >= 0;
      var b = el("button", "chipbtn" + (on ? " on" : ""), tg);
      b.addEventListener("click", function () {
        if (on) S.tags = S.tags.filter(function (x) { return x !== tg; });
        else S.tags.push(tg);
        Maker.render();
      });
      tagBox.appendChild(b);
    });
    root.appendChild(field("タグ（相乗条件で使われます）", tagBox));

    // ===== 病害要因のデータ =====
    if (S.zone === "disease" && S.unit) {
      root.appendChild(el("h2", "", "病害要因のデータ"));
      root.appendChild(field("影響（エンドに相手のHPを減らす量）",
        numInput(S.unit.power, function (v) { S.unit.power = Math.max(0, Math.min(9, v)); updatePreview(); }, 0, 9)));
      var hostBox = el("div", "row wrap");
      [["all", "すべて"]].concat(window.PLANT_DATA.map(function (p) { return [p.key, p.name]; })).forEach(function (h) {
        var on = S.unit.host.indexOf(h[0]) >= 0;
        var b = el("button", "chipbtn" + (on ? " on" : ""), h[1]);
        b.addEventListener("click", function () {
          if (h[0] === "all") S.unit.host = ["all"];
          else {
            S.unit.host = S.unit.host.filter(function (x) { return x !== "all"; });
            if (on) S.unit.host = S.unit.host.filter(function (x) { return x !== h[0]; });
            else S.unit.host.push(h[0]);
            if (!S.unit.host.length) S.unit.host = ["all"];
          }
          Maker.render();
        });
        hostBox.appendChild(b);
      });
      root.appendChild(field("宿主", hostBox, "合わない植物に出すと、非宿主抵抗性で影響が半分になります"));
      root.appendChild(field("生活様式", select(LIFESTYLES, S.unit.lifestyle, function (v) { S.unit.lifestyle = v; })));
      root.appendChild(field("PAMP（対応するPRR受容体に見つかります）",
        select([["", "なし"], ["flg22", "flg22（FLS2に認識される）"], ["chitin", "キチン（キチン受容体に認識される）"]],
          S.unit.pamp || "", function (v) { S.unit.pamp = v || null; })));
      var sb = el("button", "chipbtn" + (S.unit.soilborne ? " on" : ""), "土壌伝染性");
      sb.addEventListener("click", function () { S.unit.soilborne = !S.unit.soilborne; Maker.render(); });
      root.appendChild(field("性質", sb));
      var wxBox = el("div", "row wrap");
      window.WEATHER_DATA.forEach(function (w) {
        var cur = S.unit.weather[w.key] || 1;
        var b = el("button", "chipbtn" + (cur !== 1 ? " on" : ""),
          w.name + "：" + (cur > 1 ? "強化" : cur < 1 ? "弱体" : "—"));
        b.addEventListener("click", function () {
          var next = cur === 1 ? 1.5 : (cur > 1 ? 0.5 : 1);
          if (next === 1) delete S.unit.weather[w.key]; else S.unit.weather[w.key] = next;
          Maker.render();
        });
        wxBox.appendChild(b);
      });
      root.appendChild(field("天候による強化・弱体（タップで切り替え）", wxBox));
    }

    // ===== 効果パーツ =====
    root.appendChild(el("h2", "", "① 基本効果"));
    root.appendChild(effectList(S.basic, function () { Maker.render(); }));
    var addB = el("button", "btn sub small", "＋ 効果を追加");
    addB.addEventListener("click", function () { pickEffect(function (e) { S.basic.push(e); syncTarget(); Maker.render(); }); });
    root.appendChild(addB);

    if (S.zone === "field") {
      root.appendChild(el("h3", "", "毎エンドに発動する効果（持続）"));
      root.appendChild(effectList(S.everyEnd, function () { Maker.render(); }));
      var addE = el("button", "btn sub small", "＋ 持続効果を追加");
      addE.addEventListener("click", function () { pickEffect(function (e) { S.everyEnd.push(e); Maker.render(); }); });
      root.appendChild(addE);
    }

    // ===== 相乗効果 =====
    root.appendChild(el("h2", "", "② 相乗効果"));
    (S.synergy || []).forEach(function (sy, i) {
      var box = el("div", "mkpart");
      var head = el("div", "row");
      var ttl = el("div", "", "<b>条件</b>");
      ttl.style.flex = "1";
      head.appendChild(ttl);
      var del = el("button", "btn sub small icon", "×");
      del.addEventListener("click", function () { S.synergy.splice(i, 1); Maker.render(); });
      head.appendChild(del);
      box.appendChild(head);
      (sy.when || []).forEach(function (c, j) {
        var d = defOf(CONDS, c.if);
        var r = el("div", "row");
        var tx = el("div", "mkline", esc(d ? d.text(c) : c.if));
        tx.style.flex = "1";
        r.appendChild(tx);
        var dc = el("button", "btn sub small icon", "×");
        dc.addEventListener("click", function () { sy.when.splice(j, 1); Maker.render(); });
        r.appendChild(dc);
        box.appendChild(r);
      });
      var ac = el("button", "btn sub small", "＋ 条件を追加");
      ac.addEventListener("click", function () { pickCond(function (c) { sy.when.push(c); Maker.render(); }); });
      box.appendChild(ac);

      box.appendChild(el("div", "", "<b>成立したときの効果</b>"));
      box.appendChild(select([["multiply", "基本効果の数値を変える（強化・弱化）"], ["add", "効果を追加する"]], sy.mode,
        function (v) { sy.mode = v; if (v === "multiply" && !sy.factor) sy.factor = 2; if (v === "add" && !sy.effects) sy.effects = []; Maker.render(); }));
      if (sy.mode === "multiply") {
        box.appendChild(select([["2", "2倍にする（強化）"], ["0.5", "半分にする（弱化・相殺）"], ["0", "無効にする"]],
          String(sy.factor), function (v) { sy.factor = parseFloat(v); Maker.render(); }));
      } else {
        box.appendChild(effectList(sy.effects, function () { Maker.render(); }));
        var ae = el("button", "btn sub small", "＋ 効果を追加");
        ae.addEventListener("click", function () { pickEffect(function (e) { sy.effects.push(e); Maker.render(); }); });
        box.appendChild(ae);
      }
      root.appendChild(box);
    });
    var addS = el("button", "btn sub small", "＋ 相乗効果を追加");
    addS.addEventListener("click", function () {
      S.synergy.push({ when: [], mode: "multiply", factor: 2 });
      Maker.render();
    });
    root.appendChild(addS);

    // ===== 解説 =====
    root.appendChild(el("h2", "", "説明文"));
    root.appendChild(field("一言説明（対戦中に表示・30字程度）", input(S.flavor, function (v) { S.flavor = v; updatePreview(); })));
    root.appendChild(field("詳しい解説（図鑑に表示・3〜6文）", textarea(S.study, function (v) { S.study = v; updatePreview(); }, 5)));
    root.appendChild(field("キーワード（コンマ区切り）", input(S.keywords.join("、"), function (v) {
      S.keywords = v.split(/[、,]/).map(function (x) { return x.trim(); }).filter(Boolean);
    })));
    root.appendChild(field("ゲーム上の単純化の注記", textarea(S.simplified, function (v) { S.simplified = v; }, 2)));

    // ===== 画像 =====
    root.appendChild(el("h2", "", "イラスト"));
    root.appendChild(el("p", "dim", "選んだ画像はアプリの中で512×512のWebPに縮小・圧縮して保存します（端末内のIndexedDB）。"));
    var fileIn = document.createElement("input");
    fileIn.type = "file";
    fileIn.accept = "image/*";
    fileIn.className = "mkinput";
    fileIn.addEventListener("change", function () {
      var f = fileIn.files && fileIn.files[0];
      if (!f) return;
      var note = $("mkimgnote");
      note.textContent = "処理しています…";
      window.ImageDB.processFile(f).then(function (r) {
        S.image = r.dataUrl;
        S.pendingImage = true;
        note.textContent = TF("取り込みました（約{kb}KB・品質{q}）", { kb: Math.round(r.bytes / 1024), q: r.quality });
        updatePreview();
      }).catch(function (e) {
        note.textContent = T("取り込めませんでした：") + e.message;
      });
    });
    root.appendChild(fileIn);
    var note = el("div", "dim", S.image ? "画像あり" : "画像なし（絵文字で表示されます）");
    note.id = "mkimgnote";
    root.appendChild(note);
    if (S.image) {
      var rm = el("button", "btn sub small", "画像を外す");
      rm.addEventListener("click", function () { S.image = ""; S.pendingImage = true; Maker.render(); });
      root.appendChild(rm);
    }

    // ===== 保存など =====
    root.appendChild(el("div", "hr"));
    var errs = validate(S);
    var warn = el("div", "warn-txt", errs.length ? "⚠️ " + esc(T(errs[0])) : "");
    warn.id = "mkwarn";
    warn.style.display = errs.length ? "block" : "none";
    root.appendChild(warn);
    var save = el("button", "btn" + (errs.length ? " sub" : " primary"), "💾 このカードを保存する");
    save.id = "mksave";
    save.disabled = errs.length > 0;
    save.addEventListener("click", function () {
      S.text = autoText(S);
      var card = JSON.parse(JSON.stringify(S));
      delete card.pendingImage;
      var dataUrl = card.image;
      if (dataUrl && dataUrl.indexOf("data:") === 0) {
        window.ImageDB.put(card.id, dataUrl).catch(function () {});
      } else if (!dataUrl) {
        window.ImageDB.del(card.id);
      }
      window.Save.saveCustomCard(card);
      alert(TF("「{n}」を保存しました。図鑑とデッキ編集で使えます。", { n: card.name }));
      S = null;
      Maker.render();
    });
    root.appendChild(save);

    var nw = el("button", "btn sub", "新しいカードを作る");
    nw.addEventListener("click", function () { S = blank(); Maker.render(); });
    root.appendChild(nw);

    // ===== 作ったカードの一覧 =====
    var list = window.Save.data.customCards || [];
    root.appendChild(el("h2", "", TF("作ったカード（{n}枚）", { n: list.length })));
    if (!list.length) root.appendChild(el("p", "dim", "まだありません。"));
    list.forEach(function (c) {
      var row = el("div", "deckrow");
      var mini = el("div", "card mini " + c.rarity);
      var a = el("div", "art");
      if (c.image) { var i2 = document.createElement("img"); i2.src = c.image; a.appendChild(i2); }
      else a.textContent = c.emoji || "🧬";
      mini.appendChild(a);
      mini.appendChild(el("div", "nm", esc(c.name)));
      row.appendChild(mini);
      var info = el("div", "dkinfo");
      info.appendChild(el("div", "dknm", esc(c.name)));
      info.appendChild(el("div", "dim", c.id + TF("／コスト{n}", { n: c.cost })));
      row.appendChild(info);
      var ctl = el("div", "dkctl");
      var ed = el("button", "btn sub small", "編集");
      ed.addEventListener("click", function () {
        S = JSON.parse(JSON.stringify(c));
        Maker.render();
        window.scrollTo(0, 0);
      });
      ctl.appendChild(ed);
      var dl = el("button", "btn sub small", "削除");
      dl.addEventListener("click", function () {
        if (confirm(TF("「{n}」を削除しますか？", { n: c.name }))) { window.Save.removeCustomCard(c.id); Maker.render(); }
      });
      ctl.appendChild(dl);
      row.appendChild(ctl);
      root.appendChild(row);
    });

    // ===== 書き出し・読み込み =====
    root.appendChild(el("h2", "", "書き出し・読み込み"));
    root.appendChild(el("p", "dim", "書き出した文章を data/cards.js に貼り付けると、正式なカードとして全員が使えるようになります。"));
    var ta = textarea("", function () {}, 6);
    ta.id = "mkexport";
    var ex = el("button", "btn sub", "📤 cards.js の書式で書き出す");
    ex.addEventListener("click", function () {
      ta.value = Maker.exportCardsJs(list);
      ta.focus(); ta.select();
    });
    var ex2 = el("button", "btn sub", "📋 クリップボードにコピー");
    ex2.addEventListener("click", function () {
      if (!ta.value) ta.value = Maker.exportCardsJs(list);
      if (navigator.clipboard) navigator.clipboard.writeText(ta.value).then(function () { alert("コピーしました"); },
        function () { alert("コピーできませんでした。文章を選んでコピーしてください。"); });
      else alert("この環境では自動コピーができません。文章を選んでコピーしてください。");
    });
    var im = el("button", "btn sub", "📥 自作カードを読み込む（JSON）");
    im.addEventListener("click", function () {
      try {
        var arr = JSON.parse(ta.value);
        if (!Array.isArray(arr)) throw new Error("配列ではありません");
        arr.forEach(function (c) { if (c && c.id && c.name) window.Save.saveCustomCard(c); });
        alert(TF("{n}枚を読み込みました。", { n: arr.length }));
        Maker.render();
      } catch (e) {
        alert(T("読み込めませんでした：") + e.message + "\n" + T("（書き出しの「JSONで書き出す」で作った文章を貼り付けてください）"));
      }
    });
    var exj = el("button", "btn sub", "📤 JSONで書き出す（読み込み用）");
    exj.addEventListener("click", function () {
      ta.value = JSON.stringify(list, null, 2);
      ta.focus(); ta.select();
    });
    root.appendChild(ex);
    root.appendChild(ex2);
    root.appendChild(exj);
    root.appendChild(ta);
    root.appendChild(im);

    var home = el("button", "btn sub", "ホームに戻る");
    home.addEventListener("click", function () { window.UI.showScreen("home"); });
    root.appendChild(home);

    function updatePreview() {
      S.text = autoText(S);
      // 入力に応じて保存ボタンと注意書きを更新する
      var es = validate(S);
      var sv = $("mksave"), wn = $("mkwarn");
      if (sv) {
        sv.disabled = es.length > 0;
        sv.className = "btn" + (es.length ? " sub" : " primary");
      }
      if (wn) {
        wn.style.display = es.length ? "block" : "none";
        wn.innerHTML = es.length ? "⚠️ " + esc(T(es[0])) : "";
      }
      var p = root.querySelector(".mkpreview");
      if (!p) return;
      var nm = p.querySelector(".nm");
      if (nm) nm.textContent = S.name || "（名前未設定）";
      var cst = p.querySelector(".cst");
      if (cst) cst.textContent = String(S.cost);
      var txt = root.querySelectorAll(".mkptxt > div");
      if (txt[0]) txt[0].innerHTML = "<b>①</b> " + esc(S.text.basic);
      if (txt[1]) txt[1].innerHTML = "<b>②</b> " + esc(S.text.synergy);
      var art2 = p.querySelector(".art");
      if (art2) {
        art2.innerHTML = "";
        if (S.image) { var i3 = document.createElement("img"); i3.src = S.image; art2.appendChild(i3); }
        else art2.textContent = S.emoji || "🧬";
      }
    }
  };

  /* ---------- 対象の必要性を自動で決める ---------- */
  function syncTarget() {
    var need = "none";
    (S.basic || []).concat(S.synergy ? [] : []).forEach(function (e) {
      if (e.op === "unitPower") need = (S.zone === "disease") ? "none" : "myUnitOnOpp";
      if (e.op === "removeUnit") need = "unitOnMe";
      if (e.op === "setWeather") need = "weather";
    });
    S.target = need;
  }

  /* ---------- 効果の一覧表示 ---------- */
  function effectList(arr, onChange) {
    var box = el("div");
    (arr || []).forEach(function (e, i) {
      var d = defOf(EFFECTS, e.op);
      var r = el("div", "row");
      var tx = el("div", "mkline", esc(d ? d.text(e) : e.op));
      tx.style.flex = "1";
      r.appendChild(tx);
      var del = el("button", "btn sub small icon", "×");
      del.addEventListener("click", function () { arr.splice(i, 1); onChange(); });
      r.appendChild(del);
      box.appendChild(r);
    });
    if (!arr || !arr.length) box.appendChild(el("div", "dim", "（まだありません）"));
    return box;
  }

  /* ---------- 効果パーツを選ぶシート ---------- */
  function pickEffect(cb) {
    window.UI.openSheetCustom(function (sh) {
      sh.appendChild(el("h3", "", "効果パーツを選ぶ"));
      EFFECTS.forEach(function (d) {
        var b = el("button", "btn sub", d.label);
        b.addEventListener("click", function () {
          var e = Object.assign({ op: d.key }, JSON.parse(JSON.stringify(d.def || {})));
          window.UI.closeSheet();
          editEffect(d, e, cb);
        });
        sh.appendChild(b);
      });
      var cl = el("button", "btn sub", "閉じる");
      cl.addEventListener("click", window.UI.closeSheet);
      sh.appendChild(cl);
    });
  }

  function editEffect(d, e, cb) {
    window.UI.openSheetCustom(function (sh) {
      sh.appendChild(el("h3", "", d.label));
      if (d.fields.indexOf("value") >= 0) {
        sh.appendChild(field("数値", numInput(e.value, function (v) { e.value = v; }, -9, 9)));
      }
      if (d.fields.indexOf("turns") >= 0) {
        sh.appendChild(field("手番の数", numInput(e.turns, function (v) { e.turns = Math.max(1, v); }, 1, 6)));
      }
      if (d.fields.indexOf("to") >= 0) {
        sh.appendChild(field("だれに", select([["self", "自分"], ["opp", "相手"]], e.to || "self", function (v) { e.to = v; })));
      }
      if (d.fields.indexOf("hormone") >= 0) {
        sh.appendChild(field("どちらの経路", select([["SA", "SA（活物寄生性に強い）"], ["JA", "JA（殺生性に強い）"]], e.value || "SA", function (v) { e.value = v; })));
      }
      if (d.fields.indexOf("filter") >= 0) {
        var opts = [["", "すべてのユニット"], ["biotroph", "活物寄生性だけ"], ["hemibiotroph", "半活物寄生性だけ"],
                    ["necrotroph", "殺生性だけ"], ["グラム陰性", "グラム陰性だけ"], ["糸状菌", "糸状菌だけ"], ["soil", "土壌伝染性だけ"]];
        sh.appendChild(field("対象をしぼる", select(opts, "", function (v) {
          e.filter = {};
          if (v === "soil") e.filter.soilborne = true;
          else if (v === "biotroph" || v === "hemibiotroph" || v === "necrotroph") e.filter.lifestyle = [v];
          else if (v) e.filter.tags = [v];
        })));
      }
      var ok = el("button", "btn primary", "この効果を追加する");
      ok.addEventListener("click", function () { window.UI.closeSheet(); cb(e); });
      sh.appendChild(ok);
      var cl = el("button", "btn sub", "やめる");
      cl.addEventListener("click", window.UI.closeSheet);
      sh.appendChild(cl);
    });
  }

  /* ---------- 相乗条件パーツを選ぶシート ---------- */
  function pickCond(cb) {
    window.UI.openSheetCustom(function (sh) {
      sh.appendChild(el("h3", "", "相乗条件パーツを選ぶ"));
      CONDS.forEach(function (d) {
        var b = el("button", "btn sub", d.label);
        b.addEventListener("click", function () {
          var c = Object.assign({ if: d.key }, JSON.parse(JSON.stringify(d.def || {})));
          window.UI.closeSheet();
          editCond(d, c, cb);
        });
        sh.appendChild(b);
      });
      var cl = el("button", "btn sub", "閉じる");
      cl.addEventListener("click", window.UI.closeSheet);
      sh.appendChild(cl);
    });
  }

  function editCond(d, c, cb) {
    window.UI.openSheetCustom(function (sh) {
      sh.appendChild(el("h3", "", d.label));
      if (d.fields.indexOf("cardId") >= 0) {
        var opts = window.CARD_DATA.map(function (x) { return [x.id, x.id + " " + x.name.split("（")[0]]; });
        sh.appendChild(field("どのカード", select(opts, c.id, function (v) { c.id = v; })));
      }
      if (d.fields.indexOf("plant") >= 0) {
        sh.appendChild(field("植物", select(window.PLANT_DATA.map(function (p) { return [p.key, p.name]; }), c.value, function (v) { c.value = v; })));
      }
      if (d.fields.indexOf("weather") >= 0) {
        sh.appendChild(field("天候", select(window.WEATHER_DATA.map(function (w) { return [w.key, w.name]; }), c.values[0], function (v) { c.values = [v]; })));
      }
      if (d.fields.indexOf("who") >= 0) {
        sh.appendChild(field("だれのQS", select([["self", "自分"], ["opp", "相手"]], c.who, function (v) { c.who = v; })));
        sh.appendChild(field("いくつ以上", numInput(c.min, function (v) { c.min = Math.max(0, Math.min(10, v)); }, 0, 10)));
      }
      if (d.fields.indexOf("tag") >= 0) {
        sh.appendChild(field("タグ", select(TAG_CHOICES.map(function (t) { return [t, t]; }), c.tags[0], function (v) { c.tags = [v]; })));
      }
      var ok = el("button", "btn primary", "この条件を追加する");
      ok.addEventListener("click", function () { window.UI.closeSheet(); cb(c); });
      sh.appendChild(ok);
      var cl = el("button", "btn sub", "やめる");
      cl.addEventListener("click", window.UI.closeSheet);
      sh.appendChild(cl);
    });
  }

  /* ---------- 入力のチェック ---------- */
  function validate(c) {
    var e = [];
    if (!c.name || !c.name.trim()) e.push("カード名を入れてください");
    if (c.zone !== "disease" && c.zone !== "trap" && (!c.basic || !c.basic.length) && (!c.everyEnd || !c.everyEnd.length)) {
      e.push("効果を1つ以上入れてください");
    }
    if (!c.flavor || !c.flavor.trim()) e.push("一言説明を入れてください");
    if (!c.study || !c.study.trim()) e.push("詳しい解説を入れてください");
    return e;
  }

  /* ---------- data/cards.js の書式で書き出す ---------- */
  Maker.exportCardsJs = function (list) {
    if (!list || !list.length) return "// 書き出すカードがありません";
    var out = ["/* ===== カード作成画面で作ったカード =====",
      " * この内容を data/cards.js の window.CARD_DATA = [ ... ] の中に貼り付けると、",
      " * 正式なカードとして全員が使えるようになります。",
      " * 画像は images/cards/ に カードID.webp の名前で置いてください。",
      " */", ""];
    list.forEach(function (c) {
      var o = JSON.parse(JSON.stringify(c));
      delete o.custom;
      delete o.pendingImage;
      o.image = "images/cards/" + o.id + ".webp";
      out.push("  // ===== " + o.id + " " + o.name + " =====");
      out.push("  {");
      out.push('    id: ' + JSON.stringify(o.id) + ',');
      out.push('    name: ' + JSON.stringify(o.name) + ',');
      out.push('    rarity: ' + JSON.stringify(o.rarity) + ',');
      out.push('    cost: ' + o.cost + ',');
      out.push('    type: ' + JSON.stringify(o.type) + ',');
      out.push('    tags: ' + JSON.stringify(o.tags) + ',');
      out.push('    image: ' + JSON.stringify(o.image) + ',');
      out.push('    emoji: ' + JSON.stringify(o.emoji || "") + ',');
      out.push('    zone: ' + JSON.stringify(o.zone) + ',');
      out.push('    target: ' + JSON.stringify(o.target || "none") + ',');
      if (o.unit) out.push('    unit: ' + JSON.stringify(o.unit) + ',');
      out.push('    basic: ' + JSON.stringify(o.basic) + ',');
      if (o.everyEnd && o.everyEnd.length) out.push('    everyEnd: ' + JSON.stringify(o.everyEnd) + ',');
      out.push('    synergy: ' + JSON.stringify(o.synergy) + ',');
      out.push('    text: {');
      out.push('      basic: ' + JSON.stringify(o.text.basic) + ',');
      out.push('      synergy: ' + JSON.stringify(o.text.synergy));
      out.push('    },');
      out.push('    flavor: ' + JSON.stringify(o.flavor) + ',');
      out.push('    study: ' + JSON.stringify(o.study) + ',');
      out.push('    keywords: ' + JSON.stringify(o.keywords || []) + ',');
      out.push('    simplified: ' + JSON.stringify(o.simplified || "") + ',');
      out.push('    related: ' + JSON.stringify(o.related || []) + ',');
      out.push('    antagonists: ' + JSON.stringify(o.antagonists || []) + ',');
      out.push('    reviewed: false');
      out.push("  },");
      out.push("");
    });
    return out.join("\n");
  };

  window.Maker = Maker;
})();
