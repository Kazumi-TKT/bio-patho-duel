# 画像生成AI用プロンプト集（BIO-PATHO DUEL）

カード・植物・天候のイラストを、画像生成AIで少しずつ作っていくための英語プロンプト集です。
絵柄をそろえるため、**まず「共通スタイル」を各プロンプトの前に必ず付けて**ください。

## 使い方

1. 下の「共通スタイル（STYLE）」をコピーする
2. 作りたいカードの「SUBJECT」をそのうしろにつなげる
3. 最後に「共通の禁止事項（NEGATIVE）」をつける
4. できた画像を `images/cards/` に **カードIDのファイル名** で保存する（例：`DIS-001.webp`）

```
<STYLE> + <SUBJECT> + <NEGATIVE>
```

## サイズと保存先

| 種類 | 保存先 | ファイル名 | 推奨サイズ | 目安の容量 |
|---|---|---|---|---|
| カード | `images/cards/` | カードID（例 `DIS-001.webp`） | 512 × 512 px | 1枚 50 KB 以下 |
| 植物 | `images/plants/` | `tomato.webp` `cabbage.webp` `rice.webp` `grape.webp` | 512 × 512 px | 1枚 50 KB 以下 |
| 天候 | `images/weather/` | `sunny.webp` `humid.webp` `rain.webp` `dry.webp` | 720 × 1280 px（縦） | 1枚 150 KB 以下 |

WebPへの変換は、画像を `squoosh.app` などにドラッグして「WebP・品質75前後」で書き出すのが簡単です。
画像がまだ無いカードは、ゲーム側が自動で絵文字と色のカードを表示するので、**1枚ずつ足していけば大丈夫**です。

---

## 共通スタイル（STYLE）

すべての画像の冒頭に付けます。

```
Scientific botanical illustration in a semi-realistic digital painting style, soft painterly brush texture
with clean edges, educational textbook plate feeling. Muted earthy palette of deep greens, warm browns and
pale cream, with a single luminous accent colour. Soft directional light from the upper left, gentle
rim light, low-contrast dark desaturated background with a subtle vignette and shallow depth of field.
Square 1:1 composition, single clearly readable subject centred with generous margins, no border frame.
Calm, serious and precise mood suitable for a university teaching material.
```

## 共通の禁止事項（NEGATIVE）

すべての画像の最後に付けます。

```
No text, no letters, no numbers, no captions, no labels, no watermark, no signature, no logo and no UI
elements anywhere in the image. Do not imitate any existing artwork, photograph, character, mascot,
brand or product design; this must be an original illustration. No human faces, no real people.
No gore, no horror imagery.
```

画像生成AIにネガティブプロンプト欄がある場合は、次を入れておくと安定します。

```
text, letters, watermark, signature, logo, frame, border, collage, multiple panels, cartoon mascot,
cute anthropomorphic character, human face, blurry, oversaturated, neon colours
```

---

## 病害要因カード（disease_agent）

病気の症状、または顕微鏡で見た姿を描きます。学習の助けになるよう、**実際に畑で目にする病徴**を中心にします。

### DIS-001　トマト斑葉細菌病菌 — `images/cards/DIS-001.webp`

```
SUBJECT: A close-up of a tomato leaflet and a green tomato fruit covered with many small dark brown to
black angular spots, each spot surrounded by a narrow yellow halo. A few droplets of rain water rest on
the leaf surface and one droplet is splashing, suggesting rain-splash spread. Veins of the leaf visible,
slight water-soaked appearance around the youngest lesions.
```

### DIS-002　青枯病菌 — `images/cards/DIS-002.webp`

```
SUBJECT: A tomato plant wilting suddenly while its leaves are still deep green, drooping from the top,
planted in warm moist dark soil. Beside it, a cut cross-section of the stem shows browned vascular
tissue, and a thin thread of milky white bacterial ooze is streaming from the cut surface into a glass
of clear water. Heat haze feeling, strong summer light.
```

### DIS-003　黒腐病菌 — `images/cards/DIS-003.webp`

```
SUBJECT: A cabbage outer leaf with a large V-shaped yellow chlorotic lesion spreading inward from the
leaf margin, the veins inside the lesion turning black and net-like. Tiny water droplets along the leaf
edge at the hydathodes where the bacteria enter. Blue-green waxy cabbage leaf surface.
```

### DIS-004　根こぶ病菌 — `images/cards/DIS-004.webp`

```
SUBJECT: The root system of a cabbage plant pulled from wet acidic soil, the roots swollen into large
irregular club-shaped and spindle-shaped galls, pale cream and tan coloured, some beginning to rot.
Soil crumbs cling to the galls. Above, the base of a wilting cabbage. Cool damp earth atmosphere.
```

