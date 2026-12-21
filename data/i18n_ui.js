/* =====================================================================
 * i18n_ui.js ― 画面の文言の英訳
 *
 *  ui  … 日本語の文をそのままキーにした対応表です。
 *        {n} や {w} は数字や名前が入る場所で、位置を入れ替えても構いません。
 *  tags … カードのタグ（中身の判定には日本語を使い続けるので、表示だけ訳します）
 *  kw   … カード詳細のキーワード
 *
 *  ここに無い文は日本語のまま表示されます（画面は壊れません）。
 *  訳を足したいときは、日本語の文をキーにして1行足してください。
 * ===================================================================== */
window.I18N = window.I18N || {};
window.I18N.en = window.I18N.en || {};
window.I18N.en.patterns = [];

/* ---------- カードの種類・レアリティ・区切り記号 ---------- */
window.I18N.en.ui = {
  "病害要因": "Disease agent", "防御": "Defense", "共生微生物": "Symbiont",
  "分泌物質": "Metabolite", "天候": "Weather", "農家": "Farming",
  "肥料": "Fertiliser", "特殊": "Special", "害虫": "Pest",
  "病": "DIS", "防": "DEF", "共": "SYM", "物": "MET",
  "天": "ENV", "農": "FRM", "肥": "FER", "特": "SPC", "虫": "PST",
  "コモン": "Common", "レア": "Rare", "スーパーレア": "Super rare",
  "活物寄生性": "Biotroph", "半活物寄生性": "Hemibiotroph", "殺生性": "Necrotroph",
  "・": ", ", "、": ", ", "。": ". ", "／": " / ", "　": " ", "：": ": ", "かつ": " and ",

  /* ---------- カード詳細 ---------- */
  "コスト {n}": "Cost {n}",
  "すべての植物": "all plants",
  "{w}で強化": "stronger in {w}",
  "{w}で弱体化": "weaker in {w}",
  "病害要因のデータ": "Disease agent data",
  "かたち": "Form", "影響": "Impact", "宿主": "Host", "生活様式": "Lifestyle",
  "なし": "none", "土壌伝染性": "Soilborne",
  "① 基本効果": "1. Base effect",
  "② 相乗効果": "2. Synergy",
  "（いま成立中）": " (active now)",
  "相性の良いカード": "Cards that work well with it",
  "相性の悪いカード": "Cards that work against it",
  "詳しい解説": "In depth", "キーワード": "Keywords",
  "ゲーム上の単純化": "Simplified for the game",
  "📖 詳しく読む": "📖 Read more", "▲ 解説を閉じる": "▲ Close",
  "このカードを使う（コスト {n}）": "Play this card (Cost {n})",
  "いまは使えません（コストや置き場所を確認してください）": "Not playable right now (check the cost and where it goes)",
  "閉じる": "Close",
  "グラム陰性の桿菌（鞭毛あり）": "Gram-negative rod (with flagella)",
  "桿菌": "Rod-shaped bacterium",
  "糸状菌（菌糸と分生子）": "Fungus (hyphae and conidia)",
  "卵菌（遊走子のうと遊走子）": "Oomycete (sporangium and zoospores)",
  "原生生物（休眠胞子）": "Protist (resting spores)",
  "根の中に広がる樹枝状体": "Arbuscules spreading inside the root",
  "カメムシ類（吸汁性の害虫）": "Stink bug (a sap-feeding pest)",

  /* ---------- ホーム ---------- */
  "ホーム": "Home", "デッキ": "Decks", "ショップ": "Shop", "図鑑": "Codex", "設定": "Settings",
  "植物病理学 対戦カードゲーム": "A plant pathology battle card game",
  "🪙 {n} コイン": "🪙 {n} coins",
  "使うデッキ": "Your deck",
  "デッキがありません": "You have no deck",
  "（{n}枚）": " ({n} cards)",
  "タップしてデッキを選ぶ・編集する": "Tap to choose or edit a deck",
  "対戦相手を選ぶ": "Choose an opponent",
  "難易度 {s}": "Difficulty {s}",
  "⚔️ 対戦を始める": "⚔️ Start a match",
  "デッキを20枚ちょうどにすると対戦できます。": "You can play once your deck has exactly 20 cards.",
  "🌐 友達と対戦（4桁の番号で合流）": "🌐 Play a friend (join with a 4-digit code)",
  "🛒 ショップ": "🛒 Shop", "🎴 デッキ": "🎴 Decks", "📚 図鑑": "📚 Codex",
  "🛠 カード作成": "🛠 Card maker", "❓ 遊び方": "❓ How to play", "⚙️ 設定": "⚙️ Settings",
  "{p}戦 {w}勝 {l}敗 {d}分　／　カードは全 {n} 種類":
    "{p} played · {w}W {l}L {d}D　/　{n} cards in all",
  "バランス型": "Balanced", "共生型": "Symbiotic",

  /* ---------- 図鑑 ---------- */
  "カード図鑑": "Card codex",
  "カードをタップすると、効果と詳しい解説が開きます。入手済み <b>{h}</b> / {n} 種類（未入手はシルエット表示）。":
    "Tap a card to see its effect and a fuller explanation. You have <b>{h}</b> of {n} cards (the rest are shown as silhouettes).",
  "すべて": "All", "レアリティすべて": "All rarities", "自作": "Custom", "植物": "Plants", "特性": "Trait",

  /* ---------- ショップ ---------- */
  " コイン": " coins",
  "カードパック（{s}枚入り）　{p}コイン": "Card pack ({s} cards)　{p} coins",
  "1〜4枚目の確率：コモン {c}％／レア {r}％／スーパーレア {s}％":
    "Cards 1-4: Common {c}% / Rare {r}% / Super rare {s}%",
  "{n}枚目は<b>レア以上が確定</b>（レア {r}％／スーパーレア {s}％）":
    "Card {n} is <b>guaranteed Rare or better</b> (Rare {r}% / Super rare {s}%)",
  "すでに上限まで持っているカードが出たときは、コインに変わります（コモン15／レア50／スーパーレア120）。":
    "A card you already hold to the limit turns into coins instead (Common 15 / Rare 50 / Super rare 120).",
  "🎴 パックを引く（{p}コイン）": "🎴 Open a pack ({p} coins)",
  "コインが足りません。対戦するとコインがもらえます（勝利100／引き分け60／敗北30）。":
    "Not enough coins. Playing matches earns them (win 100 / draw 60 / loss 30).",
  "入手状況": "Collection",
  "図鑑：<b>{h}</b> / {n} 種類を入手": "Codex: <b>{h}</b> of {n} cards collected",
  "ホームに戻る": "Back to home",
  "🎴 カードパック": "🎴 Card pack",
  "カードをタップしてめくってください（{n}枚）": "Tap a card to turn it over ({n} cards)",
  "{i} / {n} 枚目　タップしてめくる": "Card {i} of {n}　tap to turn it over",
  "ダブり → 🪙 +{n}": "Duplicate → 🪙 +{n}",
  "NEW！ はじめて入手": "NEW! First one",
  "もう1枚 入手": "Another copy",
  "すべてめくりました": "All turned over",
  "タップして次の1枚へ": "Tap for the next card",
  "結果を見る": "See the results", "次の1枚 ▶": "Next card ▶", "追加": "Add",
  "所持コイン：🪙 {n}": "Coins: 🪙 {n}",
  "もう1回引く（{p}コイン）": "Open another ({p} coins)",
  "デッキ編集へ": "Go to deck editor",

  /* ---------- デッキ ---------- */
  "対戦で使うデッキを選びます。デッキは20枚ちょうどで保存できます。":
    "Choose the deck you play with. A deck can be saved once it holds exactly 20 cards.",
  "{n}枚": "{n} cards", "使用中": "in use", "これで戦う": "Use this one",
  "編集": "Edit", "複製": "Duplicate", "{n}のコピー": "{n} (copy)", "削除": "Delete",
  "「{n}」を削除しますか？": "Delete \"{n}\"?",
  "＋ 新しいデッキを作る": "+ Create a new deck", "新しいデッキ": "New deck",
  "{n} / 20 枚": "{n} / 20 cards",
  "💾 保存する": "💾 Save", "やめる": "Cancel", "全部外す": "Remove all",
  "この種類の所持カードはありません。": "You hold no cards of this kind.",
  "コスト{c}": "Cost {c}",
  "所持 {o}枚／1デッキ {l}枚まで": "You hold {o}　/　up to {l} per deck",
  "20枚ちょうどにしてください（いまは {n} 枚）": "A deck needs exactly 20 cards (it has {n})",
  "{id} は存在しないカードです": "{id} is not a card that exists",
  "{c} は {n}枚までです": "You may include at most {n} copies of {c}",
  "{c} の所持枚数が足りません": "You do not hold enough copies of {c}"
};

