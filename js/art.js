/* =====================================================================
 * js/art.js  微生物カードの簡易イラスト（SVG）
 * ---------------------------------------------------------------------
 * 画像ファイル（images/cards/◯◯.webp）が無いカードでも、
 * タグから「かたち」を選んで微生物の姿を描きます。
 *   グラム陰性桿菌（鞭毛つき）／細菌（鞭毛なし）／糸状菌／卵菌／
 *   原生生物（休眠胞子）／菌根菌／害虫
 * 形で分類群が見分けられるようにするのが目的です。
 * 画像ファイルを置けば、そちらが優先されます。
 * ===================================================================== */
(function () {
  "use strict";

  var CardArt = {};

  // 宿主の植物を表す絵文字
  var HOST_EMOJI = { tomato: "🍅", cabbage: "🥬", rice: "🌾", grape: "🍇", potato: "🥔" };
  CardArt.HOST_EMOJI = HOST_EMOJI;

  /* ---------- どのかたちで描くかを決める ---------- */
  CardArt.shapeOf = function (card) {
    var t = card.tags || [];
    // イラストは「相手に送り込むカード」＝病害要因と害虫だけに描く。
    // 共生微生物などの味方カードは絵文字のままにして、敵味方を見た目で区別する。
    if (card.type !== "disease_agent" && card.type !== "pest") return null;
    if (t.indexOf("害虫") >= 0) return "pest";
    if (t.indexOf("卵菌") >= 0) return "oomycete";
    if (t.indexOf("原生生物") >= 0) return "protist";
    if (t.indexOf("糸状菌") >= 0) return "fungus";
    if (t.indexOf("グラム陰性") >= 0) return "rodFlagella";
    if (t.indexOf("細菌") >= 0) return "rod";
    return null;
  };

  CardArt.has = function (card) { return !!CardArt.shapeOf(card); };

  /* ---------- 色づかい ---------- */
  function colors(card) {
    if (card.type === "disease_agent" || card.type === "pest") {
      return { body: "#d98b92", line: "#8d3d47", dark: "#5e2228", glow: "rgba(217,139,146,.25)" };
    }
    return { body: "#7fc79b", line: "#1d5c38", dark: "#133c25", glow: "rgba(127,199,155,.25)" };
  }

  /* ---------- かたちごとの描画 ---------- */
  function draw(shape, c) {
    var b = c.body, l = c.line, d = c.dark;
    switch (shape) {

      // グラム陰性桿菌：二重の膜と鞭毛。細菌らしい棒状のかたち。
      case "rodFlagella":
        return '' +
          '<path d="M14 72 C6 66 24 60 16 52" fill="none" stroke="' + l + '" stroke-width="3" stroke-linecap="round" opacity=".85"/>' +
          '<path d="M20 78 C10 74 28 66 18 60" fill="none" stroke="' + l + '" stroke-width="3" stroke-linecap="round" opacity=".6"/>' +
          '<g transform="rotate(-28 50 46)">' +
          '  <rect x="22" y="32" width="58" height="28" rx="14" fill="' + b + '" stroke="' + l + '" stroke-width="3.5"/>' +
          '  <rect x="27" y="37" width="48" height="18" rx="9" fill="none" stroke="' + d + '" stroke-width="1.6" opacity=".55"/>' +
          '  <circle cx="40" cy="46" r="3.2" fill="' + d + '" opacity=".5"/>' +
          '  <circle cx="60" cy="46" r="3.2" fill="' + d + '" opacity=".5"/>' +
          '</g>' +
          '<path d="M86 30 C94 24 78 18 88 12" fill="none" stroke="' + l + '" stroke-width="3" stroke-linecap="round" opacity=".7"/>';

      // 鞭毛を持たない細菌（根圏の有用菌など）：2個の短い桿菌
      case "rod":
        return '' +
          '<g transform="rotate(-20 50 50)">' +
          '  <rect x="16" y="30" width="44" height="22" rx="11" fill="' + b + '" stroke="' + l + '" stroke-width="3.2"/>' +
          '  <rect x="44" y="52" width="42" height="22" rx="11" fill="' + b + '" stroke="' + l + '" stroke-width="3.2" opacity=".85"/>' +
          '  <circle cx="30" cy="41" r="2.8" fill="' + d + '" opacity=".45"/>' +
          '  <circle cx="68" cy="63" r="2.8" fill="' + d + '" opacity=".45"/>' +
          '</g>';

      // 糸状菌：枝分かれする菌糸と、先端につく分生子
      case "fungus":
        return '' +
          '<path d="M10 84 C30 76 34 58 52 50 C66 44 72 32 86 26" fill="none" stroke="' + l + '" stroke-width="3.4" stroke-linecap="round"/>' +
          '<path d="M34 66 C44 70 52 80 62 82" fill="none" stroke="' + l + '" stroke-width="3" stroke-linecap="round" opacity=".8"/>' +
          '<path d="M60 44 C68 50 78 52 86 58" fill="none" stroke="' + l + '" stroke-width="3" stroke-linecap="round" opacity=".8"/>' +
          '<line x1="28" y1="64" x2="38" y2="76" stroke="' + d + '" stroke-width="2.6" opacity=".7"/>' +
          '<line x1="50" y1="50" x2="60" y2="60" stroke="' + d + '" stroke-width="2.6" opacity=".7"/>' +
          '<line x1="68" y1="34" x2="78" y2="44" stroke="' + d + '" stroke-width="2.6" opacity=".7"/>' +
          '<ellipse cx="88" cy="22" rx="11" ry="8" fill="' + b + '" stroke="' + l + '" stroke-width="3" transform="rotate(-30 88 22)"/>' +
          '<ellipse cx="66" cy="84" rx="10" ry="7.5" fill="' + b + '" stroke="' + l + '" stroke-width="3" transform="rotate(20 66 84)"/>' +
          '<ellipse cx="90" cy="60" rx="9" ry="7" fill="' + b + '" stroke="' + l + '" stroke-width="2.8" transform="rotate(25 90 60)"/>';

      // 卵菌：レモン形の遊走子のうと、2本の鞭毛を持つ遊走子（糸状菌と見分けやすくする）
      case "oomycete":
        return '' +
          '<path d="M50 36 L50 10" fill="none" stroke="' + l + '" stroke-width="3" stroke-linecap="round"/>' +
          '<path d="M50 18 L38 10 M50 24 L63 15" fill="none" stroke="' + l + '" stroke-width="2.4" stroke-linecap="round" opacity=".75"/>' +
          '<path d="M50 30 C34 34 30 54 50 62 C70 54 66 34 50 30 Z" fill="' + b + '" stroke="' + l + '" stroke-width="3.4"/>' +
          '<circle cx="44" cy="44" r="3.4" fill="' + d + '" opacity=".4"/>' +
          '<circle cx="56" cy="48" r="3.4" fill="' + d + '" opacity=".4"/>' +
          '<path d="M50 62 L50 68" stroke="' + l + '" stroke-width="2.6" stroke-linecap="round"/>' +
          '<g>' +
          '  <ellipse cx="28" cy="80" rx="9" ry="7" fill="' + b + '" stroke="' + l + '" stroke-width="2.6"/>' +
          '  <path d="M20 76 C12 72 16 66 8 64 M20 84 C12 88 16 94 8 96" fill="none" stroke="' + l + '" stroke-width="2" stroke-linecap="round"/>' +
          '  <ellipse cx="68" cy="84" rx="8" ry="6.4" fill="' + b + '" stroke="' + l + '" stroke-width="2.4"/>' +
          '  <path d="M76 80 C84 76 80 70 90 68 M76 88 C84 92 80 96 90 98" fill="none" stroke="' + l + '" stroke-width="1.9" stroke-linecap="round"/>' +
          '</g>';

      // 原生生物：土の中に長く残る休眠胞子のかたまり
      case "protist":
        return '' +
          '<circle cx="38" cy="40" r="17" fill="' + b + '" stroke="' + l + '" stroke-width="3.2"/>' +
          '<circle cx="66" cy="56" r="14" fill="' + b + '" stroke="' + l + '" stroke-width="3" opacity=".92"/>' +
          '<circle cx="42" cy="72" r="12" fill="' + b + '" stroke="' + l + '" stroke-width="2.8" opacity=".85"/>' +
          '<circle cx="38" cy="40" r="6" fill="' + d + '" opacity=".4"/>' +
          '<circle cx="66" cy="56" r="5" fill="' + d + '" opacity=".4"/>' +
          '<circle cx="42" cy="72" r="4" fill="' + d + '" opacity=".4"/>' +
          '<circle cx="80" cy="30" r="6" fill="' + b + '" stroke="' + l + '" stroke-width="2.4" opacity=".7"/>';

      // 菌根菌：根の中に広がる樹枝状体（アーバスキュール）
      case "mycorrhiza":
        return '' +
          '<rect x="12" y="34" width="76" height="34" rx="16" fill="none" stroke="' + l + '" stroke-width="3" opacity=".55"/>' +
          '<path d="M4 52 C20 52 28 52 40 52" fill="none" stroke="' + l + '" stroke-width="3.2" stroke-linecap="round"/>' +
          '<path d="M40 52 L56 40 M40 52 L56 52 M40 52 L56 64" fill="none" stroke="' + l + '" stroke-width="2.8" stroke-linecap="round"/>' +
          '<path d="M56 40 L68 32 M56 40 L68 42 M56 52 L68 48 M56 52 L68 58 M56 64 L68 62 M56 64 L68 72" fill="none" stroke="' + l + '" stroke-width="2.2" stroke-linecap="round"/>' +
          '<circle cx="71" cy="31" r="3.4" fill="' + b + '"/><circle cx="71" cy="43" r="3.4" fill="' + b + '"/>' +
          '<circle cx="71" cy="47" r="3.4" fill="' + b + '"/><circle cx="71" cy="59" r="3.4" fill="' + b + '"/>' +
          '<circle cx="71" cy="63" r="3.4" fill="' + b + '"/><circle cx="71" cy="73" r="3.4" fill="' + b + '"/>' +
          '<circle cx="18" cy="78" r="9" fill="' + b + '" stroke="' + l + '" stroke-width="2.8"/>';

      // 害虫：穂を吸うカメムシ
      case "pest":
        return '' +
          '<path d="M50 20 L74 36 L68 76 L32 76 L26 36 Z" fill="' + b + '" stroke="' + l + '" stroke-width="3.2" stroke-linejoin="round"/>' +
          '<path d="M50 36 L50 76" stroke="' + l + '" stroke-width="2.4" opacity=".7"/>' +
          '<path d="M30 40 L70 40" stroke="' + l + '" stroke-width="2.4" opacity=".55"/>' +
          '<circle cx="42" cy="26" r="3" fill="' + d + '"/><circle cx="58" cy="26" r="3" fill="' + d + '"/>' +
          '<path d="M40 18 C34 10 28 8 22 8 M60 18 C66 10 72 8 78 8" fill="none" stroke="' + l + '" stroke-width="2.6" stroke-linecap="round"/>' +
          '<path d="M50 76 L50 90" stroke="' + l + '" stroke-width="2.6" stroke-linecap="round"/>';
    }
    return "";
  }

  /* ---------- SVGの文字列を作る ---------- */
  CardArt.svg = function (card) {
    var shape = CardArt.shapeOf(card);
    if (!shape) return null;
    var c = colors(card);
    return '<svg class="cardart" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
      '<circle cx="50" cy="50" r="46" fill="' + c.glow + '"/>' + draw(shape, c) + '</svg>';
  };

  /* ---------- 宿主の植物を表す絵文字 ---------- */
  CardArt.hostBadge = function (card) {
    if (!card.unit) return "";
    var h = card.unit.host || [];
    // 宿主が多いカードは「多犯性」とだけ出す（表示なので訳す）
    var wide = '<span class="hostb wide">' + (window.Lang ? window.Lang.t("多犯性") : "多犯性") + '</span>';
    if (h.indexOf("all") >= 0) return wide;
    if (h.length >= 3) return wide;
    return h.map(function (k) {
      return '<span class="hostb">' + (HOST_EMOJI[k] || "🌱") + "</span>";
    }).join("");
  };

  // かたちの説明（カード詳細で表示する）
  CardArt.shapeLabel = function (card) {
    return {
      rodFlagella: "グラム陰性の桿菌（鞭毛あり）",
      rod: "桿菌",
      fungus: "糸状菌（菌糸と分生子）",
      oomycete: "卵菌（遊走子のうと遊走子）",
      protist: "原生生物（休眠胞子）",
      mycorrhiza: "根の中に広がる樹枝状体",
      pest: "カメムシ類（吸汁性の害虫）"
    }[CardArt.shapeOf(card)] || "";
  };

  window.CardArt = CardArt;
})();
