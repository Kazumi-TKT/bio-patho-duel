/* =====================================================================
 * data/cards.js  全カードの定義と解説
 * ---------------------------------------------------------------------
 * カードの修正・追加はこのファイルだけで完結します。
 * 修正したら index.html のバージョン番号を上げてください。
 *
 * 【各項目の意味】
 * id        : カードID。種類ごとの記号＋番号（DIS病害要因 / DEF防御 / SYM共生微生物 /
 *             MET分泌物質・代謝産物 / ENV天候 / FRM農家 / FER肥料 / SPC特殊）
 *             画像のファイル名にも使う（images/cards/DIS-001.webp）
 * name      : カード名
 * rarity    : "common"（コモン） / "rare"（レア） / "superrare"（スーパーレア）
 * cost      : 使うのに必要なコスト
 * type      : 種類 disease_agent / defense / symbiont / metabolite / environment / farmer / fertilizer / special
 * tags      : タグ（相乗条件で使う。例："細菌" "グラム陰性" "糸状菌" "土壌伝染"）
 * image     : イラストのパス（なければ emoji で代わりに表示）
 * emoji     : 代わりに表示する絵文字
 * zone      : カードの置き場所
 *             "disease" … 相手の病害スロットに送り込む（病害要因カード）
 *             "field"   … 自陣スロットに置く（共生微生物・受容体など）
 *             "trap"    … トラップ枠に伏せる（抗菌作用カード）
 *             "none"    … 使い切り（効果を出して捨て札へ）
 * target    : 対象の選び方
 *             "none"        … 対象なし
 *             "myUnitOnOpp" … 自分が相手に送り込んだ病害要因ユニット1体
 *             "unitOnMe"    … 自分の病害スロットにいる（相手の）ユニット1体
 *             "weather"     … 天候を1つ選ぶ
 *             "ownField"    … 自分の自陣スロットのカード1枚を選ぶ
 * unit      : 病害要因カードだけが持つ値
 *             power     … 影響（エンドフェーズに相手のHPを下げる量）
 *             host      … 宿主（"tomato" "cabbage" "rice" "grape"、どれにも効くなら "all"）
 *             lifestyle … "biotroph"（活物寄生性） / "hemibiotroph"（半活物寄生性） / "necrotroph"（殺生性）
 *             pamp      … 持っているPAMP（"flg22" / "chitin" / null）
 *             soilborne … 土壌伝染性なら true
 *             weather   … 天候ごとの倍率 { sunny / humid / rain / dry : 倍率 }
 * immune    : 受容体カードだけが持つ値 { prr: "flg22" } または { rgene: "AvrPto" }
 * basic     : 基本効果（効果パーツの並び。プログラムが読む部分）
 * everyEnd  : 自陣スロットにある間、自分のエンドフェーズごとに発動する効果
 * synergy   : 相乗効果の並び。1つずつ次の形で書く
 *             { when: [相乗条件パーツ…], mode: "multiply", factor: 2 }   … 基本効果の数値を何倍にするか（0.5なら弱化）
 *             { when: [相乗条件パーツ…], mode: "add", effects: [効果パーツ…] } … 効果を追加
 *             appliesTo: ["play","end"] … 使ったとき／毎エンドのどちらに効くか（省略時 play）
 *             trap は appliesTo: ["trigger"]（打ち消しが発動したとき）
 *
 *  効果パーツ（op）の一覧
 *    heal{value,to}            回復X（to: "self" 自分 / "opp" 相手）
 *    hpDown{value,to}          HP−X（to に "grapeOwners" を書くとブドウを持つ全員）
 *    defense{value,to}         防御レベル±X
 *    qs{value,to}              QS±X
 *    cost{value}               このターンのコスト±X
 *    draw{value}               X枚引く
 *    weakenUnits{value,filter} 自分の病害スロットにいるユニットのうち filter に合うものの影響−X
 *                              filter: { tags:[...], lifestyle:[...], ids:[...], soilborne:true }（空なら全部）
 *    unitPower{value,unit}     ユニットの影響±X（unit: "target" 対象 / "placed" いま出したユニット）
 *    removeOwnField{ids}       自分の自陣スロットから指定IDのカードを取り除く
 *    removeSoilborne{}         自分の病害スロットの土壌伝染性ユニットをすべて取り除く
 *    removeFieldFirst{}        自分の自陣スロットの左端のカードを取り除く
 *    removeTargetField{}       自分の自陣スロットから選んだカードを取り除く（target: "ownField"）
 *    attachEffector{id}        対象ユニットにエフェクターを持たせる（PTIを受けなくなる）
 *    mutateEffector{}          対象ユニットのエフェクターがR遺伝子に認識されなくなる
 *    disablePRR{turns,to}      PRR受容体をしばらく無効にする（turns は手番数）
 *    hormone{value}            "SA" / "JA" の状態にする（次の自分の手番の終わりまで）
 *    status{key}               "nitrogen"（窒素過多：自分の植物に入ったユニットの影響+1）
 *                              "sterilized"（土壌消毒後：自分の病害スロットの土壌伝染性ユニットの影響+1）
 *    hr{selfDamage,lockTurns}  過敏感反応（対象を取り除く。HP−selfDamage、自陣1枠を使用不可）
 *    setWeather{}              天候を変える（対象で選んだ天候。2ターン続く）
 *    resistNext{}              次に出す微生物カードはトラップに打ち消されず、病害要因なら影響+1
 *    gm{}                      遺伝子組換え（EFR導入）
 *    autoclave{}               オートクレーブ（両者の場・継続効果・天候・QSをリセット）
 *
 *  相乗条件パーツ（if）の一覧
 *    ownField{id} / oppField{id} / anyField{id}  … 自陣／相手の自陣／どちらかの自陣に指定IDのカードがある
 *    ownDiscard{id} / oppDiscard{id}             … 自分／相手の捨て札に指定IDのカードがある
 *    ownPlant{value} / oppPlant{value}           … 自分／相手の植物が指定の種類
 *    weather{values:[...]}                       … 天候がどれか
 *    qs{who,min}                                 … QSがmin以上（who: "self" / "opp"）
 *    selfDiseaseHas{ids,tags,lifestyle}          … 自分の病害スロットに条件に合うユニットがいる
 *    targetIs{id}                                … 対象ユニットが指定ID
 *    ownHormone{value} / oppHormone{value}       … SA／JAの状態
 *    oppStatus{key}                              … 相手が "nitrogen" 状態
 *    oppTrapSet{}                                … 相手のトラップ枠にカードがある
 *    oppHasRgene{}                               … 相手の自陣にR遺伝子カードがある
 *
 * text       : 画面に出す効果の文 { basic, synergy }
 * flavor     : 対戦中に表示する一言説明（30字程度）
 * study      : 図鑑と詳細画面の詳しい解説（3〜6文）
 * keywords   : キーワード
 * simplified : ゲーム上の単純化の注記（なければ空文字）
 * related    : 相性の良いカードのID
 * antagonists: 相性の悪いカードのID
 * reviewed   : 内容を人が確認したら true にする
 * ===================================================================== */