/* ---------- 対戦画面 ---------- */
Object.assign(window.I18N.en.ui, {
  "ゆっくり": "Slow", "ふつう": "Normal", "はやい": "Fast", "タップで進む": "Tap to advance",
  "あなたのターン": "Your turn", "相手のターン": "Opponent's turn",
  "QS上昇！": "QS rising!",
  "PTI：受容体がPAMPを認識して防いだ": "PTI: the receptor recognised the PAMP and held it off",
  "{t} で弱めた": "Weakened by {t}",
  "植物の特性": "the plant's trait",
  "影響を抑えた": "The impact was held off",
  "あなた": "You", "相手": "Opponent", "自分": "You",
  "先攻": "First", "後攻": "Second",
  "ゲームスタート！": "Match start!",
  "　現在の天候：<b>{w}</b>": "　Weather: <b>{w}</b>",
  "先攻　<b>{n}</b>（{p}）": "First　<b>{n}</b> ({p})",
  "後攻　<b>{n}</b>（{p}）": "Second　<b>{n}</b> ({p})",
  "天候が変わる": "The weather turns",
  "天候が {w} に変わった": "The weather changed to {w}",
  "{n} の影響 {a} → {b}（弱まった）": "{n}: impact {a} → {b} (weakened)",
  "{n} の影響 {a} → {b}（強まった）": "{n}: impact {a} → {b} (strengthened)",
  "{n} は {w} で強くなった（×{m}）": "{n} grew stronger in {w} (x{m})",
  "{n} は {w} で弱くなった（×{m}）": "{n} grew weaker in {w} (x{m})",
  "ゲームスタート！　天候 {w}／先攻 {f}": "Match start!　Weather {w} / {f} goes first",
  "影響 {n}": "Impact {n}",
  "非宿主": "non-host", "変異": "mutated",
  "未定着{a}/{b}": "not established {a}/{b}",
  "消滅": "gone", "使用不可": "unusable",
  "病害スロット": "Disease slot", "空き": "empty",
  "手札 <b>{n}</b>": "Hand <b>{n}</b>", "山札 <b>{n}</b>": "Deck <b>{n}</b>",
  "SAシグナル優勢": "SA signalling dominant", "JAシグナル優勢": "JA signalling dominant",
  "QS発動中": "QS active", "窒素過多": "Nitrogen excess",
  "PRR停止 残り{n}": "PRR disabled, {n} left",
  "GM導入（コスト−1）": "GM introduced (cost -1)",
  "自陣{n}枠が使用不可": "{n} field slot(s) unusable",
  "耐性株：次は打ち消されない": "Resistant strain: the next card cannot be cancelled",
  "トラップ設置": "Trap set",
  "詳細": "Details",
  "相手の自陣スロット": "Opponent's field slots",
  "相手の病害スロット（あなたが送り込んだ病害）": "Opponent's disease slots (what you sent in)",
  "⚠️ 相手のトラップ枠にカードが伏せてあります": "⚠️ The opponent has a card set in their trap slot",
  "演出の速さ": "Animation speed", "演出の速さ：{s}": "Animation speed: {s}",
  "バトルログ": "Battle log",
  "あなたの病害スロット（相手が送り込んだ病害）": "Your disease slots (what the opponent sent in)",
  "あなたの自陣スロット／トラップ枠": "Your field slots / trap slot",
  "🪤 伏せカード": "🪤 Card set", "トラップ枠": "Trap slot",
  "天候を選んでください": "Choose the weather",
  "取り除く自陣のカードを選んでください": "Choose a card on your field to remove",
  "光っているユニットを選んでください": "Choose one of the highlighted units",
  "ターンを終える ▶": "End turn ▶", "投了": "Resign",
  "投了してホームに戻りますか？": "Resign and return to the home screen?",
  "― あなたのエンドフェーズ": "- Your end phase",
  "― 相手の手番です": "- The opponent's turn",
  "― {p}のエンドフェーズ": "- {p}'s end phase",
  "― あなたの手番です": "- Your turn",

  /* ---------- 対戦ログ ---------- */
  "試合開始　あなた（{a}）対 {b}（{c}）／天候 {w}／先攻 {f}":
    "Match start　You ({a}) vs {b} ({c}) / weather {w} / {f} goes first",
  "{p} 捨て札を山札に戻した": "{p} shuffled the discard pile back into the deck",
  "― {n}ターン目：{p}の手番（コスト {c}）": "- Turn {n}: {p}'s turn (cost {c})",
  "耐性株！ 抗菌作用では打ち消せない": "Resistant strain! The antimicrobial cannot cancel it",
  "抗菌作用「{n}」発動！ 打ち消した": "Antimicrobial action \"{n}\" triggered! Cancelled",
  "打ち消し": "Cancelled",
  "非宿主抵抗性！ {p}には影響が半分": "Non-host resistance! Half impact against {p}",
  "{p} トラップを伏せた": "{p} set a trap",
  "相乗効果が成立！": "Synergy achieved!",
  "ETI発動！ {e} を認識（影響 −{n}）": "ETI triggered! {e} recognised (impact -{n})",
  "QS発動！ {p}の微生物が一斉に活性化": "QS triggered! {p}'s microbes all switch on at once",
  "QS発動": "QS triggered",
  "{n} 消滅（病斑が治まった）": "{n} is gone (the lesion subsided)",
  "{n} 消滅（定着できず）": "{n} is gone (it could not establish)",
  "{n} の継続効果": "Ongoing effect of {n}",
  "PTIで半減": "halved by PTI", "非宿主抵抗性で半減": "halved by non-host resistance",
  "天候で強化": "strengthened by the weather", "天候で弱体化": "weakened by the weather",
  "生物的空白+1": "biological vacuum +1",
  "QSで+{n}": "QS +{n}", "防御レベルで −{n}": "Defense -{n}",
  "{n}の影響！　{p} HP −{d}": "{n} strikes!　{p} HP -{d}",
  "{n}の影響を抑えた": "{n}'s impact was held off",
  "{n} の影響を抑えた（{note}）": "{n}'s impact was held off ({note})",
  "QS上昇！　細菌が {n}体 増えている": "QS rising!　{n} bacterial unit(s) present",
  "天候 → {w}": "Weather → {w}",
  "オートクレーブ！ 場をすべてリセット": "Autoclave! The whole board is reset",
  "6ターン目（結実）終了　HP {a} 対 {b}": "End of turn 6 (fruiting)　HP {a} vs {b}",
  "引き分け": "Draw", "{p}の勝ち": "{p} wins",
  "{p} ブドウに根頭がんしゅ病　HP −{n}": "{p}: crown gall on the grapevine　HP -{n}",
  "{p} 防御 {a}→{b}": "{p} Defense {a}→{b}",
  "コスト {n}": "Cost {n}",
  "病害 {n}体の影響 −{v}": "{n} disease unit(s) impact -{v}",
  "{c} 影響 {v}": "{c} impact {v}",
  "{c} は捕食された": "{c} was preyed upon",
  "エフェクター {e} を注入": "Effector {e} injected",
  "エフェクターが変異（R遺伝子に認識されない）": "The effector mutated (no longer recognised by R genes)",
  "{p} PRR停止（{n}手番）": "{p}: PRR disabled ({n} turns)",
  "{p} {v} が優勢": "{p}: {v} is dominant",
  "{p} 窒素過多": "{p}: nitrogen excess",
  "{p} 土が生物的空白になった": "{p}: the soil became a biological vacuum",
  "逆効果！ 殺生性には通じない（影響 +1）": "It backfired! No use against a necrotroph (impact +1)",
  "HR 逆効果": "HR backfired",
  "過敏感反応！ {c} を封じ込めた": "Hypersensitive response! {c} was sealed in",
  "{p} HP −{n}、自陣1枠が使用不可": "{p} HP -{n}, one field slot unusable",
  "土壌消毒：土壌伝染性のユニット {n}体を取り除いた": "Soil disinfestation: {n} soilborne unit(s) removed",
  "土壌伝染性のユニットはいなかった": "There were no soilborne units",
  "有用微生物も巻き添えに：{c} を失った": "A useful microbe was caught in it too: {c} was lost",
  "{c} を植え替えで取り除いた": "{c} was removed by replanting",
  "{c} を取り除いた": "{c} was removed",
  "耐性株：次の微生物は打ち消されない": "Resistant strain: the next microbe cannot be cancelled",
  "{p} 抵抗性遺伝子を導入（コスト回復 −1）": "{p} introduced a resistance gene (cost recovery -1)",

  /* ---------- 結果画面 ---------- */
  "PRR受容体がPAMPを認識し、病害要因の影響を半分に抑えました（パターン誘導免疫）。":
    "A PRR recognised a PAMP and cut the disease agent's impact in half (pattern-triggered immunity).",
  "R遺伝子が病原菌のエフェクターを認識し、強い抵抗性が働きました（エフェクター誘導免疫／遺伝子対遺伝子説）。":
    "An R gene recognised a pathogen effector and strong resistance kicked in (effector-triggered immunity / the gene-for-gene hypothesis).",
  "感染した細胞が自ら死んで病原菌を封じ込めました（過敏感反応）。活物寄生性にはよく効きます。":
    "The infected cells died to seal the pathogen in (the hypersensitive response). It works well against biotrophs.",
  "病害要因が増えてクオラムセンシングが成立し、分泌物質の効果が強まりました。":
    "Disease agents built up, quorum sensing kicked in, and the metabolite effects grew stronger.",
  "非宿主抵抗性": "Non-host resistance",
  "宿主ではない植物に病原菌が入っても、十分に増えられませんでした（非宿主抵抗性）。":
    "The pathogen entered a plant that is not its host and could not multiply (non-host resistance).",
  "相乗効果": "Synergy",
  "カードどうしの関係（微生物の共生・競合、ホルモンの拮抗など）が効果に影響しました。":
    "Relationships between cards -- microbial symbiosis and competition, hormone antagonism -- shaped the outcome.",
  "トラップ": "Trap",
  "植物の抗菌物質が、侵入してきた微生物の定着を妨げました。":
    "The plant's antimicrobial compounds stopped an invading microbe from establishing.",
  "オートクレーブ": "Autoclave",
  "高圧蒸気滅菌で場の微生物がすべて取り除かれました。":
    "High-pressure steam sterilisation removed every microbe on the board.",
  "勝利！": "Victory!", "敗北": "Defeat",
  "あなた（{mp}）HP {mh}　対　{on}（{op}）HP {oh}": "You ({mp}) HP {mh}　vs　{on} ({op}) HP {oh}",
  "{n}ターンで決着": "Decided in {n} turns",
  "HR発動 +20": "HR triggered +20", "ETI発動 +20": "ETI triggered +20",
  "初めてのHR +50": "First HR +50", "初めてのETI +50": "First ETI +50",
  "🪙 獲得コイン <b>{n}</b>": "🪙 Coins earned <b>{n}</b>",
  "所持コイン 🪙 {n}": "Coins 🪙 {n}",
  "この試合で起きたこと": "What happened in this match",
  "特別なギミックは発動しませんでした。受容体やエフェクターのカードを使うと、ジグザグモデルの動きが見られます。":
    "No special mechanism fired this time. Play receptor and effector cards to see the zigzag model in motion.",
  "{k}　{n}回": "{k}　x{n}",
  "🌐 もう一度 友達と対戦する": "🌐 Play a friend again",
  "もう一度対戦する": "Play again",
  "🛒 ショップでパックを引く": "🛒 Open a pack in the shop",

  /* ---------- オンライン対戦 ---------- */
  "相手が投了しました": "Your opponent resigned",
  "相手との接続が切れました。中断します。": "The connection to your opponent was lost. The match is suspended.",
  "相手が対戦を終了しました。": "Your opponent ended the match.",
  "プレイヤー1": "Player 1", "プレイヤー2": "Player 2",
  "友達と対戦": "Play a friend",
  "使うデッキ：<b>{d}</b>（{n}枚）": "Deck: <b>{d}</b> ({n} cards)",
  "　デッキを20枚にしてから部屋を作ってください。": "　Set your deck to 20 cards before creating a room.",
  "同じ4桁の番号を使って、2人で対戦できます。部屋を作る人が番号を相手に伝えてください。":
    "Two players can play using the same 4-digit code. Whoever creates the room passes the code to the other.",
  "🏠 部屋を作る": "🏠 Create a room", "部屋を作っています…": "Creating a room...",
  "🚪 部屋に入る（番号を入力）": "🚪 Join a room (enter the code)",
  "・対戦中はインターネット接続が必要です（NPC戦はオフラインでも遊べます）":
    "· An internet connection is needed during the match (matches against the computer work offline)",
  "・部屋は1時間で自動的に消えます": "· A room disappears automatically after an hour",
  "・相手が60秒応答しないときは中断になります": "· If your opponent does not respond for 60 seconds the match is suspended",
  "この番号を相手に伝えてください": "Give this code to your opponent",
  "相手が入るのを待っています…": "Waiting for your opponent to join...",
  "相手から聞いた4桁の番号を入れてください": "Enter the 4-digit code your opponent gave you",
  "この部屋に入る": "Join this room", "部屋をさがしています…": "Looking for the room...",
  "戻る": "Back",
  "中継役が見つかりません。オンライン対戦は、GitHub連携でNetlifyに公開したサイトでのみ使えます。":
    "No relay was found. Online play only works on a site published to Netlify through GitHub.",
  "中継役につながりません。オンライン対戦は、GitHub連携でNetlifyに公開したサイトでのみ使えます。":
    "Cannot reach the relay. Online play only works on a site published to Netlify through GitHub.",
  "通信に失敗しました（{n}）": "The request failed ({n})"
});