### DIS-005　いもち病菌 — `images/cards/DIS-005.webp`

```
SUBJECT: Rice leaves bearing spindle-shaped blast lesions with grey-white necrotic centres and brown
margins. In a softly glowing inset circle in one corner, a microscopic view of a dark pyriform conidium
germinating and forming a dome-shaped appressorium pressing against the leaf surface. Misty humid
rice paddy in the far background, very soft.
```

### DIS-006　白葉枯病菌 — `images/cards/DIS-006.webp`

```
SUBJECT: Rice leaf blades drying and bleaching to a straw white colour from the leaf tip and along the
margins downward, with wavy yellow boundaries between dead and living tissue. Wind-bent rice plants and
standing flood water in the background after a typhoon, grey sky, water droplets on the leaves.
```

### DIS-007　ブドウべと病菌 — `images/cards/DIS-007.webp`

```
SUBJECT: The underside of a grapevine leaf covered with a downy white fluffy fungal growth, and on the
upper side pale translucent yellow oil-spot lesions seen against the light. A heavy rain droplet sits on
the leaf. In a soft glowing inset circle, a branched tree-like sporangiophore bearing lemon-shaped
sporangia. Humid vineyard, cool damp light.
```

### DIS-008　ブドウうどんこ病菌 — `images/cards/DIS-008.webp`

```
SUBJECT: A grape cluster and leaves dusted with a white powdery fungal coating that looks like scattered
flour, some young berries cracked and russeted beneath the powder. Dry warm air, soft shadows under a
vine canopy, no rain. In a faint inset circle, chains of barrel-shaped conidia on the leaf surface.
```

### DIS-009　灰色かび病菌 — `images/cards/DIS-009.webp`

```
SUBJECT: A ripe strawberry, a tomato fruit and a withered flower petal together, all collapsing into soft
brown rot and covered with a dense fuzzy grey-brown mould, releasing a faint cloud of dust-like spores.
Cool humid greenhouse atmosphere with condensation. Emphasise the wide host range by showing several
different kinds of produce in one still-life.
```

---

## 防御カード（defense）

植物の免疫のしくみを、**細胞のレベルで図解的に**描きます。

### DEF-001　FLS2受容体 — `images/cards/DEF-001.webp`

```
SUBJECT: A stylised cross-section of a plant cell surface. A receptor protein shaped like a curved
horseshoe of repeating units stands in the cell membrane and catches a short glowing peptide fragment
that has broken off from a bacterial flagellum floating nearby. From the inside end of the receptor a
chain of luminous green signal sparks travels into the cell. Clean diagrammatic but painterly.
```

### DEF-002　キチン受容体 — `images/cards/DEF-002.webp`

```
SUBJECT: A stylised plant cell membrane with two receptor proteins binding a short chain of sugar units
that has broken away from the wall of a fungal hypha drifting above. The fungal wall fragment glows
faintly amber; green signal light spreads inward from the receptors across the cell. Diagrammatic
painterly cross-section, calm teaching illustration.
```

### DEF-003　R遺伝子 Pto — `images/cards/DEF-003.webp`

```
SUBJECT: Inside a tomato cell, a compact protein shaped like a folded guard clamps tightly onto a small
intruding bacterial protein, and the moment of recognition bursts into a ring of warm golden light that
spreads through the cell. A double helix of DNA glows faintly in the nucleus behind, suggesting a
resistance gene. Heroic but quiet, diagrammatic painterly style.
```

### DEF-004　R遺伝子 Pi-ta — `images/cards/DEF-004.webp`

```
SUBJECT: Inside a rice leaf cell, a large elongated protein with a horseshoe-shaped domain closes around
a small fungal effector protein, triggering a sharp ring of golden-white light. Around the cell, rice
leaf tissue is depicted in cross-section with green chloroplasts. A faint glowing DNA strand in the
nucleus. Diagrammatic painterly style.
```

### DEF-005　サリチル酸シグナル — `images/cards/DEF-005.webp`

```
SUBJECT: A plant leaf seen from above with a cool pale blue-white luminous signal flowing out from one
infected spot through the veins to the whole leaf and down the stem to the other leaves, like glowing
sap. The glowing molecule is suggested abstractly as a small hexagonal ring of light floating above the
leaf. Calm, cool colour accent, systemic spreading feeling.
```

### DEF-006　ジャスモン酸／エチレンシグナル — `images/cards/DEF-006.webp`

