/* =====================================================================
 * data/npcs.js  NPC（CPU対戦相手）の定義
 * ---------------------------------------------------------------------
 * key      : 識別名
 * name     : 画面に出す名前
 * level    : 難易度の表示（★の数）
 * style    : 思考のくせ
 *            "aggressive" … 病害要因と分泌物質を優先する
 *            "symbiotic"  … 共生微生物と回復を優先する
 *            "counter"    … 受容体・R遺伝子・トラップを優先する
 *            "balanced"   … 状況に応じて選ぶ
 * deck     : 使うデッキ（カードIDの配列。20枚ちょうど）
 * ===================================================================== */
window.NPC_DATA = [
  {
    key: "student",
    name: "農学部の学生",
    level: 1,
    style: "balanced",
    emoji: "🎓",
    flavor: "教科書どおりに、ていねいに戦う。",
    deck: [
      "DIS-009", "DIS-009", "DIS-009",
      "DIS-001", "DIS-003", "DIS-005", "DIS-007",
      "MET-001", "MET-001", "MET-002", "MET-003",
      "DEF-001", "DEF-001", "DEF-002", "DEF-005", "DEF-006",
      "SYM-001", "SYM-002", "FER-003", "FRM-001"
    ]
  },
  {
    key: "attacker",
    name: "激発型の病原菌コレクター",
    level: 2,
    style: "aggressive",
    emoji: "🦠",
    flavor: "とにかく病害を広げて押し切る。",
    deck: [
      "DIS-009", "DIS-009", "DIS-009",
      "DIS-001", "DIS-003", "DIS-005", "DIS-006", "DIS-007", "DIS-008",
      "MET-001", "MET-001", "MET-001", "MET-005", "MET-005",
      "MET-002", "MET-003",
      "ENV-001", "ENV-001", "FER-001", "DEF-005"
    ]
  },
  {
    key: "symbiosis",
    name: "土づくり派の農家",
    level: 2,
    style: "symbiotic",
    emoji: "🌱",
    flavor: "健全な土と微生物で植物を守る。",
    deck: [
      "SYM-001", "SYM-001", "SYM-002", "SYM-002", "SYM-003", "SYM-004", "SYM-004",
      "FER-003", "FER-003", "FER-002", "FRM-001", "FRM-001",
      "DEF-005", "DEF-006", "SPC-001",
      "DIS-009", "DIS-009", "DIS-009", "DIS-001", "DIS-005"
    ]
  },
  {
    key: "counter",
    name: "植物免疫の研究者",
    level: 3,
    style: "counter",
    emoji: "🔬",
    flavor: "受容体とR遺伝子で相手の手を読む。",
    deck: [
      "DEF-001", "DEF-001", "DEF-002", "DEF-002",
      "DEF-003", "DEF-003", "DEF-004", "DEF-004", "DEF-007",
      "DEF-005", "DEF-006", "SPC-001", "SPC-001",
      "SYM-001", "SYM-002",
      "DIS-009", "DIS-009", "DIS-001", "DIS-005", "MET-001"
    ]
  }
];