/* ---------- 遊び方・設定 ---------- */
Object.assign(window.I18N.en.ui, {
  "遊び方": "How to play",
  "目的": "The goal",
  "自分の植物を健全に育てて守りながら、相手の植物に病害を広げます。相手のHP（健全度）を0にすれば勝ち。{n}ターン目（結実）の終わりに両方残っていたら、HPが高い方の勝ちです。":
    "Keep your own plant healthy and protected while spreading disease to your opponent's. Bring their HP (plant health) to 0 and you win. If both are still standing at the end of turn {n} (fruiting), the higher HP wins.",
  "ターンの流れ": "The flow of a turn",
  "ドロー（1枚）→ コスト回復（1ターン目 {a}、毎ターン+1。後攻は1ターン目に+{b}）→ メイン（カードを使う）→ エンド（相手に送り込んだ病害要因が相手のHPを下げ、継続効果を処理）。":
    "Draw (1 card) → cost recovery ({a} on turn 1, +1 each turn; the second player gets +{b} on turn 1) → main phase (play cards) → end phase (the disease agents you sent in reduce your opponent's HP, and ongoing effects resolve).",
  "盤面": "The board",
  "自陣スロット3枠に共生微生物や受容体を置きます。相手が送り込んだ病害要因は、自分の病害スロット3枠に入ります。トラップ枠1枠には抗菌作用カードを伏せられます。":
    "You place symbionts and receptors in your 3 field slots. The disease agents your opponent sends in occupy your 3 disease slots. An antimicrobial card can be set face down in the single trap slot.",
  "宿主特異性": "Host specificity",
  "病害要因カードには宿主があります。相手の植物と合わないカードは非宿主抵抗性により影響が半分になります。灰色かび病菌のように宿主域の広い菌は、どの植物にも効く代わりに単体の力が控えめです。":
    "Each disease agent has its hosts. A card that does not match your opponent's plant has its impact halved by non-host resistance. A pathogen with a wide host range, such as grey mould, works against any plant but is weaker on its own.",
  "ジグザグモデル": "The zigzag model",
  "①病害要因はPAMP（flg22やキチン）を持ちます。対応するPRR受容体が自陣にあると、その影響は半分になります（PTI）。②エフェクターカードを使うとPTIをかいくぐり、相手の防御レベルも下げます。③ただし相手が対応するR遺伝子を持っていると、ETIが発動してそのユニットは大きく弱まります。④エフェクター変異カードで認識を逃れることもできます。":
    "1. Disease agents carry PAMPs (flg22 or chitin). With the matching PRR on your field, their impact is halved (PTI). 2. An effector card slips past PTI and also lowers your opponent's Defense. 3. But if your opponent holds the matching R gene, ETI fires and that unit is badly weakened. 4. An effector mutation card can escape recognition again.",
  "SA/JAの拮抗": "SA/JA antagonism",
  "SA系カードは活物寄生性・半活物寄生性に、JA/ET系カードは殺生性に強く効きます。片方を使うと、次の自分の手番までもう片方の効果が半分になります。":
    "SA cards work strongly against biotrophs and hemibiotrophs, JA/ET cards against necrotrophs. Playing one halves the other's effect until your next turn.",
  "過敏感反応（HR）": "Hypersensitive response (HR)",
  "自分の病害スロットのユニットを取り除けますが、HPが減り自陣スロット1枠が2ターン使えなくなります。殺生性の菌には逆効果です。":
    "It removes a unit from your disease slot, but you lose HP and one field slot is unusable for 2 turns. Against necrotrophs it backfires.",
  "クオラムセンシング（QS）": "Quorum sensing (QS)",
  "エンドフェーズに、相手の病害スロットにいる自分の<b>細菌</b>の数だけQSが増えます（QSは細菌どうしのやり取りなので、糸状菌・卵菌では増えません）。QSが{a}〜{b}のあいだは自分の細菌ユニットの影響が<b>+1</b>、{c}以上では<b>+2</b>になり、分泌物質やバイオフィルム系のカードも強化されます。密度が高いほど病原性が強まるという、細菌に特有のしくみです。クオラムクエンチングカードで下げられます。":
    "At the end phase your QS rises by the number of your own <b>bacteria</b> in your opponent's disease slots (QS is a conversation between bacteria, so fungi and oomycetes do not raise it). With QS from {a} to {b} your bacterial units get <b>+1</b> impact, and at {c} or above <b>+2</b>, while metabolite and biofilm cards grow stronger too. It is a mechanism peculiar to bacteria: the denser they are, the more virulent they become. A quorum-quenching card brings it back down.",
  "抗菌作用カード（トラップ）": "Antimicrobial cards (traps)",
  "トラップ枠に伏せておくと、相手が次に微生物カード（病害要因・共生微生物）を出したとき自動で発動し、その効果を打ち消します。耐性株カードの効果を受けたカードは打ち消せません。":
    "Set face down in the trap slot, it fires automatically when your opponent next plays a microbe card (a disease agent or symbiont) and cancels its effect. A card carrying the resistant strain effect cannot be cancelled.",
  "病害スロットの回転": "Turnover in the disease slots",
  "病害要因ユニットは、①殺菌剤・ETI・SA/JAなどで素の影響値が0以下になると「病斑が治まった」として場を離れます。②PTIや非宿主抵抗性、防御レベルで実際のダメージを0に抑えたエンドが{n}回続くと「定着できなかった」として場を離れます（ユニットに未定着の表示が出ます）。抑え込めばスロットが空き、新しいカードを置けるようになります。":
    "A disease unit leaves the board in two ways. 1. When fungicides, ETI, SA/JA and the like bring its base impact to 0 or below, the lesion subsides. 2. When PTI, non-host resistance or Defense hold the actual damage to 0 for {n} end phases in a row, it could not establish (the unit is marked as not established). Hold a disease down and the slot frees up for a new card.",
  "コインとカード集め": "Coins and collecting cards",
  "試合が終わるとコインがもらえます（勝利100／引き分け60／敗北30）。HRやETIを発動するとボーナスがつき、初めて発動したときはさらに加算されます。コインはショップでカードパック（5枚入り・150コイン）に使えます。5枚目はレア以上が確定です。上限まで持っているカードが出たときはコインに変わります。":
    "Finishing a match earns coins (win 100 / draw 60 / loss 30). Triggering HR or ETI adds a bonus, with more the first time. Coins buy card packs in the shop (5 cards for 150 coins). The fifth card is always Rare or better. A card you already hold to the limit turns into coins.",
  "演出について": "About the animations",
  "オートクレーブ・遺伝子組換え・過敏感反応（HR）・土壌消毒の4枚には、使ったときだけ流れる専用の演出があります。<b>画面をタップすると途中で飛ばせます</b>。演出そのものを止めたいときは、設定の「文字演出」をオフにしてください。進む速さは設定の「演出の速さ」で変えられます。":
    "Four cards -- Autoclave, Genetic modification, Hypersensitive response and Soil disinfestation -- have an animation of their own that plays when you use them. <b>Tap the screen to skip it</b>. To stop the animations altogether, turn off \"Text animation\" in Settings. Their pace follows the \"Animation speed\" setting.",
  "デッキ編集": "Editing decks",
  "デッキはちょうど20枚で保存できます。同名カードはコモン3枚、レア2枚、スーパーレア1枚までで、所持している枚数までしか入れられません。デッキは何個でも作れて、ホーム画面で使うデッキを選べます。":
    "A deck is saved at exactly 20 cards. You may include up to 3 copies of a Common, 2 of a Rare and 1 of a Super rare, and never more than you own. You can build as many decks as you like and pick one on the home screen.",
  "友達と対戦（オンライン）": "Playing a friend (online)",
  "ホーム画面の「友達と対戦」から、片方が部屋を作ると4桁の番号が出ます。相手がその番号を入れると対戦が始まります。やり取りするのは「どのカードを使ったか」という記録だけで、両方の端末が同じ盤面を再現します。対戦中はインターネット接続が必要です。部屋は1時間で消え、相手が60秒応答しないと中断になります。":
    "From \"Play a friend\" on the home screen, one of you creates a room and gets a 4-digit code. The match begins once the other enters it. All that travels between you is a record of which cards were played; both devices rebuild the same board from it. You each see the game in your own language. An internet connection is needed during the match. A room disappears after an hour, and if your opponent does not respond for 60 seconds the match is suspended.",
  "植物の種類": "The plants",
  "トマト（システミンでJA系が2倍）、キャベツ（グルコシノレートで殺生性に強い。菌根を作らない）、イネ（ケイ酸で糸状菌の影響−1。湛水で菌根菌が半減）、ブドウ（木本でHPが高いがコスト回復が遅い）、ジャガイモ（塊茎で回復カードの効果+1。ただしHPはやや低く、疫病菌と軟腐病菌の影響+1）の5種類から、試合ごとにランダムで決まります。":
    "Five plants, chosen at random each match: Tomato (systemin doubles JA cards), Cabbage (glucosinolates resist necrotrophs; forms no mycorrhiza), Rice (silicon gives fungi -1 impact; flooding halves mycorrhizal cards), Grape (woody, with high HP but slow cost recovery) and Potato (tubers give healing cards +1, but HP is a little lower and late blight and soft rot get +1).",
  "カード作成": "The card maker",
  "ホーム画面の「カード作成」から、自分でカードを作れます。効果は用意された部品（回復・HP減少・防御レベル・QS・ドロー・ユニットの除去・天候変更など）と、相乗条件の部品（指定カードが場にある・植物の種類・天候・QSの値・タグなど）を組み合わせて作ります。画像も取り込めます（512×512のWebPに圧縮して端末内に保存）。作ったカードは図鑑とデッキ編集でそのまま使え、data/cards.js と同じ書式で書き出して正式なカードにもできます。":
    "From \"Card maker\" on the home screen you can build your own cards. Effects are assembled from ready-made parts (healing, HP loss, Defense, QS, drawing, removing a unit, changing the weather and more) together with synergy conditions (a named card on the board, the plant, the weather, a QS value, a tag). You can add a picture too (compressed to a 512x512 WebP and stored on your device). Your cards appear in the codex and the deck editor straight away, and can be exported in the same format as data/cards.js to become regular cards.",
  "天候は2ターンごとにランダムで変わり、天候カードで上書きできます。病害要因ごとに強化・弱体化します（青枯病菌は高温多湿、いもち病菌やべと病菌は長雨、うどんこ病菌は乾燥で強化）。":
    "The weather changes at random every 2 turns and can be overridden with a weather card. Each disease agent is strengthened or weakened by it: bacterial wilt by heat and humidity, rice blast and downy mildew by prolonged rain, powdery mildew by dry weather.",
  "このゲームは教育・学習用の教材です。カードの解説は教科書レベルの一般的な知識にとどめ、ゲームのために単純化した点は各カードの「ゲーム上の単純化」に書いてあります。実際の防除は、登録された農薬の使用方法や地域の指導機関の情報にしたがってください。":
    "This game is teaching material. The card explanations stay at the level of general textbook knowledge, and what has been simplified for play is noted on each card under \"Simplified for the game\". For real disease control, follow the registered use of the products concerned and the guidance of your local advisory service.",

  "言語 / Language": "Language / 言語", "日本語": "日本語 (Japanese)",
  "訳が用意されていない項目は日本語のまま表示されます。自分で作ったカードは、入力したままの言葉で表示されます。":
    "Anything without a translation is shown in Japanese. Cards you made yourself appear in the words you typed.",
  "カードの効果や病害の進行を1つずつ表示するときの間の取り方です。「タップで進む」にすると、画面をタップするまで次に進みません。":
    "How long the game pauses as it shows card effects and disease progress one at a time. With \"Tap to advance\", nothing moves on until you tap the screen.",
  "文字演出：{s}": "Text animation: {s}", "オン": "on", "オフ": "off",
  "セーブデータ": "Save data",
  "⚠️ この環境では保存ができません（プライベートモードなどの可能性があります）。ゲームは遊べますが、コインや所持カードは残りません。":
    "⚠️ Saving is not possible here (private browsing, perhaps). You can still play, but coins and cards will not be kept.",
  "セーブデータはこのサイトのURLごとにブラウザへ保存されます。サイトのURLが変わるとデータは引き継がれません。下の書き出し・読み込みで移してください。":
    "Save data is kept in your browser per site URL. If the URL changes, the data does not come with it; use the export and import below to move it.",
  "ここにJSONを貼り付けて「読み込み」を押します": "Paste JSON here and press Import",
  "📤 セーブデータを書き出す": "📤 Export save data",
  "📥 セーブデータを読み込む": "📥 Import save data",
  "読み込みました": "Imported",
  "読み込めませんでした。JSONを確認してください。": "Could not import it. Please check the JSON.",
  "🗑️ セーブデータを消す": "🗑️ Erase save data",
  "コイン・成績をすべて消します。よろしいですか？": "This erases all your coins and records. Are you sure?",
  "バランス検証（開発用）": "Balance check (for development)",
  "CPU同士で100試合を自動対戦し、先攻・後攻の勝率と平均ターン数を表示します。":
    "Plays 100 matches between two computer players and reports the win rates for going first and second and the average number of turns.",
  "▶ 100試合を検証する": "▶ Run 100 matches", "検証中…": "Running...",
  "初期デッキ（バランス型）同士 {n}試合": "{n} matches, starter deck (Balanced) on both sides",
  "先攻の勝率：{v}%": "First player win rate: {v}%",
  "後攻の勝率：{v}%": "Second player win rate: {v}%",
  "引き分け：{v}%": "Draws: {v}%",
  "平均ターン数：{v}": "Average turns: {v}",
  "ギミック発動（合計）：": "Mechanisms triggered (total): ",
  "ホーム画面に追加": "Add to your home screen",
  "公開したURLをスマホで開き、iPhoneは共有ボタンから「ホーム画面に追加」、Androidはメニューから「アプリをインストール」を選ぶと、アプリのように全画面・縦画面で起動できます。一度読み込めばオフラインでも対戦できます。":
    "Open the published URL on your phone; on iPhone choose \"Add to Home Screen\" from the share button, on Android \"Install app\" from the menu. It then launches full screen in portrait like an app, and once loaded you can play offline.",
  "🔄 更新を確認する": "🔄 Check for updates",
  "最新のバージョンです（{v}）": "You are on the latest version ({v})",
  "この開き方では更新の確認はできません。": "Updates cannot be checked when the page is opened this way.",
  "バージョン {v}": "Version {v}",
  "🔄 新しいバージョン（{v}）があります": "🔄 A new version ({v}) is available",
  "🔄 新しいバージョンがあります": "🔄 A new version is available"
});