```
SUBJECT: A wounded plant leaf with a torn edge, from which a warm amber-green luminous signal spreads
through the veins to the surrounding leaves. Small abstract glowing molecules drift upward from the
wound as a gas. Warm colour accent contrasting with a cool background, emphasising a wound-response
alarm travelling through the plant.
```

### DEF-007　過敏感反応（HR） — `images/cards/DEF-007.webp`

```
SUBJECT: A leaf surface where a small group of cells at the infection site has collapsed into a dry
dark brown pinpoint lesion, sharply bounded by a ring of bright living green tissue. The dead cells are
shown slightly translucent and shrunken, sealing the pathogen inside. Faint sparks of reactive oxygen
depicted as tiny pale blue points around the ring. Solemn, sacrificial mood.
```

---

## 共生・拮抗微生物カード（symbiont）

根と菌糸、根圏のようすを描きます。病害要因カードと違い、**明るく健全な色調**にして区別します。

### SYM-001　アーバスキュラー菌根菌 — `images/cards/SYM-001.webp`

```
SUBJECT: A cutaway view of a plant root in warm dark soil. Fine fungal hyphae extend far into the soil
and enter the root, where inside one cortical cell a delicate tree-like branching structure fills the
cell interior, glowing with a soft golden light that flows from the soil into the root. Round spores on
the external hyphae. Warm, cooperative, nourishing mood.
```

### SYM-002　リン酸可溶化細菌 — `images/cards/SYM-002.webp`

```
SUBJECT: Extreme close-up of a root surface in soil, with countless small rod-shaped bacteria clustered
around the root hairs. Tiny droplets of organic acid are released from the bacteria and dissolve a grey
mineral particle, releasing small glowing specks that drift toward the root. Earthy browns with a pale
mineral blue accent.
```

### SYM-003　根粒菌 — `images/cards/SYM-003.webp`

```
SUBJECT: The root system of a legume plant bearing many rounded pink-red nodules, one nodule cut open to
reveal a deep pink interior. Fine root hairs curl around a thread of bacteria entering the root. Faint
blue nitrogen symbols are suggested abstractly as small drifting light particles from the air into the
nodule. Warm soil, healthy roots.
```

### SYM-004　PGPB（植物成長促進細菌） — `images/cards/SYM-004.webp`

```
SUBJECT: A healthy young seedling with vigorous white roots, surrounded in the rhizosphere by a dense
glowing film of beneficial bacteria. From the roots a faint protective green aura rises up the stem to
the leaves, suggesting that defence is being primed in distant tissue. Bright, clean, hopeful atmosphere.
```

### SYM-005　捕食性細菌 — `images/cards/SYM-005.webp`

```
SUBJECT: Microscopic scene: a very small comma-shaped bacterium with a single long flagellum attacking a
much larger rod-shaped bacterium, boring through its outer envelope and multiplying inside the swollen
host cell, which is becoming rounded and translucent. Cool clinical blue-green palette, electron
microscope feeling rendered as a painting.
```

### SYM-006　クオラムクエンチング菌 — `images/cards/SYM-006.webp`

```
SUBJECT: Microscopic scene of a crowded bacterial colony releasing small glowing ring-shaped signal
molecules between cells. A different bacterium in the centre releases an enzyme that breaks these rings
apart, and the broken fragments fade to grey as the surrounding glow dims and the colony falls silent.
Contrast between glowing and extinguished signals.
```

---

## 分泌物質／代謝産物カード（metabolite）

目に見えない分子の働きを、**抽象的な光や形**で表します。

### MET-001　細胞壁分解酵素 — `images/cards/MET-001.webp`

```
SUBJECT: Microscopic cross-section of a plant cell wall shown as a dense woven mesh of fibres. Small
enzyme molecules, painted as compact faceted shapes with a glowing active cleft, cut the fibres apart
and open a ragged tunnel through the wall. Loose sugar fragments drift away from the breach.
Cool green wall against a warm amber enzyme glow.
```

### MET-002　エフェクター AvrPto — `images/cards/MET-002.webp`

```
SUBJECT: A rod-shaped bacterium pressed against a plant cell, extending a fine needle-like injection
apparatus through the plant cell wall and membrane. A small glowing protein travels down the needle into
the plant cell and clamps onto the inner end of a receptor protein, whose green warning light is dimming
and going out. Tense, stealthy mood, amber intruder against fading green.
```

### MET-003　エフェクター AVR-Pita — `images/cards/MET-003.webp`

```
SUBJECT: A fungal infection hypha penetrating a rice leaf cell, and from its tip a small glowing protein
is released and drifts into the plant cell interior toward the nucleus. The plant cell's green defence
glow dims where the protein passes. Painterly microscopic cross-section, amber intruder light.
```

