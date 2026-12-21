/* =====================================================================
 * js/effects.js  効果パーツと相乗条件パーツの処理
 * ---------------------------------------------------------------------
 * Effects.check(game, ctx, conds)  … 相乗条件パーツがすべて成立するか
 * Effects.resolve(game, ctx, card, phase) … 基本効果＋相乗効果を組み立てて実行
 * ===================================================================== */
(function () {
  "use strict";

  /* ログ文は、英語に切り替えられるように形を辞書のキーにして差し込む */
  function L(s, v) {
    if (typeof window !== "undefined" && window.TF) return window.TF(s, v || {});
    var out = s;
    for (var k in (v || {})) out = out.split("{" + k + "}").join(v[k]);
    return out;
  }
  function shortN(n) { return String(n).split("（")[0].split(" (")[0].trim(); }

  var Effects = {};

  /* ---------- 小さな道具 ---------- */
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function P(game, i) { return game.players[i]; }
  function other(i) { return i === 0 ? 1 : 0; }

  function hasFieldCard(pl, id) {
    for (var i = 0; i < pl.field.length; i++) if (pl.field[i].card.id === id) return true;
    return false;
  }
  function hasDiscardCard(pl, id) {
    for (var i = 0; i < pl.discard.length; i++) if (pl.discard[i].id === id) return true;
    return false;
  }
  // 自分の病害スロットのユニットが条件に合うか
  function matchUnit(unit, filter) {
    if (!filter) return true;
    var c = unit.card;
    if (filter.ids && filter.ids.indexOf(c.id) < 0) return false;
    if (filter.tags) {
      for (var i = 0; i < filter.tags.length; i++) {
        if (c.tags.indexOf(filter.tags[i]) < 0) return false;
      }
    }
    if (filter.lifestyle && filter.lifestyle.indexOf(c.unit.lifestyle) < 0) return false;
    if (filter.soilborne && !c.unit.soilborne) return false;
    return true;
  }
  Effects.matchUnit = matchUnit;

  /* ---------- 相乗条件パーツの判定 ---------- */
  function checkOne(game, ctx, cond) {
    var me = P(game, ctx.me), op = P(game, ctx.opp);
    switch (cond.if) {
      case "ownField":  return hasFieldCard(me, cond.id);
      case "oppField":  return hasFieldCard(op, cond.id);
      case "anyField":  return hasFieldCard(me, cond.id) || hasFieldCard(op, cond.id);
      case "ownDiscard": return hasDiscardCard(me, cond.id);
      case "oppDiscard": return hasDiscardCard(op, cond.id);
      case "ownPlant":  return me.plant.key === cond.value;
      case "oppPlant":  return op.plant.key === cond.value;
      case "weather":   return cond.values.indexOf(game.weather) >= 0;
      case "qs":        return (cond.who === "opp" ? op.qs : me.qs) >= cond.min;
      case "selfDiseaseHas":
        for (var i = 0; i < me.disease.length; i++) {
          var u = me.disease[i];
          if (cond.ids && cond.ids.indexOf(u.card.id) >= 0) return true;
          if (cond.tags && matchUnit(u, { tags: cond.tags })) return true;
          if (cond.lifestyle && cond.lifestyle.indexOf(u.card.unit.lifestyle) >= 0) return true;
        }
        return false;
      case "targetIs":  return !!ctx.targetUnit && ctx.targetUnit.card.id === cond.id;
      case "ownHormone": return me.hormone === cond.value;
      case "oppHormone": return op.hormone === cond.value;
      case "oppStatus":  return cond.key === "nitrogen" ? op.nitrogen > 0 : false;
      case "oppTrapSet": return !!op.trap;
      case "oppHasRgene":
        for (var j = 0; j < op.field.length; j++) {
          var im = op.field[j].card.immune;
          if (im && im.rgene) return true;
        }
        return false;
      default: return false;
    }
  }

  Effects.check = function (game, ctx, conds) {
    if (!conds || !conds.length) return true;
    for (var i = 0; i < conds.length; i++) {
      if (!checkOne(game, ctx, conds[i])) return false;
    }
    return true;
  };

  /* ---------- 数値の倍率をかける ---------- */
  var SCALABLE = ["heal", "hpDown", "defense", "qs", "cost", "draw", "weakenUnits", "unitPower"];
  function scale(effects, factor) {
    if (factor === 1) return effects;
    for (var i = 0; i < effects.length; i++) {
      var e = effects[i];
      if (SCALABLE.indexOf(e.op) >= 0 && typeof e.value === "number") {
        if (factor === 0) { e.value = 0; continue; }
        var v = e.value * factor;
        var sign = v < 0 ? -1 : 1;
        var abs = Math.abs(v);
        e.value = sign * Math.max(1, Math.round(abs));
      }
    }
    return effects;
  }

  /* ---------- 効果の組み立て（相乗効果の適用） ---------- */
  // phase: "play"（使ったとき） / "end"（毎エンド） / "trigger"（トラップ発動時）
  Effects.build = function (game, ctx, card, phase) {
    var baseList = phase === "end" ? (card.everyEnd || []) : (card.basic || []);
    var effects = clone(baseList);
    var factor = 1;
    var added = [];
    var fired = [];
    (card.synergy || []).forEach(function (s) {
      var applies = s.appliesTo || ["play"];
      if (applies.indexOf(phase) < 0) return;
      if (!Effects.check(game, ctx, s.when)) return;
      fired.push(s);
      if (s.mode === "multiply") factor *= s.factor;
      else if (s.mode === "add") added = added.concat(clone(s.effects || []));
    });
    effects = scale(effects, factor);
    return { effects: effects.concat(added), synergyFired: fired.length > 0, factor: factor };
  };

  /* ---------- 効果パーツの実行 ---------- */
  Effects.apply = function (game, ctx, effects) {
    for (var i = 0; i < effects.length; i++) runOne(game, ctx, effects[i]);
  };

  function runOne(game, ctx, e) {
    var G = game, me = P(G, ctx.me), op = P(G, ctx.opp);
    var log = G.pushLog;
    switch (e.op) {

      case "heal": {
        var t = e.to === "opp" ? op : me;
        var before = t.hp;
        // 植物の特性による上乗せ（ジャガイモの塊茎など）
        // 塊茎などの上乗せは「カードを使ったときの回復」にだけ乗る
        var bonus = (e.value > 0 && t.plant.healBonus && ctx.phase !== "end") ? t.plant.healBonus : 0;
        t.hp = Math.min(t.maxHp, t.hp + e.value + bonus);
        if (t.hp !== before) log(t.tag + " HP +" + (t.hp - before));
        break;
      }

      case "hpDown": {
        if (e.to === "grapeOwners") {
          G.players.forEach(function (pl) {
            if (pl.plant.key === "grape") {
              pl.hp -= e.value;
              log(L("{p} ブドウに根頭がんしゅ病　HP −{n}", { p: pl.tag, n: e.value }));
            }
          });
        } else {
          var t2 = e.to === "self" ? me : op;
          t2.hp -= e.value;
          log(t2.tag + " HP −" + e.value);
        }
        break;
      }

      case "defense": {
        var t3 = e.to === "opp" ? op : me;
        var b3 = t3.defense;
        t3.defense = Math.max(0, Math.min(5, t3.defense + e.value));
        if (t3.defense !== b3) log(L("{p} 防御 {a}→{b}", { p: t3.tag, a: b3, b: t3.defense }));
        break;
      }

      case "qs": {
        var t4 = e.to === "opp" ? op : me;
        var b4 = t4.qs;
        t4.qs = Math.max(0, Math.min(10, t4.qs + e.value));
        if (t4.qs !== b4) log(t4.tag + " QS " + b4 + "→" + t4.qs);
        break;
      }

      case "cost":
        me.cost = Math.max(0, me.cost + e.value);
        log(L("コスト {n}", { n: (e.value > 0 ? "+" : "") + e.value }));
        break;

      case "draw":
        for (var d = 0; d < e.value; d++) G.draw(ctx.me);
        break;

      case "weakenUnits": {
        var n = 0;
        me.disease.forEach(function (u) {
          if (matchUnit(u, e.filter)) { u.bonus -= e.value; n++; }
        });
        if (n > 0) log(L("病害 {n}体の影響 −{v}", { n: n, v: e.value }));
        break;
      }

      case "unitPower": {
        var u2 = e.unit === "placed" ? ctx.placedUnit : ctx.targetUnit;
        if (u2) {
          u2.bonus += e.value;
          log(L("{c} 影響 {v}", { c: shortN(u2.card.name), v: (e.value > 0 ? "+" : "") + e.value }));
        }
        break;
      }

      case "removeOwnField": {
        for (var k = me.field.length - 1; k >= 0; k--) {
          if (e.ids.indexOf(me.field[k].card.id) >= 0) {
            log(L("{c} は捕食された", { c: shortN(me.field[k].card.name) }));
            me.discard.push(me.field[k].card);
            G.removed.push({ cardId: me.field[k].card.id, emoji: me.field[k].card.emoji,
                             defIdx: ctx.me, index: k, zone: "field" });
            me.field.splice(k, 1);
          }
        }
        break;
      }

      case "attachEffector": {
        var u3 = ctx.targetUnit;
        if (u3) {
          u3.effector = { id: e.id, mutated: false };
          log(L("エフェクター {e} を注入", { e: e.id }));
          G.checkETI(ctx.opp);
        }
        break;
      }

      case "mutateEffector": {
        var u4 = ctx.targetUnit;
        if (u4) {
          if (!u4.effector) u4.effector = { id: "variant", mutated: true };
          else u4.effector.mutated = true;
          u4.etiDone = true;
          log(L("エフェクターが変異（R遺伝子に認識されない）"));
        }
        break;
      }

      case "disablePRR": {
        var t5 = e.to === "opp" ? op : me;
        t5.prrDisabled = Math.max(t5.prrDisabled, e.turns);
        log(L("{p} PRR停止（{n}手番）", { p: t5.tag, n: e.turns }));
        break;
      }

      case "hormone":
        me.hormone = e.value;
        me.hormoneTurns = 2;
        log(L("{p} {v} が優勢", { p: me.tag, v: e.value }));
        break;

      case "status":
        if (e.key === "nitrogen") { me.nitrogen = 2; log(L("{p} 窒素過多", { p: me.tag })); }
        if (e.key === "sterilized") { me.sterilized = 2; log(L("{p} 土が生物的空白になった", { p: me.tag })); }
        break;

      case "hr": {
        var tu = ctx.targetUnit;
        if (!tu) break;
        if (tu.card.unit.lifestyle === "necrotroph") {
          tu.bonus += 1;
          log(L("逆効果！ 殺生性には通じない（影響 +1）"));
          G.effect("HR 逆効果");
        } else {
          log(L("過敏感反応！ {c} を封じ込めた", { c: shortN(tu.card.name) }));
          G.removeUnit(ctx.me, tu);
          G.effect("過敏感反応（HR）");
          G.flagGimmick("HR");
        }
        me.hp -= e.selfDamage;
        me.lockedSlots = Math.min(2, me.lockedSlots + 1);
        me.lockTurns = e.lockTurns * 2;
        log(L("{p} HP −{n}、自陣1枠が使用不可", { p: me.tag, n: e.selfDamage }));
        break;
      }

      case "removeSoilborne": {
        // 土壌消毒：自分の病害スロットの土壌伝染性ユニットをすべて取り除く
        var n2 = 0;
        for (var si = me.disease.length - 1; si >= 0; si--) {
          if (!me.disease[si].card.unit.soilborne) continue;
          G.removeUnit(ctx.me, me.disease[si]);
          n2++;
        }
        log(n2 > 0 ? L("土壌消毒：土壌伝染性のユニット {n}体を取り除いた", { n: n2 }) : L("土壌伝染性のユニットはいなかった"));
        break;
      }

      case "removeFieldFirst": {
        // 消毒には選択性がないので、自陣の左端のカードが失われる
        if (me.field.length) {
          var lost = me.field[0].card;
          G.removed.push({ cardId: lost.id, emoji: lost.emoji, defIdx: ctx.me, index: 0, zone: "field" });
          me.discard.push(lost);
          me.field.splice(0, 1);
          log(L("有用微生物も巻き添えに：{c} を失った", { c: shortN(lost.name) }));
        }
        break;
      }

      case "removeTargetField": {
        // 改植：選んだ自陣カードを取り除く
        var tf = ctx.targetField;
        if (tf) {
          var k2 = me.field.indexOf(tf);
          if (k2 >= 0) {
            G.removed.push({ cardId: tf.card.id, emoji: tf.card.emoji, defIdx: ctx.me, index: k2, zone: "field" });
            me.discard.push(tf.card);
            me.field.splice(k2, 1);
            log(L("{c} を植え替えで取り除いた", { c: shortN(tf.card.name) }));
          }
        }
        break;
      }

      case "removeUnit": {
        // 自分の病害スロットのユニット1体を取り除く（代償なし。作成カード用）
        var ru = ctx.targetUnit;
        if (ru) {
          log(L("{c} を取り除いた", { c: shortN(ru.card.name) }));
          G.removeUnit(ctx.me, ru);
        }
        break;
      }

      case "setWeather":
        if (ctx.targetWeather) {
          G.weather = ctx.targetWeather;
          G.weatherTimer = 4;
          log(L("天候 → {w}", { w: G.weatherName() }));
        }
        break;

      case "resistNext":
        me.resistNext = true;
        log(L("耐性株：次の微生物は打ち消されない"));
        break;

      case "gm":
        me.gm = true;
        me.gmCostPenalty = 1;
        log(L("{p} 抵抗性遺伝子を導入（コスト回復 −1）", { p: me.tag }));
        G.checkETI(ctx.me);
        break;

      case "autoclave":
        G.autoclave();
        break;
    }
  }

  window.Effects = Effects;
})();