/* ---------- カード作成画面 ---------- */
Object.assign(window.I18N.en.ui, {
  "効果は用意された部品を組み合わせて作ります。作ったカードは図鑑とデッキ編集で使えます。":
    "Effects are assembled from ready-made parts. The cards you make can be used in the codex and the deck editor.",
  "（名前未設定）": "(untitled)",
  "基本情報": "Basics", "カード名": "Card name", "レアリティ": "Rarity",
  "コスト": "Cost", "種類": "Type", "置き場所": "Where it goes",
  "絵文字（画像がないときに表示）": "Emoji (shown when there is no picture)",
  "タグ（相乗条件で使われます）": "Tags (used by synergy conditions)",
  "分泌物質／代謝産物": "Metabolite",
  "使い切り（効果を出して捨て札へ）": "One-shot (resolves, then goes to the discard pile)",
  "自陣スロットに置く": "Place in a field slot",
  "相手の病害スロットに送り込む": "Send into the opponent's disease slot",
  "トラップ枠に伏せる": "Set face down in the trap slot",
  "共生": "symbiosis", "土壌伝染": "soilborne", "受容体": "receptor", "エフェクター": "effector",
  "影響（エンドに相手のHPを減らす量）": "Impact (HP taken from the opponent at the end phase)",
  "合わない植物に出すと、非宿主抵抗性で影響が半分になります":
    "Played against a plant it does not match, non-host resistance halves its impact",
  "PAMP（対応するPRR受容体に見つかります）": "PAMP (found by the matching PRR)",
  "flg22（FLS2に認識される）": "flg22 (recognised by FLS2)",
  "キチン（キチン受容体に認識される）": "chitin (recognised by the chitin receptor)",
  "性質": "Properties", "強化": "stronger", "弱体": "weaker",
  "天候による強化・弱体（タップで切り替え）": "Stronger or weaker by weather (tap to change)",
  "＋ 効果を追加": "+ Add an effect",
  "毎エンドに発動する効果（持続）": "Effects that fire at every end phase (ongoing)",
  "＋ 持続効果を追加": "+ Add an ongoing effect",
  "<b>条件</b>": "<b>Condition</b>", "＋ 条件を追加": "+ Add a condition",
  "<b>成立したときの効果</b>": "<b>What happens when it holds</b>",
  "基本効果の数値を変える（強化・弱化）": "Change the base values (stronger or weaker)",
  "効果を追加する": "Add an effect",
  "2倍にする（強化）": "Double them (stronger)",
  "半分にする（弱化・相殺）": "Halve them (weaker, a counter)",
  "無効にする": "Cancel it",
  "＋ 相乗効果を追加": "+ Add a synergy",
  "説明文": "Wording",
  "一言説明（対戦中に表示・30字程度）": "One-line description (shown during a match, about 30 characters)",
  "詳しい解説（図鑑に表示・3〜6文）": "Fuller explanation (shown in the codex, 3 to 6 sentences)",
  "キーワード（コンマ区切り）": "Keywords (comma separated)",
  "ゲーム上の単純化の注記": "Note on what is simplified for the game",
  "イラスト": "Picture",
  "選んだ画像はアプリの中で512×512のWebPに縮小・圧縮して保存します（端末内のIndexedDB）。":
    "The picture you choose is shrunk and compressed to a 512x512 WebP inside the app and stored on your device (IndexedDB).",
  "処理しています…": "Processing...",
  "取り込みました（約{kb}KB・品質{q}）": "Imported (about {kb} KB, quality {q})",
  "取り込めませんでした：": "Could not import it: ",
  "画像あり": "Picture set", "画像なし（絵文字で表示されます）": "No picture (the emoji is shown)",
  "画像を外す": "Remove the picture",
  "💾 このカードを保存する": "💾 Save this card",
  "「{n}」を保存しました。図鑑とデッキ編集で使えます。":
    "Saved \"{n}\". You can use it in the codex and the deck editor.",
  "新しいカードを作る": "Make a new card",
  "作ったカード（{n}枚）": "Cards you made ({n})",
  "まだありません。": "None yet.", "（まだありません）": "(none yet)",
  "／コスト{n}": " / cost {n}",
  "書き出し・読み込み": "Export and import",
  "書き出した文章を data/cards.js に貼り付けると、正式なカードとして全員が使えるようになります。":
    "Paste the exported text into data/cards.js and the cards become regular cards for everyone.",
  "📤 cards.js の書式で書き出す": "📤 Export in cards.js format",
  "📋 クリップボードにコピー": "📋 Copy to the clipboard",
  "コピーしました": "Copied",
  "コピーできませんでした。文章を選んでコピーしてください。": "Could not copy. Please select the text and copy it yourself.",
  "この環境では自動コピーができません。文章を選んでコピーしてください。":
    "Automatic copying is not available here. Please select the text and copy it yourself.",
  "📥 自作カードを読み込む（JSON）": "📥 Import your cards (JSON)",
  "配列ではありません": "that is not an array",
  "{n}枚を読み込みました。": "Imported {n} card(s).",
  "読み込めませんでした：": "Could not import it: ",
  "（書き出しの「JSONで書き出す」で作った文章を貼り付けてください）":
    "(paste the text produced by \"Export as JSON\")",
  "📤 JSONで書き出す（読み込み用）": "📤 Export as JSON (for importing)",
  "効果パーツを選ぶ": "Choose an effect part",
  "数値": "Value", "手番の数": "Number of turns", "だれに": "Applies to",
  "どちらの経路": "Which pathway",
  "SA（活物寄生性に強い）": "SA (strong against biotrophs)",
  "JA（殺生性に強い）": "JA (strong against necrotrophs)",
  "すべてのユニット": "All units",
  "活物寄生性だけ": "Biotrophs only", "半活物寄生性だけ": "Hemibiotrophs only",
  "殺生性だけ": "Necrotrophs only", "グラム陰性だけ": "Gram-negative only",
  "糸状菌だけ": "Fungi only", "土壌伝染性だけ": "Soilborne only",
  "対象をしぼる": "Narrow the target", "この効果を追加する": "Add this effect",
  "相乗条件パーツを選ぶ": "Choose a synergy condition",
  "どのカード": "Which card", "だれのQS": "Whose QS", "いくつ以上": "At least",
  "タグ": "Tag", "この条件を追加する": "Add this condition",
  "カード名を入れてください": "Please enter a card name",
  "効果を1つ以上入れてください": "Please add at least one effect",
  "一言説明を入れてください": "Please enter a one-line description",
  "詳しい解説を入れてください": "Please enter a fuller explanation",
  "// 書き出すカードがありません": "// there are no cards to export",

  /* 効果・条件パーツの名前と、自動で作られる効果文 */
  "HPを回復する": "Restore HP", "相手のHP+{v}": "Opponent's HP +{v}", "HP+{v}": "HP +{v}",
  "HPを減らす": "Reduce HP", "自分のHP−{v}": "Your HP -{v}", "相手のHP−{v}": "Opponent's HP -{v}",
  "防御レベルを上げ下げする": "Raise or lower Defense",
  "相手の防御レベル{v}": "Opponent's Defense {v}", "防御レベル{v}": "Defense {v}",
  "QSを上げ下げする": "Raise or lower QS", "相手のQS{v}": "Opponent's QS {v}", "QS{v}": "QS {v}",
  "このターンのコストを増やす": "Add cost this turn", "このターンのコスト{v}": "Cost this turn {v}",
  "カードを引く": "Draw cards", "カードを{v}枚引く": "Draw {v} card(s)",
  "自分の病害ユニットの影響を減らす": "Reduce the impact of units in your disease slots",
  "自分の病害スロットの{f}ユニットの影響−{v}": "{f}units in your disease slots get Impact -{v}",
  "対象ユニットの影響を上げ下げする": "Raise or lower the target unit's impact",
  "対象ユニットの影響{v}": "Target unit's Impact {v}",
  "自分の病害ユニットを1体取り除く": "Remove one unit from your disease slots",
  "自分の病害スロットのユニット1体を取り除く": "Remove one unit from your disease slots",
  "天候を変える": "Change the weather",
  "天候を選んで変える（2ターン続く）": "Choose the weather and change it (lasts 2 turns)",
  "SA／JAの状態にする": "Enter the SA or JA state", "{v}の状態になる": "You enter the {v} state",
  "相手のPRR受容体を止める": "Disable the opponent's PRRs",
  "相手のPRR受容体を{n}手番のあいだ無効にする": "Disables the opponent's PRRs for {n} turns",
  "次の微生物カードを打ち消されなくする": "Make your next microbe card uncancellable",
  "次に出す微生物カードは抗菌作用で打ち消されない": "The next microbe card you play cannot be cancelled by an antimicrobial",
  "自陣に指定のカードがある": "A named card is on your field",
  "自陣に「{c}」がある": "{c} is on your field",
  "相手の自陣に指定のカードがある": "A named card is on the opponent's field",
  "相手の自陣に「{c}」がある": "{c} is on the opponent's field",
  "自分の捨て札に指定のカードがある": "A named card is in your discard pile",
  "自分の捨て札に「{c}」がある": "{c} is in your discard pile",
  "自分の植物が指定の種類": "Your plant is a given kind", "自分の植物が{p}": "your plant is {p}",
  "相手の植物が指定の種類": "The opponent's plant is a given kind", "相手の植物が{p}": "the opponent's plant is {p}",
  "天候が指定のもの": "The weather is a given kind", "天候が{w}": "the weather is {w}",
  "QSが一定以上": "QS is at or above a value",
  "相手のQSが{n}以上": "the opponent's QS is {n} or higher",
  "自分のQSが{n}以上": "your QS is {n} or higher",
  "自分の病害スロットに指定のタグのユニットがいる": "A unit with a given tag is in your disease slots",
  "自分の病害スロットに{t}のユニットがいる": "a {t} unit is in your disease slots",
  "相手の自陣にR遺伝子がある": "the opponent has an R gene on their field",
  "{t}の": "{t} ",
  "自陣に置く。": "Place on your field. ",
  "相手の病害スロットに入る。影響{n}。": "Enters the opponent's disease slot. Impact {n}. ",
  "トラップ枠に伏せ、相手が次に微生物カードを出したとき打ち消す。":
    "Set face down in the trap slot; cancels the next microbe card the opponent plays. ",
  "自陣にある間、自分のエンドごとに{e}。": "While it stays on your field, at each of your end phases: {e}. ",
  "効果の数値が{n}倍": "the values are multiplied by {n}",
  "効果の数値が半分": "the values are halved",
  "{c}なら、{e}。": "If {c}, {e}. ",
  "（効果なし）": "(no effect)", "（相乗効果なし）": "(no synergy)",
  "/* ===== カード作成画面で作ったカード =====": "/* ===== Cards made in the card maker =====",
  " * この内容を data/cards.js の window.CARD_DATA = [ ... ] の中に貼り付けると、":
    " * Paste this inside window.CARD_DATA = [ ... ] in data/cards.js and",
  " * 正式なカードとして全員が使えるようになります。": " * the cards become regular cards for everyone.",
  " * 画像は images/cards/ に カードID.webp の名前で置いてください。":
    " * Put pictures in images/cards/ named <card id>.webp."
});

