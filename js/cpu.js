/* =====================================================================
 * js/cpu.js  NPCの思考（ルールベース）と自動対戦の検証関数
 * ---------------------------------------------------------------------
 * CPU.chooseMove(game, i)  … 次に使う1枚と対象を返す（なければ null）
 * CPU.simulate(n, opts)    … CPU同士でn試合行い、勝率と平均ターン数を返す
 * ===================================================================== */
(function () {
  "use strict";

  var CPU = {};

  var STYLE_WEIGHT = {
    aggressive: { attack: 1.4, defend: 0.8, heal: 0.8, symbiont: 0.8 },
    symbiotic:  { attack: 0.9, defend: 1.1, heal: 1.4, symbiont: 1.5 },
    counter:    { attack: 0.9, defend: 1.5, heal: 1.0, symbiont: 1.0 },
    balanced:   { attack: 1.0, defend: 1.0, heal: 1.0, symbiont: 1.0 }
  };

  // 自分が相手に送り込んだユニットの一覧
  function myUnitsOnOpp(game, i) {
    var o = game.players[game.opp(i)];
    return o.disease.filter(function (u) { return u.owner === i; });
  }

  function oppHasPRRfor(game, i, pamp) {
    var o = game.players[game.opp(i)];
    if (!pamp || o.prrDisabled > 0) return false;
    return o.field.some(function (f) {
      return f.card.immune && f.card.immune.prr === pamp;
    });
  }

  function oppHasRgene(game, i) {
    var o = game.players[game.opp(i)];
    return o.field.some(function (f) { return f.card.immune && f.card.immune.rgene; });
  }

  /* ---------- 1枚の点数づけ ---------- */
  function scoreCard(game, i, card, style) {
    var w = STYLE_WEIGHT[style] || STYLE_WEIGHT.balanced;
    var me = game.players[i], op = game.players[game.opp(i)];
    var s = 1;
    var hpRate = me.hp / me.maxHp;
    var choice = {};

    if (card.zone === "disease") {
      var cu = card.unit;
      var hostOK = cu.host.indexOf("all") >= 0 || cu.host.indexOf(op.plant.key) >= 0;
      var wm = (cu.weather && cu.weather[game.weather]) || 1;
      var est = cu.power * (hostOK ? 1 : 0.5) * wm - op.defense;
      s = (6 + est * 2.2) * w.attack;
      // 相手に認識されるPAMPを持つなら少し下げる
      if (oppHasPRRfor(game, i, cu.pamp)) s -= 3;

    } else if (card.type === "metabolite") {
      var units = myUnitsOnOpp(game, i);
      if (!units.length) return null;
      // エフェクター：相手にPRRがあるときに価値が高い
      var isEffector = card.tags.indexOf("エフェクター") >= 0;
      var best = units[0], bestScore = -99;
      units.forEach(function (u) {
        var sc = u.card.unit.power + u.bonus;
        if (isEffector && oppHasPRRfor(game, i, u.card.unit.pamp)) sc += 5;
        if (card.id === "MET-002" && u.card.id === "DIS-001") sc += 3;
        if (card.id === "MET-003" && u.card.id === "DIS-005") sc += 3;
        if (card.id === "MET-004" && !u.effector) sc -= 5;
        if (sc > bestScore) { bestScore = sc; best = u; }
      });
      choice.unitRef = best;
      s = (7 + bestScore) * w.attack;
      if (isEffector && oppHasRgene(game, i) && card.id !== "MET-004") s -= 6;
      if (card.id === "MET-004" && oppHasRgene(game, i)) s += 8;

    } else if (card.type === "defense") {
      if (card.immune && card.immune.prr) {
        // 対応するPAMPを持つユニットが自分に入っているほど価値が高い
        var n = me.disease.filter(function (u) {
          return u.card.unit.pamp === card.immune.prr && !u.effector;
        }).length;
        s = (4 + n * 7) * w.defend;
      } else if (card.immune && card.immune.rgene) {
        var m = me.disease.filter(function (u) {
          return u.effector && !u.effector.mutated && u.effector.id === card.immune.rgene;
        }).length;
        s = (3 + m * 14) * w.defend;
      } else if (card.id === "DEF-007") {
        // 過敏感反応：活物寄生性の強いユニットがいるときだけ
        var target = null, tv = 0;
        me.disease.forEach(function (u) {
          if (u.card.unit.lifestyle === "necrotroph") return;
          var v = game.unitDamage(u, i).value;
          if (v > tv) { tv = v; target = u; }
        });
        if (!target || tv < 3 || me.hp <= 4) return null;
        choice.unitRef = target;
        s = (6 + tv * 3) * w.defend;
      } else {
        // SA / JA シグナル：効く相手がいるかを見る
        var gain = 0;
        me.disease.forEach(function (u) {
          var ls = u.card.unit.lifestyle;
          if (card.id === "DEF-005" && (ls === "biotroph" || ls === "hemibiotroph")) gain += 2;
          if (card.id === "DEF-006" && ls === "necrotroph") gain += 2;
        });
        s = (3 + gain * 3) * w.defend;
        if (card.id === "DEF-005" && me.hormone === "JA") s *= 0.5;
        if (card.id === "DEF-006" && me.hormone === "SA") s *= 0.5;
      }

    } else if (card.type === "symbiont") {
      s = 6 * w.symbiont;
      if (card.id === "SYM-001" && me.plant.key === "cabbage") return null;
      if (card.id === "SYM-001" && me.field.some(function (f) { return f.card.id === "SYM-002"; })) s += 6;
      if (card.id === "SYM-002" && me.field.some(function (f) { return f.card.id === "SYM-001"; })) s += 5;
      if (card.id === "SYM-003" && me.plant.key === "grape") s -= 10;
      if (card.id === "SYM-003" && op.plant.key === "grape") s += 8;
      if (card.id === "SYM-005") {
        var gneg = me.disease.filter(function (u) { return u.card.tags.indexOf("グラム陰性") >= 0; }).length;
        s = (2 + gneg * 7) * w.defend;
        if (me.field.some(function (f) { return f.card.id === "SYM-004"; })) s -= 5;
      }
      if (card.id === "SYM-006") s = (3 + (op.qs >= 5 ? 9 : 0)) * w.defend;
      s += (1 - me.hp / me.maxHp) * 4 * w.heal;

    } else if (card.type === "fertilizer") {
      s = (3 + (1 - hpRate) * 16) * w.heal;
      if (card.id === "FER-001" && me.disease.length >= 2) s -= 6;
      if (card.id === "FER-002") {
        var soil = me.disease.filter(function (u) { return u.card.unit.soilborne; }).length;
        s = (2 + soil * 7) * w.defend;
      }
      if (card.id === "FER-003" && me.field.some(function (f) { return f.card.id === "SYM-003"; })) s += 6;

    } else if (card.id === "FRM-003") {
      // 土壌消毒：土壌伝染性のユニットが多いときだけ。自陣の微生物を失う覚悟で。
      var soilN = me.disease.filter(function (u) { return u.card.unit.soilborne; }).length;
      if (soilN === 0) return null;
      s = (soilN * 11) * w.defend - (me.field.length ? 6 : 0);

    } else if (card.id === "FRM-004") {
      // 改植：自陣が埋まっていて、置きたいカードがあるときに使う
      if (!me.field.length) return null;
      if (me.field.length < window.Engine.RULES.fieldSlots - me.lockedSlots) return null;
      choice.fieldRef = me.field[0];
      s = 4 + (1 - me.hp / me.maxHp) * 8;

    } else if (card.type === "farmer") {
      var dmg = 0;
      me.disease.forEach(function (u) { dmg += game.unitDamage(u, i).value; });
      if (card.id === "FRM-001") {
        var soil2 = me.disease.filter(function (u) { return u.card.unit.soilborne; }).length;
        s = (2 + soil2 * 8) * w.defend;
      } else {
        s = (1 + dmg * 2.5) * w.defend;
        if (game.weather === "rain") s *= 0.5;
      }

    } else if (card.type === "pest") {
      s = 7 * w.attack + (op.plant.key === "rice" ? 8 : 0);

    } else if (card.type === "environment") {
      // 自分のユニットが有利になる天候を選ぶ
      var units2 = myUnitsOnOpp(game, i);
      var bestW = null, bestV = -99;
      window.WEATHER_DATA.forEach(function (wd) {
        var v = 0;
        units2.forEach(function (u) {
          var m = (u.card.unit.weather && u.card.unit.weather[wd.key]) || 1;
          v += (u.card.unit.power + u.bonus) * (m - 1);
        });
        me.disease.forEach(function (u) {
          var m2 = (u.card.unit.weather && u.card.unit.weather[wd.key]) || 1;
          v -= (u.card.unit.power + u.bonus) * (m2 - 1);
        });
        if (v > bestV) { bestV = v; bestW = wd.key; }
      });
      if (bestV <= 0 || bestW === game.weather) return null;
      choice.weather = bestW;
      s = 3 + bestV * 2;

    } else if (card.zone === "trap") {
      s = 5 * w.defend;

    } else if (card.id === "SPC-002") {
      s = op.trap ? 9 : 2;

    } else if (card.id === "SPC-003") {
      s = 12 * w.defend;

    } else if (card.id === "SPC-004") {
      // 不利なときだけ使う
      var myDmg = 0, opDmg = 0;
      me.disease.forEach(function (u) { myDmg += game.unitDamage(u, i).value; });
      op.disease.forEach(function (u) { opDmg += game.unitDamage(u, game.opp(i)).value; });
      if (myDmg - opDmg < 3) return null;
      s = 10 + (myDmg - opDmg) * 2;
    }

    // 相乗効果が成立するなら加点
    var ctx = { me: i, opp: game.opp(i), card: card, targetUnit: choice.unitRef, targetWeather: choice.weather };
    var built = window.Effects.build(game, ctx, card, "play");
    if (built.synergyFired && built.factor >= 1) s += 4;
    if (built.factor < 1) s -= 4;

    // とどめを刺せるなら最優先
    if (card.zone === "disease") {
      var est2 = card.unit.power - op.defense;
      if (op.hp <= est2 + 1) s += 30;
    }

    s -= card.cost * 0.6;
    return { card: card, choice: choice, score: s };
  }

  CPU.chooseMove = function (game, i, style) {
    var me = game.players[i];
    var cands = [];
    for (var k = 0; k < me.hand.length; k++) {
      var card = me.hand[k];
      if (!game.canPlay(i, card)) continue;
      var r = scoreCard(game, i, card, style || "balanced");
      if (r && r.score > 0) cands.push(r);
    }
    if (!cands.length) return null;
    cands.sort(function (a, b) { return b.score - a.score; });
    return cands[0];
  };

  /* ---------- 1試合を自動で進める ---------- */
  CPU.autoPlay = function (game, styles) {
    var guard = 0;
    while (!game.over && guard++ < 400) {
      var i = game.active;
      var mv = CPU.chooseMove(game, i, styles[i]);
      if (mv) game.play(i, mv.card, mv.choice);
      else game.endTurn();
    }
    return game;
  };

  /* ---------- 検証：CPU同士でn試合 ---------- */
  CPU.simulate = function (n, opts) {
    opts = opts || {};
    n = n || 100;
    var decks = opts.decks || [window.STARTER_DECKS.balanced, window.STARTER_DECKS.balanced];
    var styles = opts.styles || ["balanced", "balanced"];
    var res = { n: n, firstWin: 0, secondWin: 0, draw: 0, turns: 0, hp: [0, 0], gimmicks: {}, plantWin: {}, plantPlay: {} };
    for (var t = 0; t < n; t++) {
      var first = t % 2;
      var g = new window.Engine.Game({
        decks: [decks[0].slice(), decks[1].slice()],
        first: first,
        silent: true,
        names: ["P1", "P2"]
      });
      CPU.autoPlay(g, styles);
      res.turns += Math.min(g.turn, window.Engine.RULES.maxTurn);
      g.players.forEach(function (p) {
        res.plantPlay[p.plant.name] = (res.plantPlay[p.plant.name] || 0) + 1;
      });
      if (g.winner === "draw") res.draw++;
      else if (g.winner === first) res.firstWin++;
      else res.secondWin++;
      if (g.winner !== "draw" && g.winner !== null) {
        var pn = g.players[g.winner].plant.name;
        res.plantWin[pn] = (res.plantWin[pn] || 0) + 1;
      }
      res.hp[0] += g.players[0].hp;
      res.hp[1] += g.players[1].hp;
      for (var key in g.gimmicks) res.gimmicks[key] = (res.gimmicks[key] || 0) + g.gimmicks[key];
    }
    res.turns = +(res.turns / n).toFixed(2);
    res.firstWinRate = +(res.firstWin / n * 100).toFixed(1);
    res.secondWinRate = +(res.secondWin / n * 100).toFixed(1);
    res.drawRate = +(res.draw / n * 100).toFixed(1);
    return res;
  };

  window.CPU = CPU;
})();
