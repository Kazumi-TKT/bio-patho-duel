/* =====================================================================
 * js/online.js  友達とのオンライン対戦（通信部分）
 * ---------------------------------------------------------------------
 * 仕組み
 *   ・両方の端末が「同じ乱数の種」から同じ盤面を作ります。
 *   ・やり取りするのは「どのカードを使ったか」という行動だけです。
 *     盤面そのものは送らないので、通信量はとても小さくて済みます。
 *   ・相手の行動は、Netlify上の中継役（netlify/functions/room.js）を
 *     1〜2秒ごとに見に行って受け取ります。
 *
 * この機能はNetlifyに公開したサイトでのみ動きます
 * （index.html をパソコンで直接開いたときは使えません）。
 * ===================================================================== */
(function () {
  "use strict";

  var API = "/api/room";

  var Online = {
    on: false,          // オンライン対戦中か
    code: null,         // 部屋の4桁番号
    token: null,
    role: null,         // "h"=部屋を作った人 / "g"=入った人
    seed: 0,
    first: 0,
    oppName: "",
    myActions: [],      // 自分が行った行動（毎回まとめて送る）
    appliedOpp: 0,      // 相手の行動をいくつ処理したか
    timer: null,
    lastError: null
  };

  function api(op, data) {
    var body = Object.assign({ op: op }, data || {});
    return fetch(API, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body)
    }).then(function (r) {
      return r.text().then(function (text) {
        var j = null;
        try { j = JSON.parse(text); } catch (e2) { j = null; }
        if (!j) {
          // JSONが返ってこない＝中継役が動いていない（静的なだけの公開など）
          throw new Error(window.T ? window.T("中継役が見つかりません。オンライン対戦は、GitHub連携でNetlifyに公開したサイトでのみ使えます。") : "中継役が見つかりません。");
        }
        if (!r.ok) throw new Error(j.error || (window.TF ? window.TF("通信に失敗しました（{n}）", { n: r.status }) : "通信に失敗しました（" + r.status + "）"));
        return j;
      });
    }).catch(function (e) {
      if (e instanceof TypeError) {
        throw new Error(window.T ? window.T("中継役につながりません。オンライン対戦は、GitHub連携でNetlifyに公開したサイトでのみ使えます。") : "中継役につながりません。");
      }
      throw e;
    });
  }
  Online.api = api;

  Online.reset = function () {
    Online.stopPolling();
    Online.on = false;
    Online.code = null;
    Online.token = null;
    Online.role = null;
    Online.myActions = [];
    Online.appliedOpp = 0;
    Online.lastError = null;
  };

  /* ---------- 部屋を作る ---------- */
  Online.create = function (deck, name) {
    return api("create", { deck: deck, name: name }).then(function (j) {
      Online.on = true;
      Online.code = j.code;
      Online.token = j.token;
      Online.role = "h";
      Online.seed = j.seed;
      Online.first = j.first;
      Online.myActions = [];
      Online.appliedOpp = 0;
      return j;
    });
  };

  /* ---------- 部屋に入る ---------- */
  Online.join = function (code, deck, name) {
    return api("join", { code: code, deck: deck, name: name }).then(function (j) {
      Online.on = true;
      Online.code = j.code;
      Online.token = j.token;
      Online.role = "g";
      Online.seed = j.seed;
      Online.first = j.first;
      Online.oppName = j.hostName;
      Online.myActions = [];
      Online.appliedOpp = 0;
      return j;
    });
  };

  /* ---------- 自分の行動を記録して送る ---------- */
  Online.push = function (action) {
    if (!Online.on) return Promise.resolve();
    Online.myActions.push(action);
    return Online.flush();
  };

  Online.flush = function () {
    if (!Online.on) return Promise.resolve();
    return api("post", {
      code: Online.code, token: Online.token, role: Online.role, items: Online.myActions
    }).catch(function (e) { Online.lastError = e.message; });
  };

  /* ---------- 相手の行動を受け取る ---------- */
  Online.poll = function () {
    if (!Online.on) return Promise.resolve(null);
    Online.lastPollAt = Date.now();
    return api("poll", {
      code: Online.code, token: Online.token, role: Online.role, since: Online.appliedOpp
    });
  };

  // interval ミリ秒ごとに相手の様子を見に行く
  Online.startPolling = function (ms, onResult, onError, shouldPoll) {
    Online.stopPolling();
    var busy = false;
    Online.timer = setInterval(function () {
      if (busy || !Online.on) return;
      if (shouldPoll && !shouldPoll()) return;
      busy = true;
      Online.poll().then(function (j) {
        busy = false;
        if (j) onResult(j);
      }).catch(function (e) {
        busy = false;
        Online.lastError = e.message;
        if (onError) onError(e);
      });
    }, ms);
  };

  Online.stopPolling = function () {
    if (Online.timer) { clearInterval(Online.timer); Online.timer = null; }
  };

  Online.leave = function () {
    if (!Online.on) return Promise.resolve();
    var p = api("leave", { code: Online.code, token: Online.token, role: Online.role })
      .catch(function () {});
    Online.reset();
    return p;
  };

  window.Online = Online;
})();