/* ---------- カードのタグ ---------- */
window.I18N.en.tags = {
  "細菌": "bacterium", "グラム陰性": "Gram-negative", "半活物寄生性": "hemibiotroph",
  "土壌伝染": "soilborne", "維管束病": "vascular disease", "原生生物": "protist",
  "活物寄生性": "biotroph", "糸状菌": "fungus", "付着器": "appressorium",
  "卵菌": "oomycete", "殺生性": "necrotroph", "多犯性": "wide host range",
  "受容体": "receptor", "PRR": "PRR", "PTI": "PTI", "R遺伝子": "R gene", "ETI": "ETI",
  "植物ホルモン": "plant hormone", "SA": "SA", "JA": "JA", "細胞死": "cell death",
  "共生": "symbiosis", "リン供給": "phosphorus supply", "根圏": "rhizosphere",
  "窒素固定": "nitrogen fixation", "ISR": "ISR", "捕食": "predation", "QS阻害": "QS inhibition",
  "分泌物質": "secreted compound", "酵素": "enzyme", "エフェクター": "effector",
  "変異": "mutation", "多糖": "polysaccharide", "QS": "QS", "天候": "weather",
  "肥料": "fertiliser", "窒素": "nitrogen", "カルシウム": "calcium", "細胞壁": "cell wall",
  "緑肥": "green manure", "マメ科": "legume", "耕種的防除": "cultural control",
  "土壌": "soil", "化学的防除": "chemical control", "薬剤": "pesticide", "トラップ": "trap",
  "二次代謝産物": "secondary metabolite", "抗菌": "antimicrobial", "薬剤耐性": "pesticide resistance",
  "育種": "breeding", "GM": "GM", "滅菌": "sterilisation", "実験操作": "laboratory procedure",
  "毒素": "toxin", "侵入構造": "penetration structure", "害虫": "pest", "吸汁": "sap feeding",
  "斑点米": "pecky rice", "物理的防除": "physical control", "非選択的": "non-selective",
  "更新": "renewal"
};

