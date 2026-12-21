/* =====================================================================
 * fx.js ― 特別なカードを出したときの「見せ場」の演出
 *
 * 【このファイルの役割】
 *   ごく一部のカードだけ、使った瞬間に3秒ほどの専用モーションを流します。
 *   演出のついでに、実際の学術的な条件（滅菌なら121℃・20分など）も
 *   画面に出して、遊びながら覚えられるようにしています。
 *
 * 【演出を追加したいとき】
 *   下の SPECIALS に「カードID: { ms: 長さ, html: 中身を作る関数 }」を
 *   1つ足すだけです。CSS のクラス名は css/style.css の
 *   「特別演出」の節にまとめてあります。
 *
 * 【共通のきまり】
 *   ・画面のどこかをタップすると途中で終わります（何度も見ると長いので）
 *   ・設定の「演出」をオフにしているときは、まったく流れません
 *   ・設定の速度（ゆっくり／ふつう／速い）に連動して伸び縮みします
 * ===================================================================== */
(function () {
  "use strict";
  var CardFX = {};
  // テロップは el() を通らないので、ここで訳す（辞書に無ければ日本語のまま）
  function T(s) { return window.Lang ? window.Lang.t(s) : s; }



  /* ---------- 1. オートクレーブ（スーパーレア） ----------
   * 高圧蒸気滅菌。マークが現れ、121℃・20分の表示とともに回転し、
   * 止まったところで蒸気が噴き出して盤面が白く飛ぶ。
   */
  function autoclave() {
    return '' +
      '<div class="fxcap fxcap-top">121&#8451; &nbsp;/&nbsp; 20 min</div>' +
      '<div class="fxstage fx-ac">' +
      '  <div class="fx-ac-spin">' +
      '    <svg viewBox="0 0 120 120" aria-hidden="true">' +
      '      <circle cx="60" cy="60" r="52" fill="none" stroke="#9fe0c6" stroke-width="5"' +
      '        stroke-dasharray="15 9" stroke-linecap="round" opacity=".9"/>' +
      '      <circle cx="60" cy="60" r="39" fill="rgba(159,224,198,.10)" stroke="#6fc3a3" stroke-width="3.5"/>' +
      '      <path d="M45 74 C38 63 52 58 45 46 M60 77 C53 64 67 59 60 44 M75 74 C68 63 82 58 75 46"' +
      '        fill="none" stroke="#eaf6ee" stroke-width="4.5" stroke-linecap="round"/>' +
      '    </svg>' +
      '  </div>' +
      '  <div class="fx-steam">' +
      '    <span style="--x:-46px;--d:0s"></span><span style="--x:-22px;--d:.09s"></span>' +
      '    <span style="--x:0px;--d:.04s"></span><span style="--x:24px;--d:.14s"></span>' +
      '    <span style="--x:48px;--d:.02s"></span><span style="--x:-8px;--d:.2s"></span>' +
      '  </div>' +
      '  <div class="fxflash"></div>' +
      '</div>' +
      '<div class="fxcap fxcap-bottom">' + T("高圧蒸気滅菌 ― 完了") + '</div>';
  }

  /* ---------- 2. 遺伝子組換え（スーパーレア） ----------
   * 二重らせんが回り、外から抵抗性遺伝子の断片が差し込まれて光る。
   */
  function gmo() {
    // 2本の鎖を、位相を half ずらした波として描く。
    // 交差する点では横棒を細く、ふくらむ点では太くすると、らせんらしく見える。
    var top = 10, bot = 110, mid = 60, amp = 27;
    var a = "M60 " + top + " C87 " + (top + 15) + " 87 " + (mid - 15) + " 60 " + mid +
            " C33 " + (mid + 15) + " 33 " + (bot - 15) + " 60 " + bot;
    var b = "M60 " + top + " C33 " + (top + 15) + " 33 " + (mid - 15) + " 60 " + mid +
            " C87 " + (mid + 15) + " 87 " + (bot - 15) + " 60 " + bot;
    var rungs = "", n = 13;
    for (var i = 1; i < n; i++) {
      var y = top + (bot - top) * i / n;
      var t = (y < mid) ? (y - top) / (mid - top) : (y - mid) / (bot - mid);
      var w = amp * Math.sin(Math.PI * t);
      if (w < 2) continue;
      rungs += '<line class="fx-rung" style="--d:' + (i * 0.035).toFixed(3) + 's" x1="' +
        (60 - w).toFixed(1) + '" y1="' + y.toFixed(1) + '" x2="' + (60 + w).toFixed(1) +
        '" y2="' + y.toFixed(1) + '" stroke="#8fd3b4" stroke-width="3" stroke-linecap="round" opacity=".6"/>';
    }
    return '' +
      '<div class="fxcap fxcap-top">' + T("抵抗性遺伝子を導入") + '</div>' +
      '<div class="fxstage fx-gm">' +
      '  <div class="fx-helix">' +
      '    <svg viewBox="0 0 120 120" aria-hidden="true">' + rungs +
      '      <path d="' + a + '" fill="none" stroke="#5fc49a" stroke-width="5.5" stroke-linecap="round"/>' +
      '      <path d="' + b + '" fill="none" stroke="#398f6e" stroke-width="5.5" stroke-linecap="round"/>' +
      '    </svg>' +
      '  </div>' +
      '  <div class="fx-gene"></div>' +
      '  <div class="fxflash fxflash-gm"></div>' +
      '</div>' +
      '<div class="fxcap fxcap-bottom">' + T("R遺伝子が組み込まれた") + '</div>';
  }

  /* ---------- 3. 過敏感反応 HR（レア） ----------
   * 感染した細胞が赤く灯り、周囲ごと自ら枯れて病原菌を閉じ込める。
   */
  function hr() {
    // 舞台は 180×180。中心(90,90)のまわりに6個並べ、最後の1個を中央に置く。
    var pts = [], cx = 90, cy = 90, rad = 50;
    for (var k = 0; k < 6; k++) {
      var th = -Math.PI / 2 + k * Math.PI / 3;
      pts.push([cx + rad * Math.cos(th), cy + rad * Math.sin(th)]);
    }
    pts.push([cx, cy]);
    var cells = "";
    for (var i = 0; i < pts.length; i++) {
      var isCore = (i === pts.length - 1);
      cells += '<span class="fx-cell' + (isCore ? " core" : "") + '" style="left:' + pts[i][0] +
        'px;top:' + pts[i][1] + 'px;--d:' + (isCore ? 0 : 0.18 + i * 0.07) + 's"></span>';
    }
    return '' +
      '<div class="fxcap fxcap-top">' + T("過敏感反応") + '</div>' +
      '<div class="fxstage fx-hr">' + cells +
      '  <div class="fx-seal"></div>' +
      '</div>' +
      '<div class="fxcap fxcap-bottom">' + T("感染部位の細胞死で封じ込める") + '</div>';
  }

  /* ---------- 4. 土壌消毒（レア） ----------
   * 温度計が上がり、土の層が温まって、中にいた病原体が消えていく。
   */
  function soil() {
    var germs = "";
    var gp = [[26, 24], [78, 18], [118, 34], [46, 62], [100, 74], [20, 92], [68, 104], [116, 112]];
    for (var i = 0; i < gp.length; i++) {
      germs += '<span class="fx-germ" style="left:' + gp[i][0] + 'px;top:' + gp[i][1] +
        'px;--d:' + (0.9 + i * 0.13) + 's"></span>';
    }
    return '' +
      '<div class="fxcap fxcap-top">' + T("地温を上げて消毒する") + '</div>' +
      '<div class="fxstage fx-soil">' +
      '  <div class="fx-thermo"><i class="fx-merc"></i></div>' +
      '  <div class="fx-ground"><i class="fx-layer"></i><div class="fx-heat"></div>' + germs + '</div>' +
      '</div>' +
      '<div class="fxcap fxcap-bottom">' + T("土の中の病原体が減った") + '</div>';
  }

  /* ---------- 演出を持つカードの一覧 ----------
   * 数を絞ることで「特別感」を保っています。増やしすぎると、
   * 毎ターン3秒待たされることになるので注意してください。
   */
  var SPECIALS = {
    "SPC-004": { ms: 3000, html: autoclave },   // オートクレーブ
    "SPC-003": { ms: 3000, html: gmo },         // 遺伝子組換え
    "DEF-007": { ms: 2900, html: hr },          // 過敏感反応（HR）
    "FRM-003": { ms: 2900, html: soil }         // 土壌消毒
  };

  CardFX.has = function (card) {
    return !!(card && SPECIALS[card.id]);
  };

  /* 演出を流す。scale は速度設定（1 がふつう）、cb は終わったあとの処理 */
  CardFX.play = function (card, scale, cb) {
    var spec = SPECIALS[card && card.id];
    var ov = document.getElementById("cardfx");
    if (!spec || !ov) { cb(); return; }

    var sc = scale || 1;
    var timer = null, ended = false;
    ov.style.setProperty("--fxs", sc);
    ov.className = "on fx-" + card.id;
    ov.innerHTML = spec.html();

    function finish() {
      if (ended) return;
      ended = true;
      if (timer) clearTimeout(timer);
      ov.removeEventListener("click", finish);
      ov.className = "";
      ov.innerHTML = "";
      ov.style.removeProperty("--fxs");
      cb();
    }
    // 何度も見ると長いので、タップで飛ばせるようにしておく
    ov.addEventListener("click", finish);
    timer = setTimeout(finish, Math.round(spec.ms * sc));
  };

  window.CardFX = CardFX;
})();