### MET-004　エフェクター変異 — `images/cards/MET-004.webp`

```
SUBJECT: Two versions of the same small protein side by side: the left one complete and glowing, the
right one with a part of its surface changed and dulled, so that a watching guard protein's recognition
beam passes through it without catching. A faint strand of DNA behind shows one segment altered.
Idea of escaping recognition by changing shape.
```

### MET-005　バイオフィルム形成 — `images/cards/MET-005.webp`

```
SUBJECT: A dense community of bacteria embedded in a thick translucent glistening slime layer clinging
to the inner wall of a plant vessel, blocking the channel. The matrix shimmers like jelly and repels a
droplet of liquid from outside. Cross-section of the plant stem vessel visible around it. Claustrophobic,
clogged, viscous feeling.
```

---

## 天候カード（environment）

### ENV-001　天候の変化 — `images/cards/ENV-001.webp`

```
SUBJECT: One wide agricultural landscape split seamlessly into four moods from left to right: bright dry
sunshine, heavy humid haze, falling rain, and cracked dry soil, blending into each other like a single
continuous sky. A small field of crops stands in the middle ground under the changing sky. Sense of
weather shifting over a farm.
```

---

## 肥料カード（fertilizer）

### FER-001　窒素肥料 — `images/cards/FER-001.webp`

```
SUBJECT: A hand-held scoop of pale granular fertiliser being spread over dark soil at the base of a crop.
Behind it the same crop grown lush and overly soft with large dark green floppy leaves crowded together,
shaded and poorly ventilated. Subtle feeling that too much of a good thing invites trouble.
```

### FER-002　カルシウム資材 — `images/cards/FER-002.webp`

```
SUBJECT: White powdered lime scattered over dark field soil, with an inset diagrammatic close-up of a
plant cell wall where pectin chains are cross-linked by small bright calcium points into a strong
lattice, like reinforcing bars. Clean white and warm brown palette, structural and solid feeling.
```

### FER-003　マメ科緑肥 — `images/cards/FER-003.webp`

```
SUBJECT: A field densely covered with flowering legume cover crop, part of it being turned into the soil
by cultivation so that the green plant material is mixed into rich dark earth. Earthworms and crumb
structure visible in the turned soil. Cycle-of-fertility mood, fresh green against deep brown.
```

---

## 農家カード（farmer）

人の顔は描かず、**手元や道具、畑のようす**で表現します。

### FRM-001　輪作・深耕 — `images/cards/FRM-001.webp`

```
SUBJECT: An aerial view of farm fields divided into strips planted with clearly different crops in
rotation, and in the foreground a deep furrow of freshly ploughed dark soil turned over in a clean
section, showing the deep soil profile. No people, no faces; only the land and the turned earth.
```

### FRM-002　防除（殺菌剤散布） — `images/cards/FRM-002.webp`

```
SUBJECT: A fine mist of spray drifting over crop rows from a sprayer nozzle seen close up, droplets
catching the light and settling evenly on the leaf surfaces. Only gloved hands holding the nozzle are
visible, no face. Early morning calm air, careful and precise working atmosphere.
```

---

## 特殊カード（special）

### SPC-001　抗菌作用（ファイトアレキシン） — `images/cards/SPC-001.webp`

```
SUBJECT: A grapevine leaf and a rice leaf cell seen in cross-section at the moment of attack: around the
point where a fungal hypha touches the surface, the plant cells fill with newly made glowing antimicrobial
compounds depicted as fine crystalline violet-blue particles, forming a bright chemical barrier that
stops the hypha. Defensive chemistry, cold luminous accent.
```

### SPC-002　耐性株 — `images/cards/SPC-002.webp`

```
SUBJECT: A petri dish seen from above with an antifungal disc in the centre; a clear inhibition zone
surrounds it, but a single resistant colony has grown right at the edge of the disc and is spreading
outward. In a faint inset, a membrane pump protein expelling small drug molecules out of a cell.
Clinical laboratory lighting, quiet warning mood.
```

### SPC-003　遺伝子組換え — `images/cards/SPC-003.webp`

```
SUBJECT: A young plantlet growing in a sterile glass culture vessel on a laboratory bench, with a faint
luminous DNA strand behind it in which one new segment is brightly highlighted and being inserted. On the
plantlet's cell surfaces, extra receptor proteins glow softly, suggesting a newly added ability to
detect pathogens. Clean cool laboratory palette with a warm accent on the new gene.
```

### SPC-004　オートクレーブ — `images/cards/SPC-004.webp`