window.CARD_DATA = [

  /* ------------------------------------------------------------------
   * 病害要因カード（disease_agent）
   * ------------------------------------------------------------------ */

  // ===== DIS-001 トマト斑葉細菌病菌 =====
  {
    id: "DIS-001",
    name: "トマト斑葉細菌病菌（Pseudomonas syringae pv. tomato）",
    rarity: "common",
    cost: 2,
    type: "disease_agent",
    tags: ["細菌", "グラム陰性", "半活物寄生性"],
    image: "images/cards/DIS-001.webp",
    emoji: "🍅",
    zone: "disease",
    target: "none",
    unit: { power: 4, host: ["tomato"], lifestyle: "hemibiotroph", pamp: "flg22", soilborne: false,
            weather: { rain: 1.5, humid: 1.5, dry: 0.5 } },
    basic: [],
    synergy: [
      { when: [{ if: "ownDiscard", id: "MET-002" }], mode: "add", effects: [{ op: "unitPower", value: 1, unit: "placed" }] }
    ],
    text: {
      basic: "相手の病害スロットに入る。影響4（宿主：トマト）。PAMP：flg22。",
      synergy: "自分の捨て札に「AvrPto」があれば、入ったときに影響+1。"
    },
    flavor: "葉に黒い小斑点。雨のはね返りで広がる。",
    study: "トマト斑葉細菌病を起こすグラム陰性細菌で、葉や果実に黒褐色の小さな斑点を作ります。冷涼で雨の多い条件で発生しやすく、雨滴のはね返りや管理作業で広がります。III型分泌装置でAvrPtoなどのエフェクターを植物細胞に送り込み、PTIを抑えます。系統DC3000は植物免疫研究の代表的なモデル病原菌です。",
    keywords: ["III型分泌装置", "AvrPto", "flg22", "コロナチン"],
    simplified: "実際の病原菌は多数のエフェクターを常に分泌しますが、ゲームではエフェクターを別カード（AvrPto）で表しています。",
    related: ["MET-002", "MET-001", "MET-004"],
    antagonists: ["DEF-001", "DEF-003", "DEF-005", "SYM-005"],
    reviewed: false
  },

  // ===== DIS-002 青枯病菌 =====
  {
    id: "DIS-002",
    name: "青枯病菌（Ralstonia solanacearum）",
    rarity: "rare",
    cost: 3,
    type: "disease_agent",
    tags: ["細菌", "グラム陰性", "土壌伝染", "維管束病"],
    image: "images/cards/DIS-002.webp",
    emoji: "🥀",
    zone: "disease",
    target: "none",
    unit: { power: 5, host: ["tomato"], lifestyle: "hemibiotroph", pamp: null, soilborne: true,
            weather: { humid: 1.5, dry: 0.5 } },
    basic: [],
    synergy: [
      { when: [{ if: "qs", who: "self", min: 6 }], mode: "add", effects: [{ op: "unitPower", value: 1, unit: "placed" }] }
    ],
    text: {
      basic: "相手の病害スロットに入る。影響5（宿主：トマト）。flg22がFLS2に認識されにくいため、PTIを受けない。",
      synergy: "自分のQSが6以上なら、入ったときに影響+1（QSで粘質多糖を大量に作る）。"
    },
    flavor: "高温で急に萎れる。土の中に長く残る。",
    study: "根の傷などから侵入して導管で増殖し、水の通り道をふさいで植物を急に萎れさせる土壌伝染性の細菌です。高温の時期に多発し、土壌中で長く生き残るため防除が難しい病害です。青枯病菌のフラジェリンのflg22部分は配列が異なり、FLS2に認識されにくいことが報告されています。クオラムセンシング（phcシステム）で菌体外多糖などの病原性因子の生産を調節します。抵抗性台木への接ぎ木が代表的な対策です。",
    keywords: ["導管", "萎凋", "接ぎ木", "phcシステム", "菌体外多糖"],
    simplified: "実際の宿主域は非常に広い（多くの科の植物）ですが、ゲームではトマトを宿主としています。生活様式の分類も単純化しています。",
    related: ["MET-001", "ENV-001"],
    antagonists: ["FRM-001", "SYM-006", "SYM-005"],
    reviewed: false
  },

  // ===== DIS-003 黒腐病菌 =====
  {
    id: "DIS-003",
    name: "黒腐病菌（Xanthomonas campestris pv. campestris）",
    rarity: "common",
    cost: 2,
    type: "disease_agent",
    tags: ["細菌", "グラム陰性", "半活物寄生性"],
    image: "images/cards/DIS-003.webp",
    emoji: "🥬",
    zone: "disease",
    target: "none",
    unit: { power: 4, host: ["cabbage"], lifestyle: "hemibiotroph", pamp: "flg22", soilborne: false,
            weather: { rain: 1.5, humid: 1.5, dry: 0.5 } },
    basic: [],
    synergy: [
      { when: [{ if: "ownDiscard", id: "MET-001" }], mode: "add", effects: [{ op: "unitPower", value: 1, unit: "placed" }] }
    ],
    text: {
      basic: "相手の病害スロットに入る。影響4（宿主：キャベツ）。PAMP：flg22。",
      synergy: "自分の捨て札に「細胞壁分解酵素」があれば、入ったときに影響+1。"
    },
    flavor: "葉の縁からV字に黄変し、葉脈が黒くなる。",
    study: "アブラナ科野菜の黒腐病を起こす細菌です。葉の縁にある水孔などから侵入して導管に入り、葉の縁からV字型に黄色くなって葉脈が黒く変色します。種子で伝染することがあり、健全な種子の使用や温湯による種子消毒、輪作が基本的な対策です。DSFと呼ばれるシグナル分子を使ったクオラムセンシングで、細胞壁分解酵素などの生産を調節しています。",
    keywords: ["水孔", "V字病斑", "種子伝染", "DSF"],
    simplified: "生活様式の分類を単純化しています。",
    related: ["MET-001", "MET-002"],
    antagonists: ["DEF-001", "SYM-005", "DEF-005"],
    reviewed: false
  },

  // ===== DIS-004 根こぶ病菌 =====
  {
    id: "DIS-004",
    name: "根こぶ病菌（Plasmodiophora brassicae）",
    rarity: "rare",
    cost: 3,
    type: "disease_agent",
    tags: ["原生生物", "土壌伝染", "活物寄生性"],
    image: "images/cards/DIS-004.webp",
    emoji: "🥔",
    zone: "disease",
    target: "none",
    unit: { power: 5, host: ["cabbage"], lifestyle: "biotroph", pamp: null, soilborne: true,
            weather: { rain: 1.5, dry: 0.5 } },
    basic: [],
    synergy: [
      { when: [{ if: "oppDiscard", id: "FER-002" }], mode: "add", effects: [{ op: "unitPower", value: -1, unit: "placed" }] }
    ],
    text: {
      basic: "相手の病害スロットに入る。影響5（宿主：キャベツ）。",
      synergy: "【相殺】相手の捨て札に「カルシウム資材」があれば、入ったときに影響−1（石灰で土壌のpHが上がる）。"
    },
    flavor: "根がこぶ状にふくれ、水を吸えなくなる。",
    study: "アブラナ科の根に感染し、根をこぶ状にふくらませる絶対寄生性の原生生物です。こぶができると水や養分の吸収が妨げられ、晴れた日中に萎れるようになります。休眠胞子は土壌中で長期間（10年以上とされる）生き残り、酸性で水はけの悪い土壌で発生しやすくなります。石灰資材による土壌pHの矯正、抵抗性品種、排水の改善、おとり作物などを組み合わせて防除します。",
    keywords: ["休眠胞子", "遊走子", "根毛感染", "土壌pH", "抵抗性品種（CR）"],
    simplified: "PAMPを持たないものとして扱っています。",
    related: ["ENV-001"],
    antagonists: ["FER-002", "FRM-001"],
    reviewed: false
  },

  // ===== DIS-005 いもち病菌 =====
  {
    id: "DIS-005",
    name: "いもち病菌（Pyricularia oryzae）",
    rarity: "common",
    cost: 2,
    type: "disease_agent",
    tags: ["糸状菌", "付着器", "半活物寄生性"],
    image: "images/cards/DIS-005.webp",
    emoji: "🌾",
    zone: "disease",
    target: "none",
    unit: { power: 4, host: ["rice"], lifestyle: "hemibiotroph", pamp: "chitin", soilborne: false,
            weather: { rain: 1.5, humid: 1.5, dry: 0.5 } },
    basic: [],
    synergy: [
      { when: [{ if: "oppPlant", value: "rice" }], mode: "add", effects: [{ op: "unitPower", value: 1, unit: "placed" }] },
      { when: [{ if: "oppStatus", key: "nitrogen" }], mode: "add", effects: [{ op: "unitPower", value: 1, unit: "placed" }] }
    ],
    text: {
      basic: "相手の病害スロットに入る。影響4（宿主：イネ）。PAMP：キチン。",
      synergy: "相手の植物がイネなら影響+1（宿主への適応）。イネのケイ酸による−1を打ち消す。相手が窒素過多なら、さらに影響+1。"
    },
    flavor: "付着器の圧力で葉を突き破る。",
    study: "イネの最重要病害であるいもち病を起こす糸状菌です。胞子が葉に付くと付着器という構造を作り、その中に高い膨圧をためて葉の表皮を突き破ります。冷夏や長雨など葉の濡れが長く続く条件で多発し、窒素肥料の多用でも発生が増えます。エフェクターAVR-Pitaは抵抗性遺伝子Pi-taを持つイネに認識され、ETIが起こります。",
    keywords: ["付着器", "葉いもち・穂いもち", "AVR-Pita", "Magnaporthe oryzae", "ケイ酸"],
    simplified: "いもち病菌はイネに高度に適応しており、ほかの作物には感染できません。ゲームではこれを「宿主であるイネに対して影響+1」として表しています。ケイ酸の施用が発病を抑えるのは事実ですが、いもち病はイネの最重要病害であり、ケイ酸だけで防ぎきれるものではないため、合計すると影響4でイネに作用します。",
    related: ["MET-003", "MET-004", "FER-001"],
    antagonists: ["DEF-002", "DEF-004"],
    reviewed: false
  },

  // ===== DIS-006 白葉枯病菌 =====
  {
    id: "DIS-006",
    name: "白葉枯病菌（Xanthomonas oryzae pv. oryzae）",
    rarity: "common",
    cost: 2,
    type: "disease_agent",
    tags: ["細菌", "グラム陰性", "活物寄生性"],
    image: "images/cards/DIS-006.webp",
    emoji: "🍃",
    zone: "disease",
    target: "none",
    unit: { power: 4, host: ["rice"], lifestyle: "biotroph", pamp: "flg22", soilborne: false,
            weather: { rain: 1.5, humid: 1.5, dry: 0.5 } },
    basic: [],
    synergy: [
      { when: [{ if: "weather", values: ["rain"] }], mode: "add", effects: [{ op: "qs", value: 1, to: "self" }] }
    ],
    text: {
      basic: "相手の病害スロットに入る。影響4（宿主：イネ）。PAMP：flg22。",
      synergy: "天候が長雨なら、自分のQS+1（台風や冠水のあとに広がる）。"
    },
    flavor: "葉の縁から白く枯れ上がる。台風のあとに多い。",
    study: "イネの白葉枯病を起こす細菌で、葉の水孔や傷から侵入して導管で増え、葉の縁から白く枯れ上がらせます。台風や冠水で傷ができたあとに多発します。TALエフェクターを使ってイネの糖輸送体（SWEET遺伝子）の発現を高め、栄養を得ることが知られています。抵抗性遺伝子Xa21は、細菌の分子を認識する受容体型キナーゼをコードしています。",
    keywords: ["TALエフェクター", "SWEET", "Xa21", "導管"],
    simplified: "生活様式は活物寄生性として扱っています。",
    related: ["ENV-001"],
    antagonists: ["DEF-001", "SYM-005", "DEF-005"],
    reviewed: false
  },

  // ===== DIS-007 べと病菌 =====
  {
    id: "DIS-007",
    name: "ブドウべと病菌（Plasmopara viticola）",
    rarity: "common",
    cost: 2,
    type: "disease_agent",
    tags: ["卵菌", "活物寄生性"],
    image: "images/cards/DIS-007.webp",
    emoji: "🍇",
    zone: "disease",
    target: "none",
    unit: { power: 4, host: ["grape"], lifestyle: "biotroph", pamp: null, soilborne: false,
            weather: { rain: 1.5, humid: 1.5, dry: 0.5 } },
    basic: [],
    synergy: [
      { when: [{ if: "oppField", id: "DEF-002" }], mode: "add", effects: [{ op: "draw", value: 1 }] }
    ],
    text: {
      basic: "相手の病害スロットに入る。影響4（宿主：ブドウ）。",
      synergy: "相手の自陣に「キチン受容体」があれば1枚引く（卵菌の細胞壁はキチンが主成分ではない）。"
    },
    flavor: "葉裏に白い霜のようなカビ。雨で遊走子が泳ぐ。",
    study: "ブドウべと病を起こす卵菌です。卵菌は見た目がカビに似ていますが、真菌ではなく褐藻やケイ藻に近いグループで、細胞壁は主にセルロースやグルカンからできています。生きた細胞からしか栄養を取れない絶対寄生性で、雨の水滴の中を遊走子が泳いで気孔から感染します。19世紀に北アメリカからヨーロッパに侵入して大被害を出し、硫酸銅と石灰を混ぜたボルドー液が防除に使われるようになりました。",
    keywords: ["卵菌", "遊走子", "ボルドー液", "気孔感染"],
    simplified: "卵菌もPAMPを持ちますが、ゲームでは対応するPRRカードがないためPAMPなしとしています。",
    related: ["ENV-001"],
    antagonists: ["FRM-002", "DEF-005"],
    reviewed: false
  },

  // ===== DIS-008 うどんこ病菌 =====
  {
    id: "DIS-008",
    name: "ブドウうどんこ病菌（Erysiphe necator）",
    rarity: "common",
    cost: 1,
    type: "disease_agent",
    tags: ["糸状菌", "活物寄生性"],
    image: "images/cards/DIS-008.webp",
    emoji: "🌫️",
    zone: "disease",
    target: "none",
    unit: { power: 3, host: ["grape"], lifestyle: "biotroph", pamp: "chitin", soilborne: false,
            weather: { dry: 1.5, rain: 0.5 } },
    basic: [],
    synergy: [
      { when: [{ if: "ownDiscard", id: "SPC-002" }], mode: "add", effects: [{ op: "unitPower", value: 1, unit: "placed" }] }
    ],
    text: {
      basic: "相手の病害スロットに入る。影響3（宿主：ブドウ）。PAMP：キチン。乾燥で強化、長雨で弱体化。",
      synergy: "自分の捨て札に「耐性株」があれば、入ったときに影響+1（薬剤耐性菌の問題）。"
    },
    flavor: "白い粉をまぶしたような菌叢。雨は苦手。",
    study: "ブドウうどんこ病を起こす絶対寄生性の糸状菌です。菌糸は植物の表面に広がり、表皮細胞の中に吸器を差し込んで栄養を吸い取ります。多くの病害と違って葉が濡れていなくても胞子が発芽・感染でき、雨水はむしろ胞子を傷めたり流したりします。古くから硫黄剤が使われてきたほか、一部の殺菌剤に対する耐性菌の出現が問題になっています。",
    keywords: ["吸器", "表在性", "硫黄剤", "薬剤耐性"],
    simplified: "乾燥で強化される表現は、「葉の濡れがなくても感染できる」性質を単純化したものです。",
    related: ["SPC-002"],
    antagonists: ["DEF-002", "FRM-002"],
    reviewed: false
  },

  // ===== DIS-009 灰色かび病菌 =====
  {
    id: "DIS-009",
    name: "灰色かび病菌（Botrytis cinerea）",
    rarity: "common",
    cost: 2,
    type: "disease_agent",
    tags: ["糸状菌", "殺生性", "多犯性"],
    image: "images/cards/DIS-009.webp",
    emoji: "🍓",
    zone: "disease",
    target: "none",
    unit: { power: 3, host: ["all"], lifestyle: "necrotroph", pamp: "chitin", soilborne: false,
            weather: { humid: 1.5, rain: 1.5, dry: 0.5 } },
    basic: [],
    synergy: [
      { when: [{ if: "oppHormone", value: "SA" }], mode: "add", effects: [{ op: "unitPower", value: 1, unit: "placed" }] }
    ],
    text: {
      basic: "相手の病害スロットに入る。影響3（宿主：すべて）。PAMP：キチン。",
      synergy: "相手がSAの状態なら、入ったときに影響+1（SAが優勢だとJA系の防御が弱まる）。"
    },
    flavor: "どんな植物にも取りつく灰色のカビ。",
    study: "200種以上の植物に感染する宿主域の広い殺生性の糸状菌です。毒素や細胞壁分解酵素、シュウ酸などで植物の細胞を殺してから栄養を得ます。低温多湿の施設栽培で多発し、花弁や傷、老化した組織から侵入して灰色の胞子のかたまりを作ります。換気による湿度管理と、発病した部分や残さの除去が基本の対策です。殺生性菌は植物の細胞死をむしろ利用できるため、過敏感反応は効きにくいと考えられています。",
    keywords: ["殺生性", "多犯性", "シュウ酸", "収穫後病害"],
    simplified: "",
    related: ["ENV-001", "MET-001"],
    antagonists: ["DEF-006", "DEF-002"],
    reviewed: false
  },

  /* ------------------------------------------------------------------
   * 防御カード（defense）
   * ------------------------------------------------------------------ */

  // ===== DEF-001 FLS2受容体 =====
  {
    id: "DEF-001",
    name: "FLS2受容体",
    rarity: "common",
    cost: 1,
    type: "defense",
    tags: ["受容体", "PRR", "PTI"],
    image: "images/cards/DEF-001.webp",
    emoji: "📡",
    zone: "field",
    target: "none",
    immune: { prr: "flg22" },
    basic: [],
    synergy: [
      { when: [{ if: "ownField", id: "DEF-002" }], mode: "add", effects: [{ op: "defense", value: 1 }] }
    ],
    text: {
      basic: "自陣に置く。flg22を持つ病害要因ユニットの影響を半分にする（PTI）。",
      synergy: "自陣に「キチン受容体」があれば防御レベル+1（複数のPRRで見張る）。"
    },
    flavor: "細菌のべん毛の一部を見つけて警報を鳴らす。",
    study: "FLS2は細胞表面にあるパターン認識受容体（PRR）で、細菌のべん毛タンパク質フラジェリンの保存された22アミノ酸の部分（flg22）を認識します。認識すると共受容体BAK1と複合体を作り、活性酸素の発生、MAPキナーゼの活性化、カロースの沈着などの防御反応（PTI）を起こします。多くの病原細菌はエフェクターでこの経路を抑えようとします。",
    keywords: ["PRR", "flg22", "BAK1", "PTI", "MAMP/PAMP"],
    simplified: "PTIの効果を「影響を半分」として表現しています。",
    related: ["DEF-002", "DEF-003"],
    antagonists: ["MET-002", "MET-003"],
    reviewed: false
  },

  // ===== DEF-002 キチン受容体 =====
  {
    id: "DEF-002",
    name: "キチン受容体（CEBiP／CERK1）",
    rarity: "common",
    cost: 1,
    type: "defense",
    tags: ["受容体", "PRR", "PTI"],
    image: "images/cards/DEF-002.webp",
    emoji: "📡",
    zone: "field",
    target: "none",
    immune: { prr: "chitin" },
    basic: [],
    synergy: [
      { when: [{ if: "ownField", id: "DEF-001" }], mode: "add", effects: [{ op: "defense", value: 1 }] }
    ],
    text: {
      basic: "自陣に置く。キチンを持つ病害要因ユニット（糸状菌）の影響を半分にする（PTI）。",
      synergy: "自陣に「FLS2受容体」があれば防御レベル+1。"
    },
    flavor: "カビの細胞壁のかけらを感知する。",
    study: "キチンは糸状菌の細胞壁の主成分で、植物はその断片（キチンオリゴ糖）をPAMPとして認識します。イネではCEBiPがキチンに結合し、受容体キナーゼOsCERK1と協力して防御シグナルを伝えます。シロイヌナズナではLYK5とCERK1が働きます。いもち病菌などはキチンを隠すしくみを持ち、この認識を逃れようとします。",
    keywords: ["キチン", "CEBiP", "CERK1", "LysMドメイン"],
    simplified: "植物種によって受容体の組み合わせは異なりますが、1枚にまとめています。",
    related: ["DEF-001", "DEF-004"],
    antagonists: ["MET-003"],
    reviewed: false
  },

  // ===== DEF-003 Pto =====
  {
    id: "DEF-003",
    name: "R遺伝子 Pto",
    rarity: "rare",
    cost: 2,
    type: "defense",
    tags: ["受容体", "R遺伝子", "ETI"],
    image: "images/cards/DEF-003.webp",
    emoji: "🛡️",
    zone: "field",
    target: "none",
    immune: { rgene: "AvrPto" },
    basic: [],
    synergy: [
      { when: [{ if: "ownPlant", value: "tomato" }], mode: "add", effects: [{ op: "draw", value: 1 }] }
    ],
    text: {
      basic: "自陣に置く。自分の病害スロットに「AvrPto」を持つユニットがいるとETIが発動し、そのユニットの影響−4、エフェクターを消し、防御レベル+1。",
      synergy: "自分の植物がトマトなら1枚引く。"
    },
    flavor: "AvrPtoを見破る見張り役。",
    study: "Ptoは野生トマト由来の抵抗性遺伝子で、タンパク質キナーゼをコードしています。Ptoは斑葉細菌病菌のエフェクターAvrPto（およびAvrPtoB）と結合し、NLR型タンパク質Prfと協力してETIを起こします。ETIでは過敏感反応を伴う強い防御が起こり、病原菌の増殖が抑えられます。遺伝子対遺伝子説を分子レベルで示した代表例です。",
    keywords: ["遺伝子対遺伝子説", "Prf", "NLR", "ETI"],
    simplified: "実際にはPrfとの協力が必要ですが、1枚のカードにまとめています。",
    related: ["DEF-001", "DEF-007"],
    antagonists: ["MET-002", "MET-004"],
    reviewed: false
  },

  // ===== DEF-004 Pi-ta =====
  {
    id: "DEF-004",
    name: "R遺伝子 Pi-ta",
    rarity: "rare",
    cost: 2,
    type: "defense",
    tags: ["受容体", "R遺伝子", "ETI"],
    image: "images/cards/DEF-004.webp",
    emoji: "🛡️",
    zone: "field",
    target: "none",
    immune: { rgene: "AVR-Pita" },
    basic: [],
    synergy: [
      { when: [{ if: "ownPlant", value: "rice" }], mode: "add", effects: [{ op: "draw", value: 1 }] }
    ],
    text: {
      basic: "自陣に置く。自分の病害スロットに「AVR-Pita」を持つユニットがいるとETIが発動し、そのユニットの影響−4、エフェクターを消し、防御レベル+1。",
      synergy: "自分の植物がイネなら1枚引く。"
    },
    flavor: "いもち病菌のAVR-Pitaを認識するイネの盾。",
    study: "Pi-taはイネのいもち病抵抗性遺伝子で、NLR（NBS-LRR）型のタンパク質をコードしています。いもち病菌のエフェクターAVR-Pitaを認識してETIを起こします。野外では、AVR-Pita遺伝子が変異したり失われたりした菌が現れ、抵抗性が打破されることが報告されています。抵抗性品種を長く使い続けるための工夫が、育種や栽培で重要になります。",
    keywords: ["NLR", "抵抗性の打破", "AVR-Pita", "ETI"],
    simplified: "",
    related: ["DEF-002"],
    antagonists: ["MET-003", "MET-004"],
    reviewed: false
  },

  // ===== DEF-005 サリチル酸シグナル =====
  {
    id: "DEF-005",
    name: "サリチル酸（SA）シグナル",
    rarity: "common",
    cost: 2,
    type: "defense",
    tags: ["植物ホルモン", "SA"],
    image: "images/cards/DEF-005.webp",
    emoji: "💧",
    zone: "none",
    target: "none",
    basic: [
      { op: "weakenUnits", value: 2, filter: { lifestyle: ["biotroph"] } },
      { op: "weakenUnits", value: 1, filter: { lifestyle: ["hemibiotroph"] } },
      { op: "defense", value: 1 },
      { op: "hormone", value: "SA" }
    ],
    synergy: [
      { when: [{ if: "ownHormone", value: "JA" }], mode: "multiply", factor: 0.5 }
    ],
    text: {
      basic: "自分の病害スロットの活物寄生性ユニットの影響−2、半活物寄生性ユニットの影響−1。防御レベル+1。SAの状態になる（JA系カードが弱まる）。",
      synergy: "【相殺】自分がJAの状態なら、効果の数値が半分（SA/JAの拮抗）。"
    },
    flavor: "生きた細胞に寄生する相手に効く防御の合図。",
    study: "サリチル酸（SA）は、活物寄生性や半活物寄生性の病原菌に対する防御で中心的に働く植物ホルモンです。SAが蓄積すると転写共役因子NPR1などを介してPRタンパク質の遺伝子が誘導されます。感染した葉から全身に抵抗性が広がる全身獲得抵抗性（SAR）にも関わります。SA経路とJA経路は互いに抑え合う（拮抗する）ことが多く、片方が強まるともう片方が弱まります。",
    keywords: ["NPR1", "PRタンパク質", "SAR", "SA/JA拮抗"],
    simplified: "拮抗関係を「次の自分の手番の終わりまで相手側の系統が半分になる」として表現しています。",
    related: ["DEF-007"],
    antagonists: ["DEF-006", "DIS-009"],
    reviewed: false
  },

  // ===== DEF-006 ジャスモン酸シグナル =====
  {
    id: "DEF-006",
    name: "ジャスモン酸／エチレン（JA/ET）シグナル",
    rarity: "common",
    cost: 2,
    type: "defense",
    tags: ["植物ホルモン", "JA"],
    image: "images/cards/DEF-006.webp",
    emoji: "🌿",
    zone: "none",
    target: "none",
    basic: [
      { op: "weakenUnits", value: 2, filter: { lifestyle: ["necrotroph"] } },
      { op: "defense", value: 1 },
      { op: "hormone", value: "JA" }
    ],
    synergy: [
      { when: [{ if: "ownPlant", value: "tomato" }], mode: "multiply", factor: 2 },
      { when: [{ if: "ownHormone", value: "SA" }], mode: "multiply", factor: 0.5 },
      { when: [{ if: "ownField", id: "SYM-004" }], mode: "add", effects: [{ op: "defense", value: 1 }] }
    ],
    text: {
      basic: "自分の病害スロットの殺生性ユニットの影響−2。防御レベル+1。JAの状態になる（SA系カードが弱まる）。",
      synergy: "トマトなら効果の数値が2倍（システミン）。【相殺】SAの状態なら半分。自陣に「PGPB」があれば防御レベル+1（誘導全身抵抗性）。"
    },
    flavor: "細胞を殺して食べる相手に効く防御の合図。",
    study: "ジャスモン酸（JA）とエチレン（ET）は、殺生性の病原菌や咀嚼性の害虫に対する防御で中心的に働く植物ホルモンです。傷害や感染でJAが作られると、防御タンパク質や二次代謝産物の遺伝子が誘導されます。根の有用細菌が引き起こす誘導全身抵抗性（ISR）にも多くの場合JA/ETが関わります。SA経路とは互いに抑え合う関係にあります。",
    keywords: ["JA-Ile", "COI1", "ISR", "SA/JA拮抗"],
    simplified: "JAとETの働きを1枚にまとめています。",
    related: ["SYM-004"],
    antagonists: ["DEF-005"],
    reviewed: false
  },

  // ===== DEF-007 過敏感反応 =====
  {
    id: "DEF-007",
    name: "過敏感反応（HR）",
    rarity: "rare",
    cost: 2,
    type: "defense",
    tags: ["細胞死", "ETI"],
    image: "images/cards/DEF-007.webp",
    emoji: "💥",
    zone: "none",
    target: "unitOnMe",
    basic: [
      { op: "hr", selfDamage: 2, lockTurns: 2 }
    ],
    synergy: [
      { when: [{ if: "ownHormone", value: "SA" }], mode: "add", effects: [{ op: "defense", value: 1 }] }
    ],
    text: {
      basic: "自分の病害スロットのユニット1体を取り除く。代償として自分のHP−2、自陣スロット1枠が2ターン使えない。殺生性には逆効果（取り除けず影響+1）。",
      synergy: "自分がSAの状態なら防御レベル+1。"
    },
    flavor: "感染した細胞ごと自ら死んで、病原菌を閉じ込める。",
    study: "過敏感反応（HR）は、感染した部位の細胞がすばやく自ら死ぬことで病原菌の広がりを食い止める反応で、ETIに伴って起こることが多いです。生きた細胞から栄養を取る活物寄生性の病原菌には非常に有効です。一方、細胞を殺して栄養を得る殺生性の病原菌（灰色かび病菌など）は、細胞死をむしろ利用できるため、HRがかえって感染を助けることがあると報告されています。",
    keywords: ["プログラム細胞死", "ETI", "活性酸素", "局部病斑"],
    simplified: "自分の組織を失う代償を「HP−2と自陣スロットの使用不可」で表しています。",
    related: ["DEF-005", "DEF-003"],
    antagonists: ["DIS-009"],
    reviewed: false
  },

  /* ------------------------------------------------------------------
   * 共生・拮抗微生物（symbiont）
   * ------------------------------------------------------------------ */

  // ===== SYM-001 アーバスキュラー菌根菌 =====
  {
    id: "SYM-001",
    name: "アーバスキュラー菌根菌",
    rarity: "common",
    cost: 2,
    type: "symbiont",
    tags: ["糸状菌", "共生", "リン供給"],
    image: "images/cards/SYM-001.webp",
    emoji: "🍄",
    zone: "field",
    target: "none",
    basic: [ { op: "heal", value: 2 } ],
    everyEnd: [ { op: "heal", value: 1 } ],
    synergy: [
      { when: [{ if: "ownField", id: "SYM-002" }], mode: "multiply", factor: 2, appliesTo: ["play", "end"] },
      { when: [{ if: "ownPlant", value: "cabbage" }], mode: "multiply", factor: 0, appliesTo: ["play", "end"] },
      { when: [{ if: "ownPlant", value: "rice" }], mode: "multiply", factor: 0.5, appliesTo: ["play", "end"] }
    ],
    text: {
      basic: "自陣に置く。HP+2。自陣にある間、自分のエンドごとにHP+1（リンの供給）。",
      synergy: "自陣に「リン酸可溶化細菌」があれば回復量2倍。【相殺】キャベツには無効、イネでは半分。"
    },
    flavor: "根の中に樹枝状体を作り、リンを届ける。",
    study: "アーバスキュラー菌根菌（グロムス菌門）は、陸上植物の多く（7〜8割程度とされる）の根に共生する糸状菌です。根の皮層細胞の中に樹枝状体（アーバスキュール）を作り、土壌から集めたリンなどの養分を植物に渡し、代わりに光合成産物の糖や脂質を受け取ります。アブラナ科など一部の植物は菌根を作りません。また、湛水された水田では菌根菌の感染が少なくなります。",
    keywords: ["樹枝状体", "グロムス菌門", "リン酸", "共生"],
    simplified: "",
    related: ["SYM-002"],
    antagonists: [],
    reviewed: false
  },

  // ===== SYM-002 リン酸可溶化細菌 =====
  {
    id: "SYM-002",
    name: "リン酸可溶化細菌",
    rarity: "common",
    cost: 1,
    type: "symbiont",
    tags: ["細菌", "根圏", "リン供給"],
    image: "images/cards/SYM-002.webp",
    emoji: "🧪",
    zone: "field",
    target: "none",
    basic: [ { op: "heal", value: 1 }, { op: "cost", value: 1 } ],
    synergy: [
      { when: [{ if: "ownField", id: "SYM-001" }], mode: "add", effects: [{ op: "heal", value: 1 }] }
    ],
    text: {
      basic: "自陣に置く。HP+1、このターンのコスト+1。",
      synergy: "自陣に「アーバスキュラー菌根菌」があればさらにHP+1（菌根菌の回復も2倍になる）。"
    },
    flavor: "土に固定されたリンを溶かして使えるようにする。",
    study: "土壌中のリンの多くは、カルシウムや鉄、アルミニウムと結合して植物が吸収しにくい形になっています。リン酸可溶化細菌は有機酸を分泌したりリン酸分解酵素を出したりして、こうしたリンを植物が使える形に変えます。シュードモナス属やバチルス属などが知られ、菌根菌と組み合わせると植物のリン吸収がより高まることが報告されています。",
    keywords: ["有機酸", "ホスファターゼ", "根圏", "バイオ肥料"],
    simplified: "",
    related: ["SYM-001"],
    antagonists: [],
    reviewed: false
  },

  // ===== SYM-003 根粒菌 =====
  {
    id: "SYM-003",
    name: "根粒菌（Rhizobium）",
    rarity: "common",
    cost: 2,
    type: "symbiont",
    tags: ["細菌", "グラム陰性", "共生", "窒素固定"],
    image: "images/cards/SYM-003.webp",
    emoji: "🫘",
    zone: "field",
    target: "none",
    basic: [ { op: "heal", value: 1 }, { op: "hpDown", value: 1, to: "grapeOwners" } ],
    everyEnd: [ { op: "hpDown", value: 1, to: "grapeOwners" } ],
    synergy: [
      { when: [{ if: "ownDiscard", id: "FER-003" }], mode: "add", effects: [{ op: "heal", value: 1 }] }
    ],
    text: {
      basic: "自陣に置く。HP+1（窒素固定）。特殊：使ったときと、自陣にある間の自分のエンドごとに、植物がブドウのプレイヤー全員（自分も含む）のHP−1。",
      synergy: "自分の捨て札に「マメ科緑肥」があればHP+1。自陣にあると「マメ科緑肥」の回復量が2倍。"
    },
    flavor: "マメ科の根に根粒を作り、空気の窒素を固定する。",
    study: "根粒菌はマメ科植物の根に根粒を作って共生し、空気中の窒素をアンモニアに変える（窒素固定）グラム陰性細菌です。植物が出すフラボノイドを感知すると、根粒菌はNod因子というシグナルを出して根粒の形成を促します。根粒の中では酵素ニトロゲナーゼが働き、レグヘモグロビンが酸素濃度を調節します。トマト・キャベツ・イネ・ブドウはマメ科ではないため根粒はできず、マメ科緑肥を通して土壌に窒素を補うことになります。なお、ブドウに根頭がんしゅ病を起こすのは近縁のAllorhizobium vitis（旧名 Agrobacterium vitis／Rhizobium vitis）で、根粒を作る根粒菌とは別の種です。",
    keywords: ["窒素固定", "根粒", "Nod因子", "ニトロゲナーゼ", "根頭がんしゅ病"],
    simplified: "ブドウ根頭がんしゅ病菌（Allorhizobium vitis）は根粒菌とは別の種ですが、ゲームでは近縁のRhizobium属の仲間として1枚にまとめ、「ブドウのHPが下がる」特殊効果で表しています。",
    related: ["FER-003"],
    antagonists: ["SYM-005"],
    reviewed: false
  },

  // ===== SYM-004 PGPB =====
  {
    id: "SYM-004",
    name: "PGPB（植物成長促進細菌）",
    rarity: "common",
    cost: 2,
    type: "symbiont",
    tags: ["細菌", "グラム陰性", "根圏", "ISR"],
    image: "images/cards/SYM-004.webp",
    emoji: "🌱",
    zone: "field",
    target: "none",
    basic: [ { op: "defense", value: 2 } ],
    synergy: [
      { when: [{ if: "anyField", id: "SYM-005" }], mode: "multiply", factor: 0.5 }
    ],
    text: {
      basic: "自陣に置く。防御レベル+2（誘導全身抵抗性）。",
      synergy: "【相殺】どちらかの自陣に「捕食性細菌」があれば効果が半分。"
    },
    flavor: "根にすみつき、植物の防御を呼び覚ます。",
    study: "植物成長促進細菌（PGPB／PGPR）は根の周り（根圏）にすみ、植物ホルモンの生産や養分の可溶化、病原菌との競合などで植物の生育を助ける細菌です。一部の蛍光性シュードモナス属菌やバチルス属菌は、葉など離れた部位にも抵抗性を高める誘導全身抵抗性（ISR）を起こします。ISRは病原菌に直接作用せず、植物の防御を「準備状態（プライミング）」にすることが特徴です。",
    keywords: ["PGPR", "ISR", "プライミング", "根圏"],
    simplified: "PGPBにはグラム陽性菌も含まれますが、ゲームではグラム陰性の蛍光性シュードモナス属菌をモデルにしています。",
    related: ["DEF-006"],
    antagonists: ["SYM-005"],
    reviewed: false
  },

  // ===== SYM-005 捕食性細菌 =====
  {
    id: "SYM-005",
    name: "捕食性細菌（Bdellovibrio）",
    rarity: "rare",
    cost: 2,
    type: "symbiont",
    tags: ["細菌", "グラム陰性", "捕食"],
    image: "images/cards/SYM-005.webp",
    emoji: "🦠",
    zone: "field",
    target: "none",
    basic: [
      { op: "weakenUnits", value: 2, filter: { tags: ["グラム陰性"] } },
      { op: "removeOwnField", ids: ["SYM-004"] }
    ],
    synergy: [
      { when: [{ if: "ownField", id: "SYM-006" }], mode: "add", effects: [{ op: "weakenUnits", value: 1, filter: { tags: ["グラム陰性"] } }] }
    ],
    text: {
      basic: "自陣に置く。自分の病害スロットのグラム陰性ユニットの影響−2。両刃：自分の自陣の「PGPB」も食べてしまう（取り除く）。",
      synergy: "自陣に「クオラムクエンチング菌」があれば、グラム陰性ユニットの影響をさらに−1。"
    },
    flavor: "ほかの細菌の中に入りこんで食べる小さな捕食者。",
    study: "ブデロビブリオ（Bdellovibrio bacteriovorus）は、ほかのグラム陰性細菌を捕食する小型の細菌です。獲物の細胞の外膜と細胞壁の間（ペリプラズム）に入り込み、中で増殖してから獲物を壊して出てきます。植物病原細菌の生物防除への利用が研究されていますが、獲物を選ばないため、有用なグラム陰性細菌も攻撃してしまう可能性があります。",
    keywords: ["捕食性細菌", "ペリプラズム", "生物防除"],
    simplified: "",
    related: ["SYM-006"],
    antagonists: ["SYM-004", "SYM-003"],
    reviewed: false
  },

  // ===== SYM-006 クオラムクエンチング菌 =====
  {
    id: "SYM-006",
    name: "クオラムクエンチング菌",
    rarity: "rare",
    cost: 2,
    type: "symbiont",
    tags: ["細菌", "QS阻害"],
    image: "images/cards/SYM-006.webp",
    emoji: "🔇",
    zone: "field",
    target: "none",
    basic: [ { op: "qs", value: -3, to: "opp" } ],
    everyEnd: [ { op: "qs", value: -1, to: "opp" } ],
    synergy: [
      { when: [{ if: "qs", who: "opp", min: 6 }], mode: "add", effects: [{ op: "weakenUnits", value: 1, filter: { tags: ["グラム陰性"] } }] }
    ],
    text: {
      basic: "自陣に置く。相手のQS−3。自陣にある間、自分のエンドごとに相手のQS−1。",
      synergy: "相手のQSが6以上なら、自分の病害スロットのグラム陰性ユニットの影響−1。"
    },
    flavor: "細菌どうしの「合図」を分解して黙らせる。",
    study: "クオラムセンシング（QS）は、細菌がシグナル分子の濃度で仲間の密度を感知し、一定以上になると病原性因子などの遺伝子をまとめて働かせるしくみです。クオラムクエンチングは、このシグナル分子を分解したり働きを妨げたりしてQSを止めることです。例えばバチルス属菌のAHLラクトナーゼ（AiiA）はAHL型のシグナルを分解し、軟腐病菌の病原性を弱めることが知られています。",
    keywords: ["AHL", "AiiA", "クオラムクエンチング", "生物防除"],
    simplified: "実際にはQSのシグナル分子は菌によって異なり（AHL、DSF、3-OH PAMEなど）、1種類の分解酵素がすべてに効くわけではありません。",
    related: ["SYM-005"],
    antagonists: ["MET-001", "DIS-002"],
    reviewed: false
  },

  /* ------------------------------------------------------------------
   * 分泌物質／代謝産物カード（metabolite）
   * ------------------------------------------------------------------ */

  // ===== MET-001 細胞壁分解酵素 =====
  {
    id: "MET-001",
    name: "細胞壁分解酵素",
    rarity: "common",
    cost: 1,
    type: "metabolite",
    tags: ["分泌物質", "酵素"],
    image: "images/cards/MET-001.webp",
    emoji: "✂️",
    zone: "none",
    target: "myUnitOnOpp",
    basic: [ { op: "unitPower", value: 1, unit: "target" } ],
    synergy: [
      { when: [{ if: "qs", who: "self", min: 6 }], mode: "multiply", factor: 2 },
      { when: [{ if: "targetIs", id: "DIS-012" }], mode: "add", effects: [{ op: "unitPower", value: 2, unit: "target" }] }
    ],
    text: {
      basic: "自分が送り込んだユニット1体の影響+1。",
      synergy: "QS発動中（自分のQSが6以上）なら+2。対象が「軟腐病菌」ならさらに影響+2（軟腐病菌はこの酵素を大量に分泌する）。"
    },
    flavor: "ペクチンやセルロースを分解して侵入路を開く。",
    study: "多くの病原菌は、ペクチナーゼやセルラーゼ、キシラナーゼなどの細胞壁分解酵素を分泌し、植物の細胞壁を壊して侵入したり栄養を得たりします。軟腐病菌や黒腐病菌などでは、これらの酵素の生産がクオラムセンシングで調節され、菌の密度が十分に高まってから一斉に分泌されます。分解された細胞壁の断片は、植物にとっては危険を知らせる信号（DAMP）にもなります。",
    keywords: ["ペクチナーゼ", "セルラーゼ", "DAMP", "クオラムセンシング"],
    simplified: "",
    related: ["DIS-012", "DIS-003", "DIS-002"],
    antagonists: ["SYM-006"],
    reviewed: false
  },


  // ===== MET-002 エフェクター AvrPto =====
  {
    id: "MET-002",
    name: "エフェクター AvrPto",
    rarity: "common",
    cost: 1,
    type: "metabolite",
    tags: ["分泌物質", "エフェクター"],
    image: "images/cards/MET-002.webp",
    emoji: "💉",
    zone: "none",
    target: "myUnitOnOpp",
    basic: [
      { op: "attachEffector", id: "AvrPto" },
      { op: "disablePRR", turns: 2, to: "opp" },
      { op: "defense", value: -1, to: "opp" }
    ],
    synergy: [
      { when: [{ if: "targetIs", id: "DIS-001" }], mode: "add", effects: [{ op: "unitPower", value: 1, unit: "target" }] },
      { when: [{ if: "oppHasRgene" }], mode: "add", effects: [{ op: "draw", value: 1 }] }
    ],
    text: {
      basic: "自分が送り込んだユニット1体にAvrPtoを持たせる（PTIを受けなくなる）。相手のPRR受容体を2手番のあいだ無効にし、相手の防御レベル−1。※相手の自陣にR遺伝子Ptoがあると、代わりにETIが発動して大きく弱まる。",
      synergy: "対象が「トマト斑葉細菌病菌」なら影響+1。相手の自陣にR遺伝子があれば1枚引く（危険を承知で踏み込む）。"
    },
    flavor: "受容体のキナーゼをふさいで警報を止める。",
    study: "AvrPtoは斑葉細菌病菌がIII型分泌装置で植物細胞に注入するエフェクターです。FLS2などのパターン認識受容体のキナーゼ部分に結合して働きを妨げ、PTIを抑え込みます。ところが、トマトの抵抗性遺伝子Ptoを持つ品種ではAvrPtoが認識され、強い防御反応（ETI）が起こります。病原菌にとってエフェクターは武器にも弱点にもなるという、ジグザグモデルの要点を示す例です。",
    keywords: ["III型分泌装置", "AvrPto", "PTI抑制", "ETI"],
    simplified: "実際の病原菌は多数のエフェクターを同時に注入しますが、ゲームでは1枚のカードで代表させています。",
    related: ["DIS-001", "MET-004"],
    antagonists: ["DEF-003"],
    reviewed: false
  },

  // ===== MET-003 エフェクター AVR-Pita =====
  {
    id: "MET-003",
    name: "エフェクター AVR-Pita",
    rarity: "common",
    cost: 1,
    type: "metabolite",
    tags: ["分泌物質", "エフェクター"],
    image: "images/cards/MET-003.webp",
    emoji: "💉",
    zone: "none",
    target: "myUnitOnOpp",
    basic: [
      { op: "attachEffector", id: "AVR-Pita" },
      { op: "disablePRR", turns: 2, to: "opp" },
      { op: "defense", value: -1, to: "opp" }
    ],
    synergy: [
      { when: [{ if: "targetIs", id: "DIS-005" }], mode: "add", effects: [{ op: "unitPower", value: 1, unit: "target" }] },
      { when: [{ if: "oppHasRgene" }], mode: "add", effects: [{ op: "draw", value: 1 }] }
    ],
    text: {
      basic: "自分が送り込んだユニット1体にAVR-Pitaを持たせる（PTIを受けなくなる）。相手のPRR受容体を2手番のあいだ無効にし、相手の防御レベル−1。※相手の自陣にR遺伝子Pi-taがあると、代わりにETIが発動して大きく弱まる。",
      synergy: "対象が「いもち病菌」なら影響+1。相手の自陣にR遺伝子があれば1枚引く。"
    },
    flavor: "イネの細胞に送り込まれるいもち病菌の分子。",
    study: "AVR-Pitaはいもち病菌が感染の際にイネの細胞へ送り込むエフェクターで、金属プロテアーゼに似た構造を持ちます。イネの抵抗性遺伝子Pi-taの産物に認識されるとETIが起こり、感染が止まります。野外の菌群では、この遺伝子の変異や欠失、転移因子の挿入によって認識を逃れる系統が現れることが報告されています。そのため抵抗性品種が数年で効かなくなることがあり、品種の使い分けが課題になります。",
    keywords: ["AVR-Pita", "Pi-ta", "認識の回避", "レース"],
    simplified: "",
    related: ["DIS-005", "MET-004"],
    antagonists: ["DEF-004"],
    reviewed: false
  },

  // ===== MET-004 エフェクター変異 =====
  {
    id: "MET-004",
    name: "エフェクター変異",
    rarity: "rare",
    cost: 1,
    type: "metabolite",
    tags: ["分泌物質", "エフェクター", "変異"],
    image: "images/cards/MET-004.webp",
    emoji: "🧬",
    zone: "none",
    target: "myUnitOnOpp",
    basic: [
      { op: "mutateEffector" }
    ],
    synergy: [
      { when: [{ if: "oppHasRgene" }], mode: "add", effects: [{ op: "unitPower", value: 1, unit: "target" }] }
    ],
    text: {
      basic: "自分が送り込んだユニット1体のエフェクターを変異させる。そのユニットはR遺伝子に認識されなくなり、ETIを受けない（PTIも受けない）。",
      synergy: "相手の自陣にR遺伝子があれば、そのユニットの影響+1（抵抗性の打破）。"
    },
    flavor: "見つかる部分を捨てて、見張りをすり抜ける。",
    study: "エフェクターは病原菌にとって侵入の武器ですが、R遺伝子に認識されると強い防御を招く弱点にもなります。そのため野外では、エフェクター遺伝子に変異が入ったり失われたりして認識を逃れる系統が選ばれていきます。いもち病菌のAVR-Pitaや斑葉細菌病菌のエフェクターでそうした例が報告されています。病原菌と植物が互いに作用し合いながら変化していく、共進化の一場面といえます。",
    keywords: ["抵抗性の打破", "共進化", "レースの変化", "ジグザグモデル"],
    simplified: "実際の変異は偶然に起こり、菌の集団の中で広がっていきますが、ゲームでは狙って使えるカードにしています。",
    related: ["MET-002", "MET-003"],
    antagonists: ["DEF-003", "DEF-004"],
    reviewed: false
  },

  // ===== MET-005 バイオフィルム形成 =====
  {
    id: "MET-005",
    name: "バイオフィルム形成",
    rarity: "common",
    cost: 2,
    type: "metabolite",
    tags: ["分泌物質", "多糖", "QS"],
    image: "images/cards/MET-005.webp",
    emoji: "🧫",
    zone: "none",
    target: "myUnitOnOpp",
    basic: [
      { op: "unitPower", value: 1, unit: "target" },
      { op: "qs", value: 2, to: "self" }
    ],
    synergy: [
      { when: [{ if: "qs", who: "self", min: 6 }], mode: "multiply", factor: 2 }
    ],
    text: {
      basic: "自分が送り込んだユニット1体の影響+1、自分のQS+2。",
      synergy: "QS発動中（自分のQSが6以上）なら数値が2倍（影響+2、QS+4）。"
    },
    flavor: "多糖の膜にこもって身を守り、密度を上げる。",
    study: "多くの細菌は菌体外多糖などからなる粘り気のある膜（バイオフィルム）を作り、その中で集団として生活します。膜の中では薬剤や乾燥、植物の防御物質が届きにくくなり、菌は生き残りやすくなります。バイオフィルムの形成はクオラムセンシングによって調節され、菌の密度が高まると一斉に進みます。導管に感染する青枯病菌などでは、増えた菌体と多糖が水の通り道をふさぐことが萎れの原因になります。",
    keywords: ["菌体外多糖", "バイオフィルム", "クオラムセンシング", "導管閉塞"],
    simplified: "",
    related: ["DIS-002", "MET-001"],
    antagonists: ["SYM-006"],
    reviewed: false
  },

  /* ------------------------------------------------------------------
   * 天候カード（environment）
   * ------------------------------------------------------------------ */

  // ===== ENV-001 天候の変化 =====
  {
    id: "ENV-001",
    name: "天候の変化",
    rarity: "common",
    cost: 1,
    type: "environment",
    tags: ["天候"],
    image: "images/cards/ENV-001.webp",
    emoji: "🌤️",
    zone: "none",
    target: "weather",
    basic: [ { op: "setWeather" } ],
    synergy: [
      { when: [{ if: "selfDiseaseHas", tags: ["糸状菌"] }], mode: "add", effects: [{ op: "draw", value: 1 }] }
    ],
    text: {
      basic: "天候を好きなものに変える（晴天・高温多湿・長雨・乾燥）。変えた天候は2ターン続く。",
      synergy: "自分の病害スロットに糸状菌のユニットがいれば1枚引く（天気を読んで防除を考える）。"
    },
    flavor: "天気が変われば、有利な菌も変わる。",
    study: "病気が起こるには、病原体・宿主・環境の3つの条件がそろう必要があり、これを病三角形（disease triangle）と呼びます。同じ病原菌と品種の組み合わせでも、気温や葉の濡れの長さによって発病の程度は大きく変わります。そのため栽培では、換気や排水、灌水の仕方、株間の確保などで環境を病原菌に不利な方向へ動かすことが基本になります。発生予察（病害の発生予報）は、気象データから感染の起こりやすさを予測して防除の時期を決める技術です。",
    keywords: ["病三角形", "葉の濡れ時間", "発生予察", "環境制御"],
    simplified: "実際には人が天候そのものを変えることはできません。施設での換気や灌水による環境制御をカードとして表しています。",
    related: ["DIS-005", "DIS-007"],
    antagonists: [],
    reviewed: false
  },

  /* ------------------------------------------------------------------
   * 肥料カード（fertilizer）
   * ------------------------------------------------------------------ */

  // ===== FER-001 窒素肥料 =====
  {
    id: "FER-001",
    name: "窒素肥料",
    rarity: "common",
    cost: 1,
    type: "fertilizer",
    tags: ["肥料", "窒素"],
    image: "images/cards/FER-001.webp",
    emoji: "💠",
    zone: "none",
    target: "none",
    basic: [
      { op: "heal", value: 4 },
      { op: "status", key: "nitrogen" }
    ],
    synergy: [
      { when: [{ if: "ownField", id: "SYM-001" }], mode: "add", effects: [{ op: "heal", value: 1 }] }
    ],
    text: {
      basic: "HP+4。ただし窒素過多の状態になり、相手の次の2回のエンドまで、自分の植物に入っているユニットの影響+1。",
      synergy: "自陣に「アーバスキュラー菌根菌」があればHP+1（養分の吸収が良くなる）。"
    },
    flavor: "よく育つが、軟弱に育てば病気も増える。",
    study: "窒素は植物の生育に欠かせない養分で、不足すると生育が悪くなります。一方で与えすぎると、細胞壁が薄く水分の多い軟弱な組織になり、葉が茂って株元の風通しも悪くなります。その結果、いもち病や灰色かび病などが増えやすくなることが知られています。適量を分けて与える施肥管理は、収量と病害の両面から大切な技術です。",
    keywords: ["窒素過多", "軟弱徒長", "施肥管理", "いもち病"],
    simplified: "窒素肥料の効果が1〜2ターンで現れるのは、ゲーム上の単純化です。",
    related: ["SYM-001", "DIS-005"],
    antagonists: [],
    reviewed: false
  },

  // ===== FER-002 カルシウム資材 =====
  {
    id: "FER-002",
    name: "カルシウム資材（石灰）",
    rarity: "common",
    cost: 1,
    type: "fertilizer",
    tags: ["肥料", "カルシウム", "細胞壁"],
    image: "images/cards/FER-002.webp",
    emoji: "🧱",
    zone: "none",
    target: "none",
    basic: [
      { op: "defense", value: 1 },
      { op: "weakenUnits", value: 1, filter: { soilborne: true } }
    ],
    synergy: [
      { when: [{ if: "selfDiseaseHas", ids: ["DIS-004"] }], mode: "add", effects: [{ op: "weakenUnits", value: 1, filter: { ids: ["DIS-004"] } }] }
    ],
    text: {
      basic: "防御レベル+1。自分の病害スロットの土壌伝染性ユニットの影響−1。",
      synergy: "自分の病害スロットに「根こぶ病菌」がいれば、その影響をさらに−1（土壌pHの矯正）。"
    },
    flavor: "細胞壁をつなぎ、土の酸性をやわらげる。",
    study: "カルシウムは細胞壁のペクチンどうしを架橋して組織を丈夫にし、細胞壁分解酵素による分解を受けにくくします。不足するとトマトの尻腐れ果やハクサイの芯腐れなどの生理障害が出ることもあります。石灰資材は土壌の酸性を矯正する働きもあり、酸性土壌で発生しやすい根こぶ病の対策として、pHを上げる管理が行われます。ただし入れすぎると微量要素の吸収が悪くなるため、土壌診断にもとづく施用が基本です。",
    keywords: ["ペクチン架橋", "土壌pH", "尻腐れ果", "土壌診断"],
    simplified: "石灰の施用によるpH矯正は本来ゆっくり効きますが、ゲームでは即効のカードにしています。",
    related: ["DIS-004"],
    antagonists: [],
    reviewed: false
  },

  // ===== FER-003 マメ科緑肥 =====
  {
    id: "FER-003",
    name: "マメ科緑肥",
    rarity: "common",
    cost: 2,
    type: "fertilizer",
    tags: ["肥料", "緑肥", "マメ科"],
    image: "images/cards/FER-003.webp",
    emoji: "🌻",
    zone: "none",
    target: "none",
    basic: [ { op: "heal", value: 3 } ],
    synergy: [
      { when: [{ if: "ownField", id: "SYM-003" }], mode: "multiply", factor: 2 }
    ],
    text: {
      basic: "HP+3（すき込んだ有機物と窒素の供給）。",
      synergy: "自陣に「根粒菌」があれば回復量2倍（根粒菌と組んで窒素を固定する）。"
    },
    flavor: "マメ科を育ててすき込み、土に窒素を残す。",
    study: "緑肥は、作物を栽培しない時期に植物を育てて土にすき込み、土壌の有機物や養分を補う方法です。ヘアリーベッチやクロタラリアなどのマメ科緑肥は根粒菌と共生して空気中の窒素を固定するため、窒素の供給源になります。有機物が増えることで土の団粒構造や保水性、微生物の多様性も改善されます。一部の緑肥作物には、土壌中の有害な線虫を減らす働きが報告されているものもあります。",
    keywords: ["緑肥", "窒素固定", "団粒構造", "輪作体系"],
    simplified: "緑肥の効果は本来1作以上かけて現れますが、ゲームでは即効のカードにしています。",
    related: ["SYM-003"],
    antagonists: [],
    reviewed: false
  },

  /* ------------------------------------------------------------------
   * 農家カード（farmer）
   * ------------------------------------------------------------------ */

  // ===== FRM-001 輪作・深耕 =====
  {
    id: "FRM-001",
    name: "輪作・深耕",
    rarity: "common",
    cost: 2,
    type: "farmer",
    tags: ["耕種的防除", "土壌"],
    image: "images/cards/FRM-001.webp",
    emoji: "🚜",
    zone: "none",
    target: "none",
    basic: [
      { op: "weakenUnits", value: 3, filter: { soilborne: true } },
      { op: "heal", value: 1 }
    ],
    synergy: [
      { when: [{ if: "ownField", id: "SYM-002" }], mode: "add", effects: [{ op: "heal", value: 1 }] }
    ],
    text: {
      basic: "自分の病害スロットの土壌伝染性ユニットの影響−3。HP+1。",
      synergy: "自陣に「リン酸可溶化細菌」があればHP+1。"
    },
    flavor: "同じ畑で同じ作物を続けないことが一番の対策。",
    study: "同じ科の作物を続けて作ると、その作物を宿主とする病原菌や線虫が土壌中にたまり、連作障害が起こります。宿主にならない作物を組み合わせた輪作は、土壌伝染性の病害を減らす最も基本的な方法です。深耕は作土を深くして排水や根の張りを改善し、残さを土中に埋めて分解を促します。ただし根こぶ病菌の休眠胞子のように土壌中で非常に長く生き残る病原体には、輪作だけでは効果が限られます。",
    keywords: ["連作障害", "輪作", "深耕", "耕種的防除"],
    simplified: "輪作は作付けの計画で行うものですが、ゲームでは試合中に使えるカードにしています。",
    related: ["SYM-002"],
    antagonists: ["DIS-002", "DIS-004"],
    reviewed: false
  },

  // ===== FRM-002 防除（殺菌剤散布） =====
  {
    id: "FRM-002",
    name: "防除（殺菌剤散布）",
    rarity: "rare",
    cost: 3,
    type: "farmer",
    tags: ["化学的防除", "薬剤"],
    image: "images/cards/FRM-002.webp",
    emoji: "🧴",
    zone: "none",
    target: "none",
    basic: [
      { op: "weakenUnits", value: 3, filter: {} }
    ],
    synergy: [
      { when: [{ if: "weather", values: ["rain"] }], mode: "multiply", factor: 0.5 },
      { when: [{ if: "selfDiseaseHas", ids: ["SPC-002"] }], mode: "multiply", factor: 0.5 }
    ],
    text: {
      basic: "自分の病害スロットのすべてのユニットの影響−3。",
      synergy: "【相殺】天候が長雨なら効果が半分（薬剤が流される）。自分の病害スロットに耐性株がいる場合も半分。"
    },
    flavor: "効くうちに、作用の違う薬を使い分ける。",
    study: "殺菌剤は発病を抑える有力な手段ですが、同じ作用点の薬剤を繰り返し使うと、その薬が効かない耐性菌が集団の中で増えていきます。そのため作用機構の異なる薬剤をローテーションで使い、散布回数を必要最小限にすることが推奨されます。雨が降ると葉の表面の薬剤が流されて効果が落ちるため、散布の時期は天候を見て決めます。耕種的防除や生物的防除と組み合わせる総合的病害虫管理（IPM）の考え方が基本になります。",
    keywords: ["薬剤耐性", "ローテーション散布", "IPM", "作用機構"],
    simplified: "薬剤の種類や対象病害の違いは省略し、1枚にまとめています。実際の薬剤は登録された作物・病害にのみ使用できます。",
    related: ["FRM-001"],
    antagonists: ["SPC-002"],
    reviewed: false
  },

  /* ------------------------------------------------------------------
   * 特殊カード（special）
   * ------------------------------------------------------------------ */

  // ===== SPC-001 抗菌作用（トラップ） =====
  {
    id: "SPC-001",
    name: "抗菌作用（ファイトアレキシン）",
    rarity: "common",
    cost: 2,
    type: "special",
    tags: ["トラップ", "二次代謝産物", "抗菌"],
    image: "images/cards/SPC-001.webp",
    emoji: "🪤",
    zone: "trap",
    target: "none",
    basic: [],
    synergy: [
      { when: [{ if: "ownPlant", value: "grape" }], mode: "add", appliesTo: ["trigger"], effects: [{ op: "defense", value: 1 }] },
      { when: [{ if: "ownPlant", value: "cabbage" }], mode: "add", appliesTo: ["trigger"], effects: [{ op: "defense", value: 1 }] }
    ],
    text: {
      basic: "トラップ枠に伏せる。相手が次に微生物カード（病害要因・共生微生物）を出したとき自動で発動し、その効果を打ち消す。ただし「耐性株」の効果を受けたカードは打ち消せない。",
      synergy: "自分の植物がブドウ（レスベラトロール）またはキャベツ（グルコシノレート）なら、発動時に防御レベル+1。"
    },
    flavor: "感染を感じ取って作られる、植物自身の抗菌物質。",
    study: "ファイトアレキシンは、感染や傷害などの刺激を受けてから植物が新たに作る抗菌性の二次代謝産物です。ブドウのレスベラトロールなどのスチルベン類、イネのサクラネチンやジテルペン類、マメ科のグリセオリンなどが知られています。もともと植物に含まれていて感染で増えない物質（ファイトアンティシピン）とは区別されます。病原菌の側は、これらを分解する酵素や排出ポンプで解毒するしくみを持つものがあります。",
    keywords: ["ファイトアレキシン", "レスベラトロール", "サクラネチン", "二次代謝"],
    simplified: "「相手のカード1枚を打ち消す」という表現は、抗菌物質による感染の阻止をゲーム的に単純化したものです。",
    related: ["SPC-002"],
    antagonists: ["SPC-002"],
    reviewed: false
  },

  // ===== SPC-002 耐性株 =====
  {
    id: "SPC-002",
    name: "耐性株",
    rarity: "rare",
    cost: 1,
    type: "special",
    tags: ["薬剤耐性", "変異"],
    image: "images/cards/SPC-002.webp",
    emoji: "🛠️",
    zone: "none",
    target: "none",
    basic: [ { op: "resistNext" } ],
    synergy: [
      { when: [{ if: "oppTrapSet" }], mode: "add", effects: [{ op: "draw", value: 1 }] }
    ],
    text: {
      basic: "次に自分が出す微生物カードは抗菌作用カード（トラップ）に打ち消されない。そのカードが病害要因なら影響+1。",
      synergy: "相手のトラップ枠にカードが伏せてあれば1枚引く。"
    },
    flavor: "効かない薬のもとで、生き残った菌が増える。",
    study: "殺菌剤や抗菌物質がある環境では、それに耐えられる変異を持つ個体だけが生き残って増え、集団全体が耐性になっていきます。耐性のしくみには、薬剤の作用点となるタンパク質の変異、薬剤を細胞外へ出す排出ポンプ、薬剤を分解する酵素などがあります。ブドウうどんこ病菌など、特定の系統の殺菌剤に対する耐性菌の発生が各地で報告されています。耐性菌を増やさないために、作用機構の異なる薬剤を使い分けることが重要です。",
    keywords: ["薬剤耐性", "排出ポンプ", "作用点の変異", "選択圧"],
    simplified: "耐性の獲得は本来、菌の集団の中で世代を重ねて進みますが、ゲームでは1枚のカードにしています。",
    related: ["DIS-008"],
    antagonists: ["SPC-001", "FRM-002"],
    reviewed: false
  },

  // ===== SPC-003 遺伝子組換え（GM） =====
  {
    id: "SPC-003",
    name: "遺伝子組換え（抵抗性遺伝子の導入）",
    rarity: "superrare",
    cost: 4,
    type: "special",
    tags: ["育種", "GM", "R遺伝子"],
    image: "images/cards/SPC-003.webp",
    emoji: "🧪",
    zone: "field",
    target: "none",
    immune: { prr: "flg22", rgene: "any" },
    basic: [ { op: "gm" } ],
    synergy: [
      { when: [{ if: "selfDiseaseHas", lifestyle: ["biotroph", "hemibiotroph", "necrotroph"] }], mode: "add", effects: [{ op: "defense", value: 1 }] }
    ],
    text: {
      basic: "自陣に置く。flg22を持つユニットの影響を半分にし、どのエフェクターに対してもETIが発動するようになる。代償として、毎ターンのコスト回復が1減る（抵抗性のフィットネスコスト）。",
      synergy: "自分の病害スロットにユニットがいれば防御レベル+1。"
    },
    flavor: "別の植物の受容体を導入して、見張りの目を増やす。",
    study: "遺伝子工学では、ある植物の抵抗性遺伝子や受容体遺伝子を別の種に導入して抵抗性を与える研究が行われています。例えばアブラナ科のEFR受容体をトマトやイネに導入し、細菌の翻訳因子EF-Tuを認識させて広い範囲の細菌病に強くした例が報告されています。一方、防御反応を常に強めると生育や収量が落ちることがあり、これを抵抗性のフィットネスコストと呼びます。遺伝子組換え作物の栽培や流通は国ごとに法律で規制されており、社会的な議論も続いています。",
    keywords: ["EFR", "EF-Tu", "フィットネスコスト", "カルタヘナ法"],
    simplified: "導入する遺伝子の種類や効果は大きく単純化しています。ゲームでは「広く効く受容体＋ETI」として表しています。",
    related: ["DEF-001", "DEF-003", "DEF-004"],
    antagonists: ["MET-004"],
    reviewed: false
  },

  // ===== SPC-004 オートクレーブ =====
  {
    id: "SPC-004",
    name: "オートクレーブ",
    rarity: "superrare",
    cost: 5,
    type: "special",
    tags: ["滅菌", "実験操作"],
    image: "images/cards/SPC-004.webp",
    emoji: "♻️",
    zone: "none",
    target: "none",
    basic: [ { op: "autoclave" } ],
    synergy: [
      { when: [{ if: "qs", who: "opp", min: 6 }], mode: "add", effects: [{ op: "draw", value: 2 }] }
    ],
    text: {
      basic: "1試合に1回だけ使える。両者の自陣スロット・病害スロット・トラップ・継続効果・天候・QSをすべてリセットする（HPはそのまま）。",
      synergy: "相手のQSが6以上なら2枚引く。"
    },
    flavor: "高圧蒸気で、場にいる微生物をすべて消す。",
    study: "オートクレーブは、飽和水蒸気で高温高圧（一般に121℃前後、約2気圧、15〜20分）にして微生物を死滅させる滅菌装置です。耐熱性の高い細菌の胞子まで殺せるため、培地や器具の滅菌に広く使われます。植物病理学の実験では、培地づくりや使用後の培養物の処理に欠かせません。土壌を蒸気で消毒する土壌消毒も、同じ考え方を栽培に応用したものです。",
    keywords: ["滅菌", "121℃", "飽和水蒸気", "土壌消毒"],
    simplified: "実験器具の滅菌装置を、盤面をリセットする効果としてゲーム化したものです。",
    related: [],
    antagonists: [],
    reviewed: false
  },

  /* ------------------------------------------------------------------
   * 追加カード（ジャガイモの病害・QS・付着器・害虫）
   * ------------------------------------------------------------------ */

  // ===== DIS-010 もみ枯細菌病菌 =====
  {
    id: "DIS-010",
    name: "もみ枯細菌病菌（Burkholderia glumae）",
    rarity: "rare",
    cost: 3,
    type: "disease_agent",
    tags: ["細菌", "グラム陰性", "QS", "毒素", "殺生性"],
    image: "images/cards/DIS-010.webp",
    emoji: "🌾",
    zone: "disease",
    target: "none",
    unit: { power: 3, host: ["rice"], lifestyle: "necrotroph", pamp: "flg22", soilborne: false,
            weather: { humid: 1.5, dry: 0.5 } },
    basic: [ { op: "qs", value: 2, to: "self" } ],
    synergy: [
      { when: [{ if: "qs", who: "self", min: 6 }], mode: "add", effects: [{ op: "unitPower", value: 2, unit: "placed" }] }
    ],
    text: {
      basic: "相手の病害スロットに入る。影響3（宿主：イネ）。PAMP：flg22。自分のQS+2。",
      synergy: "QS発動中（自分のQSが6以上）なら、入ったときに影響+2（毒素トキソフラビンの生産が始まる）。"
    },
    flavor: "穂が実らず立ち枯れる。高温の年に多い。",
    study: "イネのもみ枯細菌病と苗立枯細菌病を起こすグラム陰性細菌です。出穂期の高温で発生が多くなり、籾が充実せずに変色して枯れます。クオラムセンシング（TofI/TofR系）で菌の密度を感知し、一定以上になると黄色い毒素トキソフラビンを一斉に作ります。トキソフラビンは活性酸素を発生させて植物の細胞を傷つける主要な病原性因子で、クオラムセンシングを止めると病原性が大きく下がることが知られています。",
    keywords: ["トキソフラビン", "TofI/TofR", "クオラムセンシング", "出穂期の高温"],
    simplified: "毒素の生産がQSで調節される点を「QS発動中に影響+2」として表しています。",
    related: ["MET-005", "PST-001"],
    antagonists: ["SYM-006", "DEF-001"],
    reviewed: false
  },

  // ===== DIS-011 ジャガイモ疫病菌 =====
  {
    id: "DIS-011",
    name: "ジャガイモ疫病菌（Phytophthora infestans）",
    rarity: "rare",
    cost: 3,
    type: "disease_agent",
    tags: ["卵菌", "半活物寄生性", "多犯性"],
    image: "images/cards/DIS-011.webp",
    emoji: "🥔",
    zone: "disease",
    target: "none",
    unit: { power: 4, host: ["potato", "tomato"], lifestyle: "hemibiotroph", pamp: null, soilborne: false,
            weather: { rain: 1.5, humid: 1.5, dry: 0.5 } },
    basic: [],
    synergy: [
      { when: [{ if: "weather", values: ["rain", "humid"] }], mode: "add", effects: [{ op: "unitPower", value: 1, unit: "placed" }] }
    ],
    text: {
      basic: "相手の病害スロットに入る。影響4（宿主：ジャガイモ・トマト）。キチンを持たないため、キチン受容体では認識されない。",
      synergy: "天候が長雨または高温多湿なら、入ったときに影響+1（遊走子が水中を泳ぐ）。"
    },
    flavor: "葉は水浸状に黒変し、裏に白いカビ。歴史を変えた病原体。",
    study: "ジャガイモとトマトの疫病を起こす卵菌で、カビに似ていますが真菌ではなく、褐藻やケイ藻に近いグループに属します。細胞壁の主成分はキチンではなくセルロースやグルカンで、そのためキチンを認識する植物の受容体には見つかりにくい特徴があります。冷涼で多湿な条件が続くと胞子のうから遊走子が放出され、水の膜の中を泳いで気孔などから侵入します。1840年代のアイルランド大飢饉の原因となり、植物病理学という学問が生まれるきっかけになった病原体として知られています。",
    keywords: ["卵菌", "遊走子", "アイルランド大飢饉", "RB/Rpi遺伝子", "レース"],
    simplified: "トマトも宿主ですが、ゲームでは主にジャガイモの病害として扱っています。",
    related: ["ENV-001"],
    antagonists: ["FRM-002", "DEF-005"],
    reviewed: false
  },

  // ===== DIS-012 軟腐病菌 =====
  {
    id: "DIS-012",
    name: "軟腐病菌（Pectobacterium carotovorum）",
    rarity: "common",
    cost: 2,
    type: "disease_agent",
    tags: ["細菌", "グラム陰性", "QS", "土壌伝染", "殺生性"],
    image: "images/cards/DIS-012.webp",
    emoji: "🥬",
    zone: "disease",
    target: "none",
    unit: { power: 3, host: ["potato", "cabbage"], lifestyle: "necrotroph", pamp: "flg22", soilborne: true,
            weather: { humid: 1.5, rain: 1.5, dry: 0.5 } },
    basic: [ { op: "qs", value: 1, to: "self" } ],
    synergy: [
      { when: [{ if: "ownDiscard", id: "MET-001" }], mode: "add", effects: [{ op: "unitPower", value: 2, unit: "placed" }] },
      { when: [{ if: "qs", who: "self", min: 6 }], mode: "add", effects: [{ op: "unitPower", value: 1, unit: "placed" }] }
    ],
    text: {
      basic: "相手の病害スロットに入る。影響3（宿主：ジャガイモ・キャベツ）。PAMP：flg22。自分のQS+1。",
      synergy: "自分の捨て札に「細胞壁分解酵素」があれば影響+2。さらにQS発動中なら影響+1。"
    },
    flavor: "組織がどろどろに溶け、独特の悪臭を放つ。",
    study: "野菜の軟腐病を起こすグラム陰性細菌で、ペクチン酸リアーゼなどの細胞壁分解酵素を大量に分泌して組織を崩壊させます。酵素の生産はAHL型のシグナル分子によるクオラムセンシングで調節され、菌の密度が十分に高まってから一斉に分泌されるため、植物の防御が間に合いません。傷口や水孔から侵入し、高温多湿で急速に進みます。収穫時の傷を減らすこと、風通しと排水をよくすること、菌の密度を下げる輪作などが対策になります。",
    keywords: ["ペクチン酸リアーゼ", "AHL", "クオラムセンシング", "軟腐", "傷口感染"],
    simplified: "宿主域は非常に広い細菌ですが、ゲームではジャガイモとキャベツを宿主としています。",
    related: ["MET-001", "MET-005"],
    antagonists: ["SYM-006", "FER-002"],
    reviewed: false
  },

  // ===== DIS-013 炭疽病菌 =====
  {
    id: "DIS-013",
    name: "炭疽病菌（Colletotrichum）",
    rarity: "common",
    cost: 2,
    type: "disease_agent",
    tags: ["糸状菌", "付着器", "半活物寄生性", "多犯性"],
    image: "images/cards/DIS-013.webp",
    emoji: "🍈",
    zone: "disease",
    target: "none",
    unit: { power: 3, host: ["tomato", "cabbage", "grape", "potato"], lifestyle: "hemibiotroph", pamp: "chitin", soilborne: false,
            weather: { rain: 1.5, humid: 1.5, dry: 0.5 } },
    basic: [],
    synergy: [
      { when: [{ if: "ownDiscard", id: "MET-006" }], mode: "add", effects: [{ op: "unitPower", value: 1, unit: "placed" }] }
    ],
    text: {
      basic: "相手の病害スロットに入る。影響3（宿主：イネ以外の4種）。イネには感染できない。PAMP：キチン。",
      synergy: "自分の捨て札に「付着器」があれば、入ったときに影響+1。"
    },
    flavor: "果実や葉にくぼんだ病斑。黒い粒から胞子があふれる。",
    study: "炭疽病を起こすColletotrichum属の糸状菌で、果樹・野菜・花きなど非常に多くの植物に発生します（動物の炭疽の原因である細菌Bacillus anthracisとは全く別の生物です）。胞子は水に濡れると発芽して付着器を作り、植物の表皮を破って侵入します。侵入後しばらくは生きた細胞から栄養を得て、のちに細胞を殺して広がる半活物寄生性の生活をします。種によって宿主が決まっており、イネに炭疽病を起こす種は知られていません。",
    keywords: ["付着器", "半活物寄生性", "Colletotrichum", "分生子層"],
    simplified: "Colletotrichum属には宿主の異なる多くの種が含まれますが、ゲームでは1枚にまとめています。",
    related: ["MET-006"],
    antagonists: ["DEF-002", "FRM-002"],
    reviewed: false
  },

  // ===== MET-006 付着器 =====
  {
    id: "MET-006",
    name: "付着器（アプレッソリウム）",
    rarity: "common",
    cost: 1,
    type: "metabolite",
    tags: ["侵入構造", "付着器", "糸状菌"],
    image: "images/cards/MET-006.webp",
    emoji: "🔨",
    zone: "none",
    target: "myUnitOnOpp",
    targetFilter: { tags: ["付着器"] },
    basic: [ { op: "unitPower", value: 2, unit: "target" } ],
    synergy: [
      { when: [{ if: "weather", values: ["rain", "humid"] }], mode: "multiply", factor: 2 }
    ],
    text: {
      basic: "自分が送り込んだ「付着器」を持つ糸状菌1体の影響+2。付着器を持つ菌（いもち病菌・炭疽病菌）がいるときだけ使える。",
      synergy: "天候が長雨または高温多湿なら+4（葉が濡れていると胞子が発芽して付着器を作る）。"
    },
    flavor: "細胞内に高い圧力をためて、葉の表皮を突き破る。",
    study: "付着器は、一部の糸状菌が植物の表面に作る侵入専用の構造です。いもち病菌では付着器の中にグリセロールを高濃度に蓄えて強い膨圧（数メガパスカルに達すると報告されています）を生み、その力で侵入菌糸を表皮に突き刺します。壁にはメラニンが沈着して圧力に耐えられるようになっており、メラニン生合成を阻害する薬剤はこのしくみを止めることで防除に使われてきました。付着器の形成には、葉の濡れや表面の硬さ・疎水性といった物理的な手がかりが必要です。",
    keywords: ["膨圧", "メラニン", "侵入菌糸", "MBI-D剤", "葉の濡れ"],
    simplified: "付着器の形成から侵入までを「影響+2」という1つの効果にまとめています。",
    related: ["DIS-005", "DIS-013"],
    antagonists: ["DEF-002"],
    reviewed: false
  },

  // ===== PST-001 イネカメムシ =====
  {
    id: "PST-001",
    name: "イネカメムシ",
    rarity: "common",
    cost: 2,
    type: "pest",
    tags: ["害虫", "吸汁", "斑点米"],
    image: "images/cards/PST-001.webp",
    emoji: "🪲",
    zone: "none",
    target: "none",
    basic: [
      { op: "hpDown", value: 2, to: "opp" },
      { op: "defense", value: -1, to: "opp" }
    ],
    synergy: [
      { when: [{ if: "oppPlant", value: "rice" }], mode: "multiply", factor: 2 }
    ],
    text: {
      basic: "相手のHP−2、相手の防御レベル−1（吸汁して傷をつける）。",
      synergy: "相手の植物がイネなら数値が2倍（HP−4、防御レベル−2）。"
    },
    flavor: "穂を吸って米に斑点を残し、傷口を作る。",
    study: "イネカメムシは出穂期のイネの穂を吸汁する害虫で、吸われた籾は充実せず、斑点米（着色粒）になって米の等級を下げます。カメムシ類の吸汁は籾に小さな傷を残すため、そこから細菌などが侵入しやすくなると考えられています。近年は温暖化や草刈り時期の変化にともない発生が増えた地域があり、畦畔の雑草管理や発生予察にもとづく適期防除が重要になっています。虫害と病害は別の分野ですが、傷口を介して結びつくことがあります。",
    keywords: ["斑点米", "吸汁", "畦畔管理", "発生予察"],
    simplified: "カメムシの吸汁が細菌の侵入口になることを「防御レベル−1」で表しています。特定の病原菌を直接運ぶことを示したものではありません。",
    related: ["DIS-010"],
    antagonists: [],
    reviewed: false
  },

  // ===== FRM-003 土壌消毒 =====
  {
    id: "FRM-003",
    name: "土壌消毒",
    rarity: "rare",
    cost: 3,
    type: "farmer",
    tags: ["物理的防除", "土壌", "非選択的"],
    image: "images/cards/FRM-003.webp",
    emoji: "♨️",
    zone: "none",
    target: "none",
    basic: [
      { op: "removeSoilborne" },
      { op: "removeFieldFirst" },
      { op: "status", key: "sterilized" }
    ],
    synergy: [
      { when: [{ if: "ownDiscard", id: "FRM-001" }], mode: "add", effects: [{ op: "heal", value: 3 }] }
    ],
    text: {
      basic: "自分の病害スロットの土壌伝染性ユニットをすべて取り除く。ただし自分の自陣スロットの左端のカードも1枚失う（有用な微生物も区別なく死ぬ）。次の自分のエンドまで、自分の病害スロットの土壌伝染性ユニットの影響+1（消毒後の土は微生物が空白になる）。",
      synergy: "自分の捨て札に「輪作・深耕」があればHP+3（耕種的防除と組み合わせると負担が小さい）。"
    },
    flavor: "土を丸ごと消毒する。病原菌も、味方の微生物も。",
    study: "土壌消毒は、太陽熱消毒・土壌還元消毒・くん蒸剤などで土の中の生物を減らす方法で、連作による土壌病害に対する強力な手段です。しかし作用に選択性がないため、病原菌だけでなく菌根菌や拮抗微生物などの有用な微生物も同時に失われます。消毒直後の土壌は微生物の少ない状態（生物的空白）になり、そこへ病原菌が再び持ち込まれると、競合する相手がいないために急速に増えることがあります。そのため、輪作や排水改善、抵抗性品種などと組み合わせ、消毒に頼りすぎない管理が大切だと考えられています。",
    keywords: ["太陽熱消毒", "土壌還元消毒", "くん蒸", "生物的空白", "IPM"],
    simplified: "失う自陣カードは左端の1枚に固定しています（選べないのは、消毒に選択性がないことを表しています）。",
    related: ["FRM-001", "FER-002"],
    antagonists: ["SYM-001", "SYM-002", "SYM-004"],
    reviewed: false
  },

  // ===== FRM-004 改植 =====
  {
    id: "FRM-004",
    name: "改植（株の植え替え）",
    rarity: "common",
    cost: 2,
    type: "farmer",
    tags: ["耕種的防除", "更新"],
    image: "images/cards/FRM-004.webp",
    emoji: "🌱",
    zone: "none",
    target: "ownField",
    basic: [
      { op: "removeTargetField" },
      { op: "heal", value: 1 }
    ],
    synergy: [
      { when: [{ if: "ownPlant", value: "grape" }], mode: "add", effects: [{ op: "heal", value: 2 }] }
    ],
    text: {
      basic: "自分の自陣スロットのカードを1枚選んで取り除き、HP+1（根ごと植え替えるため、共生していた微生物も失う）。",
      synergy: "自分の植物がブドウならHP+3（木本では改植の効果が大きい）。"
    },
    flavor: "古い株を抜いて植え直す。根の微生物もやり直し。",
    study: "改植は、老朽化した株や病気になった株を抜いて新しい苗を植え直す作業です。果樹やブドウのような永年作物では、収量が落ちた園を更新する基本的な手段になります。根ごと入れ替えるため、根に共生していた菌根菌などの微生物相もいったんリセットされ、新しい根に定着し直すまで時間がかかります。土壌伝染性の病原体が残っている場所では、改植しても再び発病することがあるため、土壌の状態を確かめてから行うことが勧められます。",
    keywords: ["永年作物", "園地更新", "根圏の再定着", "改植病"],
    simplified: "根圏微生物の再定着にかかる時間は省略し、その場で枠が空くようにしています。",
    related: ["SYM-001"],
    antagonists: [],
    reviewed: false
  }
];

/* =====================================================================
 * 初期デッキ（コモンのみ20枚ちょうど）
 * どの植物が相手でも戦えるよう、宿主域の広い病害要因と防御をそろえています。
 * ===================================================================== */
window.STARTER_DECKS = {
  // バランス型：免疫のしくみ（PTI・ETI・SA/JA）をひと通り試せるデッキ
  balanced: [
    "DIS-009", "DIS-009", "DIS-009",
    "DIS-001", "DIS-003", "DIS-005", "DIS-007",
    "MET-001", "MET-001", "MET-002", "MET-003",
    "DEF-001", "DEF-001", "DEF-002", "DEF-005", "DEF-006",
    "SYM-001", "SYM-002", "FER-003", "FRM-001"
  ],
  // 共生型：微生物と土づくりで植物を健全に保つデッキ
  symbiotic: [
    "SYM-001", "SYM-001", "SYM-002", "SYM-002", "SYM-003", "SYM-004", "SYM-004",
    "FER-002", "FER-003", "FER-003",
    "DEF-001", "DEF-002", "DEF-005", "DEF-006", "SPC-001",
    "DIS-009", "DIS-009", "DIS-009", "DIS-001", "DIS-005"
  ]
};
