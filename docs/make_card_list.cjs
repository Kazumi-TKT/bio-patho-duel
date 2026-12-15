/* =====================================================================
 * docs/make_card_list.cjs  カード一覧表（docs/card_list.md）を作り直すスクリプト
 * ---------------------------------------------------------------------
 * 使い方（Node.js が入っているパソコンで）：
 *   プロジェクトのフォルダで   node docs/make_card_list.cjs
 *   → docs/card_list.md が上書きされます。
 *
 * data/cards.js などを直したあとにこれを動かせば、一覧表が最新になります。
 * （ゲーム本体はこのスクリプトを使いません。資料づくり専用です。）
 * ===================================================================== */
"use strict";
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
global.window = {};
["data/cards.js", "data/plants.js", "data/weather.js", "data/npcs.js"].forEach(function (f) {
  require(path.join(root, f));
});
const W = global.window;

const TYPE_LABEL = {
  disease_agent: "病害要因", defense: "防御", symbiont: "共生微生物",
  metabolite: "分泌物質／代謝産物", environment: "天候", farmer: "農家",
  fertilizer: "肥料", special: "特殊", pest: "害虫"
};
const RARITY_LABEL = { common: "コモン", rare: "レア", superrare: "スーパーレア" };
const LIFESTYLE_LABEL = {
  biotroph: "活物寄生性", hemibiotroph: "半活物寄生性", necrotroph: "殺生性"
};
const ZONE_LABEL = {
  disease: "相手の病害スロット", field: "自陣スロット", trap: "トラップ枠", none: "使い切り"
};
const TARGET_LABEL = {
  none: "なし", myUnitOnOpp: "自分が送り込んだユニット1体",
  unitOnMe: "自分の病害スロットのユニット1体", weather: "天候"
};

const cards = W.CARD_DATA;
const plantName = (k) => (W.PLANT_DATA.find((p) => p.key === k) || {}).name || k;
const weatherName = (k) => (W.WEATHER_DATA.find((w) => w.key === k) || {}).name || k;
const nameOf = (id) => {
  const c = cards.find((x) => x.id === id);
  return c ? c.name.split("（")[0] : id;
};
const cell = (s) => String(s === undefined || s === null ? "" : s).replace(/\|/g, "／").replace(/\n/g, " ");

function hostText(u) {
  if (!u) return "—";
  return u.host.indexOf("all") >= 0 ? "すべて" : u.host.map(plantName).join("・");
}
function weatherText(u) {
  if (!u || !u.weather) return "—";
  const a = [];
  for (const k in u.weather) a.push(weatherName(k) + "×" + u.weather[k]);
  return a.length ? a.join("、") : "—";
}

const out = [];
const P = (s) => out.push(s === undefined ? "" : s);

/* ---------- 見出しと概要 ---------- */
const today = new Date().toISOString().slice(0, 10);
P("# カード一覧表（BIO-PATHO DUEL）");
P("");
P("このファイルは `data/cards.js` などのデータから自動生成しています。");
P("内容を直すときは `data/cards.js` を編集し、`node docs/make_card_list.cjs` で作り直してください。");
P("");
P(`- 生成日：${today}`);
P(`- カード総数：${cards.length} 種`);
const byRarity = {};
const byType = {};
cards.forEach((c) => {
  byRarity[c.rarity] = (byRarity[c.rarity] || 0) + 1;
  byType[c.type] = (byType[c.type] || 0) + 1;
});
P("- レアリティ内訳：" + Object.keys(byRarity).map((k) => `${RARITY_LABEL[k]} ${byRarity[k]}`).join("／"));
P("- 種類内訳：" + Object.keys(byType).map((k) => `${TYPE_LABEL[k]} ${byType[k]}`).join("／"));
const notReviewed = cards.filter((c) => !c.reviewed);
P(`- 専門家の確認済み（reviewed: true）：${cards.length - notReviewed.length} / ${cards.length} 種`);
P("");

/* ---------- 監修チェックリスト ---------- */
P("## 監修チェックリスト");
P("");
P("解説の内容を確認したカードは、`data/cards.js` の `reviewed` を `true` にしてください。");
P("");
if (notReviewed.length === 0) {
  P("すべてのカードが確認済みです。");
} else {
  P("未確認のカード（" + notReviewed.length + " 種）：");
  P("");
  notReviewed.forEach((c) => P(`- [ ] ${c.id}　${c.name}`));
}
P("");

/* ---------- 一覧表 ---------- */
P("## 一覧表");
P("");
P("| ID | カード名 | レアリティ | コスト | 種類 | 置き場所 | 宿主 | 影響 | 生活様式 | PAMP |");
P("|---|---|---|---|---|---|---|---|---|---|");
cards.forEach((c) => {
  const u = c.unit;
  P("| " + [
    c.id, cell(c.name), RARITY_LABEL[c.rarity], c.cost, TYPE_LABEL[c.type], ZONE_LABEL[c.zone],
    u ? hostText(u) : "—", u ? u.power : "—",
    u ? (LIFESTYLE_LABEL[u.lifestyle] || "—") : "—",
    u ? (u.pamp || "なし") : "—"
  ].join(" | ") + " |");
});
P("");

/* ---------- 効果の一覧 ---------- */
P("## 効果の一覧");
P("");
P("| ID | カード名 | ① 基本効果 | ② 相乗効果 |");
P("|---|---|---|---|");
cards.forEach((c) => {
  P("| " + [c.id, cell(c.name.split("（")[0]), cell(c.text.basic), cell(c.text.synergy)].join(" | ") + " |");
});
P("");