```
SUBJECT: A heavy stainless steel laboratory autoclave with its thick round door open, hot white steam
pouring out, and a tray of glassware and culture flasks inside. A pressure gauge and the metallic sheen
of the chamber dominate. Everything inside is sterile and empty. Industrial, clean, final mood.
```

---

## 植物（512 × 512 px、`images/plants/`）

4種は**同じ構図**（健全な株を斜め前から、同じ背景）にそろえると、対戦画面で並べたときに見やすくなります。
共通スタイルのうしろに、次の一文を足してください。

```
COMMON FOR PLANTS: A single healthy vigorous plant portrait at the stage just before harvest, seen from
a slightly low three-quarter angle, roots not shown, growing in clean dark soil, isolated against the
same softly vignetted dark green background as the other plant cards.
```

### トマト（ナス科） — `images/plants/tomato.webp`

```
SUBJECT: A healthy tomato plant with compound serrated leaves, yellow star-shaped flowers and a truss of
glossy ripening red fruits, the stem covered with fine hairs and supported by a simple stake.
```

### キャベツ（アブラナ科） — `images/plants/cabbage.webp`

```
SUBJECT: A firm round cabbage head with thick blue-green waxy outer leaves spreading open at the base,
water beading on the waxy surface, growing low and solid in dark field soil.
```

### イネ（イネ科） — `images/plants/rice.webp`

```
SUBJECT: A clump of rice plants with upright narrow leaves and heavy drooping golden panicles of grain,
standing in shallow flooded paddy water that reflects the sky faintly.
```

### ブドウ（ブドウ科） — `images/plants/grape.webp`

```
SUBJECT: A grapevine with a thick gnarled woody trunk and shredding bark, broad lobed leaves, curling
tendrils and one heavy cluster of dark purple grapes with a soft bloom on the skins.
```

---

## 天候（720 × 1280 px 縦、`images/weather/`）

対戦画面の**背景**になります。主役はカードなので、**中央をあけた、コントラストの低い落ち着いた絵**にしてください。
共通スタイルの「Square 1:1 composition」の部分を、次に置き換えます。

```
COMMON FOR WEATHER: Vertical 9:16 composition for a phone screen background. Wide agricultural landscape
seen from a low viewpoint with a large expanse of sky. Keep the central area simple, low-contrast and
uncluttered so that interface elements placed on top stay readable. Darker and more muted than a normal
illustration, atmospheric depth, no foreground objects in the middle of the frame.
```

### 晴天 — `images/weather/sunny.webp`

```
SUBJECT: A calm sunlit farm field under a clear pale blue sky with high thin clouds near the horizon,
dry leaf surfaces, crisp shadows, warm golden light from the upper right, air shimmering slightly
above the rows of crops.
```

### 高温多湿 — `images/weather/humid.webp`

```
SUBJECT: A sultry summer field under a heavy whitish sky, thick humid haze blurring the distance,
condensation and heat shimmer, still air, saturated deep greens darkened by moisture, the faint glow
of sun behind a layer of vapour.
```

### 長雨 — `images/weather/rain.webp`

```
SUBJECT: A field under continuous grey rain, long streaks of falling water, puddles and splashing
droplets on soaked soil between the rows, leaves bent and dripping, cool blue-grey light, low heavy
clouds covering the whole sky.
```

### 乾燥 — `images/weather/dry.webp`

```
SUBJECT: A parched field under a bleached pale sky, cracked dry soil in a polygonal pattern, dust
drifting low over the ground, crops slightly rolled and dulled by drought, long hard shadows, warm
sandy ochre palette.
```

---

## 作るときのコツ

- **1枚ずつでかまいません。** 画像のないカードは絵文字と色で表示されるので、途中の状態でもゲームは動きます。
- **順番は「病害要因 → 植物 → 天候 → その他」がおすすめ**です。対戦中によく見える場所から埋まっていきます。
- 同じAI・同じモデル・同じ設定で作ると絵柄がそろいます。シード値を固定できるツールなら、**カード種類ごとに同じシード**を使うとさらに安定します。
- 生成した画像は 512 × 512 px に縮小してから WebP（品質70〜80）で保存してください。1枚50KBを超えるときは品質を下げます。
- 症状の描写は、できれば**手元の植物病理学の教科書や病害図鑑の写真と見比べて**から採用してください。画像生成AIは病徴をもっともらしく描きますが、細部が実際と違うことがあります。教材として配る場合はとくに注意してください。
- うまくいかないときは、SUBJECT の文を短くして「何を見せたいか」を1文に絞ると安定します。
