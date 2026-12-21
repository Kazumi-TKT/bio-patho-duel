/* =====================================================================
 * js/engine.js  ルールと対戦処理
 * ---------------------------------------------------------------------
 * ルールの数値はすべて Engine.RULES にまとめてあります。
 * ===================================================================== */
(function () {
  "use strict";

  /* ---------- ログ文の組み立て ----------
   * 英語に切り替えたときのために、文の形を辞書のキーにして差し込む。
   * 辞書が無い環境（CPU検証など）では日本語のまま組み立てる。
   * ------------------------------------------------------------------ */
  function L(s, v) {
    if (typeof window !== "undefined" && window.TF) return window.TF(s, v || {});
    var out = s;
    for (var k in (v || {})) out = out.split("{" + k + "}").join(v[k]);
    return out;
  }

  function shortN(n) { return String(n).split("（")[0].split(" (")[0].trim(); }

  var Engine = {};

  Engine.RULES = {
    maxTurn: 6,            // 6ターン目（結実）の終わりで終了
    handStart: 5,          // 初期手札
    handMax: 7,            // 手札上限
    costBase: 3,           // 1ターン目のコスト
    costGrow: 1,           // 毎ターンの増加
    secondPlayerBonus: 2,  // 後攻の1ターン目のコスト+2（先攻有利の補正）
    fieldSlots: 3,
    diseaseSlots: 3,
    qsThreshold: 6,        // QS発動の値
    qsTier1: 6,            // QSがこの値以上で、自分の細菌ユニットの影響+1
    qsTier2: 9,            // QSがこの値以上で、自分の細菌ユニットの影響+2
    qsMax: 10,
    nonHostFactor: 0.5,    // 非宿主抵抗性
    ptiFactor: 0.5,        // PTIによる軽減
    etiPenalty: 4,         // ETIでユニットの影響を下げる量
    idleLimit: 2           // ダメージ0のエンドがこの回数続くとユニットは場を離れる
  };

  function byId(id) {
    for (var i = 0; i < window.CARD_DATA.length; i++) {
      if (window.CARD_DATA[i].id === id) return window.CARD_DATA[i];
    }
    return null;
  }
  Engine.byId = byId;

  // そのユニットを、このカードの対象にできるか
  // （付着器カードのように targetFilter を持つカードは、合うユニットだけを選べる）
  Engine.canTargetUnit = function (card, unit, me) {
    if (!unit) return false;
    if (card.target === "myUnitOnOpp" && unit.owner !== me) return false;
    if (card.target === "unitOnMe" && unit.owner === me) return false;
    if (card.targetFilter) {
      var f = card.targetFilter;
      if (f.tags) {
        for (var i = 0; i < f.tags.length; i++) {
          if (unit.card.tags.indexOf(f.tags[i]) < 0) return false;
        }
      }
      if (f.lifestyle && f.lifestyle.indexOf(unit.card.unit.lifestyle) < 0) return false;
    }
    return true;
  };

  function plantByKey(k) {
    for (var i = 0; i < window.PLANT_DATA.length; i++) {
      if (window.PLANT_DATA[i].key === k) return window.PLANT_DATA[i];
    }
    return window.PLANT_DATA[0];
  }
  Engine.plantByKey = plantByKey;

  // 種（seed）から同じ順番の乱数を作る。オンライン対戦で両者の盤面をそろえるのに使う。
  Engine.makeRnd = function (seed) {
    var t = (seed >>> 0) || 1;
    return function () {
      t += 0x6D2B79F5;
      var r = t;
      r = Math.imul(r ^ (r >>> 15), r | 1);
      r ^= r + Math.imul(r ^ (r >>> 7), r | 61);
      return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
    };
  };

  function shuffle(a, rnd) {
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor((rnd ? rnd() : Math.random()) * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  Engine.shuffle = shuffle;

  /* =====================================================================
   * Game
   * ===================================================================== */
  function Game(opts) {
    opts = opts || {};
    var self = this;
    this.rnd = opts.rnd || Math.random;
    this.silent = !!opts.silent;
    this.onLog = opts.onLog || function () {};
    this.onEffect = opts.onEffect || function () {};
    this.log = [];
    this.gimmicks = {};
    this.synergyCount = 0;
    this.uidSeq = 0;        // 場に出たカードの通し番号（画面の演出で使う）
    this.removed = [];      // 場を離れたカードの記録（フェードアウト演出で使う）
    this.over = false;
    this.winner = null;      // 0 / 1 / "draw"
    this.turn = 1;
    this.autoclaveUsed = false;

    var plantKeys = window.PLANT_DATA.map(function (p) { return p.key; });
    var pk = opts.plants || [
      plantKeys[Math.floor(this.rnd() * plantKeys.length)],
      plantKeys[Math.floor(this.rnd() * plantKeys.length)]
    ];

    this.first = (typeof opts.first === "number") ? opts.first : (this.rnd() < 0.5 ? 0 : 1);
    this.active = this.first;

    this.players = [0, 1].map(function (i) {
      var plant = plantByKey(pk[i]);
      var deck = (opts.decks && opts.decks[i] ? opts.decks[i] : []).map(byId).filter(Boolean);
      shuffle(deck, self.rnd);
      return {
        index: i,
        name: (opts.names && opts.names[i]) || (i === 0 ? L("あなた") : L("相手")),
        tag: (i === 0 ? L("あなた") : L("相手")),   // テロップ用の短い呼び名
        plant: plant,
        hp: plant.hp,
        maxHp: plant.hp,
        defense: plant.startDefense,
        cost: 0,
        qs: 0,
        deck: deck,
        hand: [],
        discard: [],
        field: [],       // { card }
        disease: [],     // { card, owner, bonus, effector, etiDone }
        trap: null,
        hormone: null,
        hormoneTurns: 0,
        nitrogen: 0,
        sterilized: 0,
        prrDisabled: 0,
        lockedSlots: 0,
        lockTurns: 0,
        resistNext: false,
        gm: false,
        gmCostPenalty: 0,
        autoclaveUsed: false
      };
    });

    // 効果パーツから呼ばれる窓口
    this.pushLog = function (text) { self.addLog(text); };
    this.draw = function (i) { self.drawCard(i); };
    this.effect = function (name) { self.onEffect(name); };
    this.flagGimmick = function (name) { self.gimmicks[name] = (self.gimmicks[name] || 0) + 1; };
    this.checkETI = function (i) { self.doCheckETI(i); };
    this.removeUnit = function (defIdx, unit) { self.doRemoveUnit(defIdx, unit); };
    this.weatherName = function () { return self.weatherInfo().name; };
    this.autoclave = function () { self.doAutoclave(); };

    this.weather = window.WEATHER_DATA[Math.floor(this.rnd() * window.WEATHER_DATA.length)].key;
    this.weatherTimer = 4;  // 手番数（2ターン＝4手番）

    for (var i = 0; i < 2; i++) {
      for (var j = 0; j < Engine.RULES.handStart; j++) this.drawCard(i);
    }
    this.addLog(L("試合開始　あなた（{a}）対 {b}（{c}）／天候 {w}／先攻 {f}", {
      a: this.players[0].plant.name, b: this.players[1].name,
      c: this.players[1].plant.name, w: this.weatherInfo().name,
      f: this.players[this.first].tag }));
    this.beginTurn();
  }

  Game.prototype.addLog = function (text) {
    this.log.push(text);
    if (!this.silent) this.onLog(text);
  };

  Game.prototype.weatherInfo = function () {
    for (var i = 0; i < window.WEATHER_DATA.length; i++) {
      if (window.WEATHER_DATA[i].key === this.weather) return window.WEATHER_DATA[i];
    }
    return window.WEATHER_DATA[0];
  };

  Game.prototype.opp = function (i) { return i === 0 ? 1 : 0; };

  /* ---------- ドロー ---------- */
  Game.prototype.drawCard = function (i) {
    var p = this.players[i];
    if (!p.deck.length) {
      if (!p.discard.length) return;
      p.deck = shuffle(p.discard.slice(), this.rnd);
      p.discard = [];
      this.addLog(L("{p} 捨て札を山札に戻した", { p: p.tag }));
    }
    if (p.hand.length >= Engine.RULES.handMax) { p.deck.shift(); return; }
    p.hand.push(p.deck.shift());
  };

  /* ---------- ターン開始 ---------- */
  Game.prototype.beginTurn = function () {
    var R = Engine.RULES;
    var p = this.players[this.active];
    this.drawCard(this.active);
    var c = R.costBase + (this.turn - 1) * R.costGrow;
    if (this.turn === 1 && this.active !== this.first) c += R.secondPlayerBonus;
    if (p.plant.slowCost && this.turn > 1) c -= 1;
    c -= p.gmCostPenalty;
    p.cost = Math.max(1, c);
    this.addLog(L("― {n}ターン目：{p}の手番（コスト {c}）", { n: this.turn, p: p.tag, c: p.cost }));
  };

  /* ---------- カードを使えるか ---------- */
  Game.prototype.canPlay = function (i, card) {
    var p = this.players[i], o = this.players[this.opp(i)];
    if (this.over || this.active !== i) return false;
    if (card.cost > p.cost) return false;
    if (card.zone === "field" && p.field.length >= Engine.RULES.fieldSlots - p.lockedSlots) return false;
    if (card.zone === "trap" && p.trap) return false;
    if (card.zone === "disease" && o.disease.length >= Engine.RULES.diseaseSlots) return false;
    if (card.id === "SPC-004" && (p.autoclaveUsed || this.autoclaveUsed)) return false;
    if (card.target === "myUnitOnOpp") {
      var n = 0;
      for (var k = 0; k < o.disease.length; k++) {
        if (Engine.canTargetUnit(card, o.disease[k], i)) n++;
      }
      if (n === 0) return false;
    }
    if (card.target === "unitOnMe" && p.disease.length === 0) return false;
    if (card.target === "ownField" && p.field.length === 0) return false;
    return true;
  };

  /* ---------- カードを使う ---------- */
  // choice: { unitRef: ユニットオブジェクト, weather: "rain" }
  Game.prototype.play = function (i, card, choice) {
    if (!this.canPlay(i, card)) return false;
    choice = choice || {};
    var p = this.players[i], o = this.players[this.opp(i)];
    var idx = p.hand.indexOf(card);
    if (idx < 0) return false;
    p.hand.splice(idx, 1);
    p.cost -= card.cost;
    this.addLog(L("{p} → {c}", { p: p.tag, c: shortN(card.name) }));

    var isMicrobe = (card.type === "disease_agent" || card.type === "symbiont");

    // --- 抗菌作用カード（トラップ）の判定 ---
    if (isMicrobe && o.trap) {
      var trapCard = o.trap;
      if (p.resistNext) {
        p.resistNext = false;
        this.addLog(L("耐性株！ 抗菌作用では打ち消せない"));
        if (card.zone === "disease") { /* そのまま続行 */ }
      } else {
        o.trap = null;
        o.discard.push(trapCard);
        p.discard.push(card);
        this.addLog(L("抗菌作用「{n}」発動！ 打ち消した", { n: shortN(trapCard.name) }));
        this.onEffect("打ち消し");
        this.flagGimmick("トラップ");
        var tctx = { me: this.opp(i), opp: i };
        var tb = window.Effects.build(this, tctx, trapCard, "trigger");
        window.Effects.apply(this, tctx, tb.effects);
        if (tb.synergyFired) this.synergyCount++;
        this.checkWin();
        return true;
      }
    }
    if (isMicrobe && p.resistNext) p.resistNext = false;

    var ctx = { me: i, opp: this.opp(i), card: card, targetWeather: choice.weather || null,
                targetField: choice.fieldRef || null };

    // --- 置き場所の処理 ---
    if (card.zone === "disease") {
      var unit = { card: card, owner: i, bonus: 0, effector: null, etiDone: false, idle: 0, uid: ++this.uidSeq };
      if (p.resistBonus) { unit.bonus += 1; p.resistBonus = false; }
      o.disease.push(unit);
      ctx.placedUnit = unit;
      ctx.targetUnit = unit;
      var hostOK = card.unit.host.indexOf("all") >= 0 || card.unit.host.indexOf(o.plant.key) >= 0;
      if (!hostOK) {
        this.addLog(L("非宿主抵抗性！ {p}には影響が半分", { p: o.plant.name }));
        this.onEffect("非宿主抵抗性");
        this.flagGimmick("非宿主抵抗性");
      }
    } else if (card.zone === "field") {
      p.field.push({ card: card, uid: ++this.uidSeq });
    } else if (card.zone === "trap") {
      p.trap = card;
      this.addLog(L("{p} トラップを伏せた", { p: p.tag }));
    }

    if (choice.unitRef) ctx.targetUnit = choice.unitRef;

    // --- 効果の実行 ---
    var built = window.Effects.build(this, ctx, card, "play");
    if (built.synergyFired) {
      this.synergyCount++;
      this.addLog(L("相乗効果が成立！"));
      this.onEffect("相乗効果");
      this.flagGimmick("相乗効果");
    }
    window.Effects.apply(this, ctx, built.effects);

    if (card.id === "SPC-004") { p.autoclaveUsed = true; this.autoclaveUsed = true; }
    if (card.zone === "none") p.discard.push(card);

    // 受容体を置いたらETIの判定、病害要因を置かれた側もETIの判定
    this.doCheckETI(i);
    this.doCheckETI(this.opp(i));
    this.checkQS(i);
    this.cleanupUnits();   // 影響が0以下になったユニットはその場で取り除く
    this.checkWin();
    return true;
  };

  /* ---------- ETI（遺伝子対遺伝子） ---------- */
  Game.prototype.doCheckETI = function (defIdx) {
    var d = this.players[defIdx];
    var R = Engine.RULES;
    for (var i = 0; i < d.disease.length; i++) {
      var u = d.disease[i];
      if (!u.effector || u.effector.mutated || u.etiDone) continue;
      var match = false;
      for (var j = 0; j < d.field.length; j++) {
        var im = d.field[j].card.immune;
        if (im && im.rgene && (im.rgene === u.effector.id || im.rgene === "any")) { match = true; break; }
      }
      if (!match) continue;
      u.etiDone = true;
      u.bonus -= R.etiPenalty;
      this.addLog(L("ETI発動！ {e} を認識（影響 −{n}）", { e: u.effector.id, n: R.etiPenalty }));
      u.effector = null;
      d.defense = Math.min(5, d.defense + 1);
      this.onEffect("ETI");
      this.flagGimmick("ETI");
    }
  };

  /* ---------- QS発動の判定 ---------- */
  Game.prototype.checkQS = function (i) {
    var p = this.players[i];
    if (p.qs >= Engine.RULES.qsThreshold && !p.qsAnnounced) {
      p.qsAnnounced = true;
      this.addLog(L("QS発動！ {p}の微生物が一斉に活性化", { p: p.tag }));
      this.onEffect("QS発動");
      this.flagGimmick("QS");
    }
    if (p.qs < Engine.RULES.qsThreshold) p.qsAnnounced = false;
  };

  /* ---------- ユニット1体の影響（ダメージ） ---------- */
  Game.prototype.unitDamage = function (unit, defIdx) {
    var R = Engine.RULES;
    var d = this.players[defIdx];
    var cu = unit.card.unit;
    // クオラムセンシング：細菌は、送り込んだ側のQSが高いほど病原性が強まる
    // （QSは細菌が仲間の密度を感知するしくみなので、糸状菌・卵菌には乗らない）
    var qsBonus = 0;
    if (unit.card.tags.indexOf("細菌") >= 0) {
      var atk = this.players[unit.owner];
      if (atk.qs >= R.qsTier2) qsBonus = 2;
      else if (atk.qs >= R.qsTier1) qsBonus = 1;
    }
    var p = cu.power + unit.bonus + qsBonus;
    if (p <= 0) return { value: 0, pti: false, nonHost: false };

    var nonHost = !(cu.host.indexOf("all") >= 0 || cu.host.indexOf(d.plant.key) >= 0);
    if (nonHost) p *= R.nonHostFactor;

    var wm = (cu.weather && cu.weather[this.weather]) || 1;
    p *= wm;

    // PTI：対応するPRRがあり、エフェクターを持っていない場合
    var pti = false, ptiUid = null;
    if (cu.pamp && d.prrDisabled <= 0 && !unit.effector) {
      for (var j = 0; j < d.field.length; j++) {
        var im = d.field[j].card.immune;
        if (im && im.prr === cu.pamp) { pti = true; ptiUid = d.field[j].uid; break; }
      }
    }
    if (pti) p *= R.ptiFactor;

    if (d.nitrogen > 0) p += 1;
    var sterile = false;
    if (d.sterilized > 0 && cu.soilborne) { p += 1; sterile = true; }
    var trait = false, weak = false;
    if (d.plant.reduce && window.Effects.matchUnit(unit, d.plant.reduce.filter)) {
      p -= d.plant.reduce.value;
      trait = true;
    }
    // その植物がとくに弱い病害（ジャガイモの疫病・軟腐病など）
    if (d.plant.vulnerable && window.Effects.matchUnit(unit, d.plant.vulnerable.filter)) {
      p += d.plant.vulnerable.value;
      weak = true;
    }
    // 防御レベルはエンドフェーズに受ける合計から引く（unitTotal を参照）

    return { value: Math.max(0, Math.floor(p)), pti: pti, ptiUid: ptiUid, trait: trait, weak: weak, sterile: sterile,
             qsBonus: qsBonus,
             weakLabel: d.plant.vulnerable ? L(d.plant.vulnerable.label) : "",
             traitLabel: d.plant.reduce ? L(d.plant.reduce.label) : "", nonHost: nonHost, weather: wm };
  };

  /* ---------- 影響が0以下／定着できなかったユニットを取り除く ----------
   * ① 素の影響値（power＋bonus）が0以下 … 殺菌剤・ETI・SA/JAなどで菌そのものが
   *    抑え込まれた状態。「病斑が治まった」として場を離れる。
   * ② 実際のダメージが0だったエンドが idleLimit 回続いた … PTIや非宿主抵抗性、
   *    防御レベルで封じ込め続けた状態。「定着できなかった」として場を離れる。
   * どちらも病害スロットの回転をよくするためのルール。
   * ------------------------------------------------------------------ */
  Game.prototype.cleanupUnits = function () {
    var self = this, removed = [];
    this.players.forEach(function (p) {
      for (var k = p.disease.length - 1; k >= 0; k--) {
        var u = p.disease[k];
        var raw = u.card.unit.power + u.bonus;
        var idleOut = (u.idle || 0) >= Engine.RULES.idleLimit;
        if (raw > 0 && !idleOut) continue;
        p.disease.splice(k, 1);
        self.players[u.owner].discard.push(u.card);
        self.removed.push({ cardId: u.card.id, emoji: u.card.emoji, defIdx: p.index, index: k, zone: "disease" });
        removed.push(u);
        self.addLog(L(raw <= 0 ? "{n} 消滅（病斑が治まった）" : "{n} 消滅（定着できず）",
          { n: shortN(u.card.name) }));
      }
    });
    return removed;
  };

  /* ---------- エンドフェーズ ----------
   * endTurnSteps() … 1つずつ表示しながら進めるための手順の配列を返す。
   *                  画面はこれを使って「◯◯の影響！ HP −2」と出してから処理する。
   * endTurn()      … 手順をまとめて実行する（CPU同士の自動対戦や検証で使う）。
   * ------------------------------------------------------------------ */
  Game.prototype.endTurnSteps = function () {
    var self = this, steps = [];
    if (this.over) return steps;
    var i = this.active, o = this.opp(i);
    var me = this.players[i], op = this.players[o];

    // 自陣スロットの継続効果
    me.field.forEach(function (f) {
      var card = f.card;
      if (!card.everyEnd || !card.everyEnd.length) return;
      steps.push({
        kind: "field",
        text: L("{n} の継続効果", { n: shortN(card.name) }),
        run: function () {
          var ctx = { me: i, opp: o, card: card, phase: "end" };
          var b = window.Effects.build(self, ctx, card, "end");
          window.Effects.apply(self, ctx, b.effects);
        }
      });
    });

    // 相手の病害スロットにいる自分の病害要因ユニットが、1体ずつ相手のHPを下げる
    var mine = op.disease.filter(function (u) { return u.owner === i; });
    var shield = op.defense;
    mine.forEach(function (unit) {
      var r = self.unitDamage(unit, o);
      var cut = Math.min(shield, r.value);
      shield -= cut;
      var dmg = r.value - cut;
      var note = [];
      if (r.pti) note.push(L("PTIで半減"));
      if (r.nonHost) note.push(L("非宿主抵抗性で半減"));
      if (r.weather > 1) note.push(L("天候で強化"));
      if (r.weather < 1) note.push(L("天候で弱体化"));
      if (r.weak) note.push(r.weakLabel);
      if (r.sterile) note.push(L("生物的空白+1"));
      if (r.qsBonus) note.push(L("QSで+{n}", { n: r.qsBonus }));
      if (cut > 0) note.push(L("防御レベルで −{n}", { n: cut }));
      var nm = shortN(unit.card.name);
      steps.push({
        kind: dmg > 0 ? "damage" : "blocked",
        uid: unit.uid,          // 攻撃の動きをつけるユニット
        attacker: i,            // 攻めている側
        defender: o,            // 受けている側
        dmg: dmg,
        text: dmg > 0
          ? L("{n}の影響！　{p} HP −{d}", { n: nm, p: op.tag, d: dmg })
          : L("{n}の影響を抑えた", { n: nm }),
        note: note.join(L("／")),
        pti: r.pti,             // PTIで半減したか
        ptiUid: r.ptiUid,       // PTIを起こした受容体カード
        trait: r.trait,         // 植物の特性で弱まったか
        traitLabel: r.traitLabel,
        run: function () {
          if (dmg > 0) { op.hp -= dmg; unit.idle = 0; }
          else { unit.idle = (unit.idle || 0) + 1; }
          self.addLog(dmg > 0
            ? (note.length
                ? L("{n} → {p} HP −{d}（{note}）", { n: nm, p: op.tag, d: dmg, note: note.join(L("／")) })
                : L("{n} → {p} HP −{d}", { n: nm, p: op.tag, d: dmg }))
            : L("{n} の影響を抑えた（{note}）", { n: nm, note: note.join(L("／")) }));
          if (r.pti) { self.onEffect("PTI"); self.flagGimmick("PTI"); }
          self.checkWin();
        }
      });
    });

    // クオラムセンシング：相手の病害スロットにいる自分の「細菌」の数だけQSが増える
    var bact = mine.filter(function (u) { return u.card.tags.indexOf("細菌") >= 0; });
    if (bact.length > 0) {
      steps.push({
        kind: "qs",
        text: L("QS上昇！　細菌が {n}体 増えている", { n: bact.length }),
        uids: bact.map(function (u) { return u.uid; }),
        gain: bact.length,
        who: i,
        run: function () {
          var before = me.qs;
          me.qs = Math.min(Engine.RULES.qsMax, me.qs + bact.length);
          if (me.qs !== before) self.addLog(me.tag + " QS " + before + "→" + me.qs);
          self.checkQS(i);
        }
      });
    }

    // 影響が0以下／定着できなかったユニットの除去
    steps.push({
      kind: "cleanup",
      text: null,
      run: function () { self.cleanupUnits(); }
    });

    // 状態の進行・天候・手番の交代
    steps.push({
      kind: "turnend",
      text: null,
      run: function () {
        if (self.over) return;
        if (me.hormoneTurns > 0) { me.hormoneTurns--; if (me.hormoneTurns === 0) me.hormone = null; }
        if (me.nitrogen > 0) me.nitrogen--;
        if (me.sterilized > 0) me.sterilized--;
        if (me.lockTurns > 0) { me.lockTurns--; if (me.lockTurns === 0) me.lockedSlots = 0; }
        self.players.forEach(function (pl) { if (pl.prrDisabled > 0) pl.prrDisabled--; });

        self.weatherTimer--;
        if (self.weatherTimer <= 0) {
          var list = window.WEATHER_DATA;
          self.weather = list[Math.floor(self.rnd() * list.length)].key;
          self.weatherTimer = 4;
          self.addLog(L("天候 → {w}", { w: self.weatherInfo().name }));
        }

        self.active = o;
        if (self.active === self.first) {
          self.turn++;
          if (self.turn > Engine.RULES.maxTurn) { self.finishByHp(); return; }
        }
        self.beginTurn();
      }
    });

    return steps;
  };

  Game.prototype.endTurn = function () {
    var steps = this.endTurnSteps();
    for (var k = 0; k < steps.length; k++) {
      if (this.over && steps[k].kind !== "turnend") continue;
      steps[k].run();
    }
  };

  Game.prototype.doRemoveUnit = function (defIdx, unit) {
    var d = this.players[defIdx];
    var k = d.disease.indexOf(unit);
    if (k >= 0) {
      d.disease.splice(k, 1);
      this.players[unit.owner].discard.push(unit.card);
      this.removed.push({ cardId: unit.card.id, emoji: unit.card.emoji, defIdx: defIdx, index: k, zone: "disease" });
    }
  };

  Game.prototype.doAutoclave = function () {
    var self = this;
    this.players.forEach(function (p) {
      p.field.forEach(function (f) { p.discard.push(f.card); });
      p.field = [];
      p.disease.forEach(function (u) { self.players[u.owner].discard.push(u.card); });
      p.disease = [];
      if (p.trap) { p.discard.push(p.trap); p.trap = null; }
      p.qs = 0; p.hormone = null; p.hormoneTurns = 0; p.nitrogen = 0; p.sterilized = 0;
      p.prrDisabled = 0; p.lockedSlots = 0; p.lockTurns = 0;
      p.gm = false; p.gmCostPenalty = 0; p.qsAnnounced = false;
    });
    var list = window.WEATHER_DATA;
    this.weather = list[Math.floor(this.rnd() * list.length)].key;
    this.weatherTimer = 4;
    this.addLog(L("オートクレーブ！ 場をすべてリセット"));
    this.onEffect("オートクレーブ");
    this.flagGimmick("オートクレーブ");
  };

  Game.prototype.checkWin = function () {
    if (this.over) return;
    var a = this.players[0].hp, b = this.players[1].hp;
    if (a <= 0 && b <= 0) { this.finish("draw"); }
    else if (a <= 0) { this.finish(1); }
    else if (b <= 0) { this.finish(0); }
  };

  Game.prototype.finishByHp = function () {
    var a = this.players[0].hp, b = this.players[1].hp;
    this.addLog(L("6ターン目（結実）終了　HP {a} 対 {b}", { a: a, b: b }));
    if (a > b) this.finish(0); else if (b > a) this.finish(1); else this.finish("draw");
  };

  Game.prototype.finish = function (w) {
    this.over = true;
    this.winner = w;
    if (w === "draw") this.addLog(L("引き分け"));
    else this.addLog(L("{p}の勝ち", { p: this.players[w].tag }));
  };

  Engine.Game = Game;
  window.Engine = Engine;
})();