/* ---------- カードごとの詳細 ---------- */
P("## カードごとの詳細");
P("");
const order = ["disease_agent", "defense", "symbiont", "metabolite", "environment", "fertilizer", "farmer", "pest", "special"];
order.forEach((type) => {
  const list = cards.filter((c) => c.type === type);
  if (!list.length) return;
  P(`### ${TYPE_LABEL[type]}（${list.length} 種）`);
  P("");
  list.forEach((c) => {
    P(`#### ${c.id}　${c.name}`);
    P("");
    P(`- レアリティ：${RARITY_LABEL[c.rarity]}／コスト：${c.cost}／置き場所：${ZONE_LABEL[c.zone]}／対象：${TARGET_LABEL[c.target] || c.target}`);
    P(`- タグ：${(c.tags || []).join("、")}`);
    if (c.unit) {
      P(`- 病害要因データ：影響 ${c.unit.power}／宿主 ${hostText(c.unit)}／${LIFESTYLE_LABEL[c.unit.lifestyle] || ""}／PAMP ${c.unit.pamp || "なし"}${c.unit.soilborne ? "／土壌伝染性" : ""}`);
      P(`- 天候：${weatherText(c.unit)}`);
    }
    if (c.immune) {
      const im = [];
      if (c.immune.prr) im.push(`PRR（${c.immune.prr}を認識）`);
      if (c.immune.rgene) im.push(`R遺伝子（${c.immune.rgene === "any" ? "すべてのエフェクター" : c.immune.rgene}を認識）`);
      P(`- 受容体：${im.join("、")}`);
    }
    P(`- ① 基本効果：${c.text.basic}`);
    P(`- ② 相乗効果：${c.text.synergy}`);
    P(`- 一言説明：${c.flavor}`);
    P(`- 画像：\`${c.image}\`（なければ ${c.emoji} で代用）`);
    P("");
    P(`**解説**　${c.study}`);
    P("");
    if (c.keywords && c.keywords.length) P(`**キーワード**　${c.keywords.join("、")}`);
    if (c.simplified) P(`**ゲーム上の単純化**　${c.simplified}`);
    const rel = (c.related || []).map((id) => `${id}（${nameOf(id)}）`).join("、");
    const ant = (c.antagonists || []).map((id) => `${id}（${nameOf(id)}）`).join("、");
    if (rel) P(`**相性の良いカード**　${rel}`);
    if (ant) P(`**相性の悪いカード**　${ant}`);
    P(`**確認状況**　${c.reviewed ? "確認済み" : "未確認（reviewed: false）"}`);
    P("");
  });
});

/* ---------- 植物 ---------- */
P("## 植物");
P("");
P("| 種類 | 科 | HP | 初期防御 | 特性 |");
P("|---|---|---|---|---|");
W.PLANT_DATA.forEach((p) => {
  P("| " + [p.name, p.family, p.hp, p.startDefense, cell(p.trait)].join(" | ") + " |");
});
P("");
W.PLANT_DATA.forEach((p) => {
  P(`### ${p.name}（${p.family}）`);
  P("");
  P(`- 一言説明：${p.flavor}`);
  P(`- 画像：\`${p.image}\`（なければ ${p.emoji} で代用）`);
  P("");
  P(`**解説**　${p.study}`);
  P("");
  if (p.simplified) P(`**ゲーム上の単純化**　${p.simplified}`);
  P("");
});

/* ---------- 天候 ---------- */
P("## 天候");
P("");
W.WEATHER_DATA.forEach((w) => {
  P(`### ${w.name}`);
  P("");
  P(`- 一言説明：${w.flavor}`);
  P(`- 画像：\`${w.image}\`（なければ ${w.emoji} で代用）`);
  const affected = cards.filter((c) => c.unit && c.unit.weather && c.unit.weather[w.key]);
  if (affected.length) {
    P(`- 影響を受けるカード：` + affected.map((c) =>
      `${c.id} ${c.name.split("（")[0]}（×${c.unit.weather[w.key]}）`).join("、"));
  }
  P("");
  P(`**解説**　${w.study}`);
  P("");
});

/* ---------- 初期デッキとNPC ---------- */
P("## 初期デッキ");
P("");
Object.keys(W.STARTER_DECKS).forEach((k) => {
  const d = W.STARTER_DECKS[k];
  const cnt = {};
  d.forEach((id) => { cnt[id] = (cnt[id] || 0) + 1; });
  P(`### ${k}（${d.length} 枚）`);
  P("");
  Object.keys(cnt).forEach((id) => P(`- ${id}　${nameOf(id)} ×${cnt[id]}`));
  P("");
});

P("## NPC（対戦相手）");
P("");
P("| 名前 | 難易度 | 思考のくせ | 説明 |");
P("|---|---|---|---|");
W.NPC_DATA.forEach((n) => {
  P("| " + [n.emoji + " " + n.name, "★".repeat(n.level), n.style, cell(n.flavor)].join(" | ") + " |");
});
P("");
W.NPC_DATA.forEach((n) => {
  const cnt = {};
  n.deck.forEach((id) => { cnt[id] = (cnt[id] || 0) + 1; });
  P(`### ${n.name} のデッキ（${n.deck.length} 枚）`);
  P("");
  Object.keys(cnt).forEach((id) => P(`- ${id}　${nameOf(id)} ×${cnt[id]}`));
  P("");
});

fs.writeFileSync(path.join(root, "docs", "card_list.md"), out.join("\n"), "utf8");
console.log("docs/card_list.md を書き出しました（カード " + cards.length + " 種）");