/* ---------- 取りこぼしの追加 ---------- */
Object.assign(window.I18N.en.ui, {
  "{n}：{p}（{f}）": "{n}: {p} ({f})",
  "グルコシノレート−1": "glucosinolates -1",
  "ケイ酸−1": "silicon -1",
  "ジャガイモは疫病・軟腐病に弱い+1": "potato is susceptible to late blight and soft rot +1",
  "システミン：傷害シグナルでJA系カード（ジャスモン酸シグナル）の効果が2倍。":
    "Systemin: a wound signal doubles the effect of JA cards (jasmonate signalling).",
  "言語 / Language": "Language",
  /* タグ1語だけが表示される場所（図鑑の絞り込みなど）のために */
  "{n}　{o}": "{n}　{o}",
  "「": "\u201c", "」": "\u201d",
  "細菌": "bacterium", "グラム陰性": "Gram-negative", "糸状菌": "fungus",
  "卵菌": "oomycete", "原生生物": "protist"
});

/* ---------- el() を通らない表示（バナー・数値の見出しなど） ---------- */
Object.assign(window.I18N.en.ui, {
  "防御": "Defense",
  "QS上昇！": "QS rising!"
});

/* ---------- HTMLに直接書いてある文字・バッジ ---------- */
Object.assign(window.I18N.en.ui, {
  "🔄 新しいバージョンがあります": "🔄 A new version is available",
  "タップで更新": "Tap to update",
  "▶ タップで進む": "▶ Tap to continue",
  "多犯性": "wide host range"
});

/* ---------- 特別演出のテロップ（js/fx.js） ---------- */
Object.assign(window.I18N.en.ui, {
  "高圧蒸気滅菌 ― 完了": "Steam sterilisation - complete",
  "抵抗性遺伝子を導入": "Introducing a resistance gene",
  "R遺伝子が組み込まれた": "The R gene is in place",
  "過敏感反応": "Hypersensitive response",
  "感染部位の細胞死で封じ込める": "Cell death at the infection site seals it in",
  "地温を上げて消毒する": "Raising the soil temperature",
  "土の中の病原体が減った": "Fewer pathogens left in the soil"
});

/* ---------- 対戦ログの追加分 ---------- */
Object.assign(window.I18N.en.ui, {
  "{p} → {c}": "{p} → {c}",
  "{n} → {p} HP −{d}": "{n} → {p} HP -{d}",
  "{n} → {p} HP −{d}（{note}）": "{n} → {p} HP -{d} ({note})"
});
