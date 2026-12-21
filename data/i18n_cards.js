/* =====================================================================
 * i18n_cards.js ― カード・植物・天候・NPC の英訳
 *
 *  カードIDをキーに、name / text.basic / text.synergy / flavor /
 *  study / simplified / keywords を差し替えます。
 *  ここに無いカードは日本語のまま表示されます（自作カードなど）。
 *
 *  用語の対応：影響=Impact／病害スロット=disease slot／自陣スロット=field slot
 *  防御レベル=Defense／捨て札=discard pile／山札=deck／手番=turn
 * ===================================================================== */
window.I18N = window.I18N || {};
window.I18N.en = window.I18N.en || {};
window.I18N.en.cards = {};
window.I18N.en.plants = {};
window.I18N.en.weather = {};
window.I18N.en.npcs = {};

/* ---------- 病害要因 1〜8 ---------- */
Object.assign(window.I18N.en.cards, {

  "DIS-001": {
    name: "Tomato bacterial speck (Pseudomonas syringae pv. tomato)",
    text: {
      basic: "Enters the opponent's disease slot. Impact 4 (host: Tomato). PAMP: flg22.",
      synergy: "If AvrPto is in your discard pile, Impact +1 on entry."
    },
    flavor: "Small black specks on the leaves, spread by rain splash.",
    study: "A Gram-negative bacterium that causes bacterial speck of tomato, producing small dark brown spots on leaves and fruit. It thrives in cool, wet conditions and spreads through rain splash and handling during cultivation. Using a type III secretion system, it injects effectors such as AvrPto into plant cells to suppress PTI. Strain DC3000 is one of the best-known model pathogens in plant immunity research.",
    simplified: "Real pathogens secrete many effectors continuously, but the game represents effectors as a separate card (AvrPto).",
    keywords: ["type III secretion system", "AvrPto", "flg22", "coronatine"]
  },

  "DIS-002": {
    name: "Bacterial wilt (Ralstonia solanacearum)",
    text: {
      basic: "Enters the opponent's disease slot. Impact 5 (host: Tomato). Its flg22 is poorly recognised by FLS2, so it ignores PTI.",
      synergy: "If your QS is 6 or higher, Impact +1 on entry (QS drives heavy exopolysaccharide production)."
    },
    flavor: "Sudden wilting in hot weather. Survives long in the soil.",
    study: "A soilborne bacterium that enters through root wounds, multiplies in the xylem and blocks the water-conducting vessels, causing plants to wilt suddenly. It is most damaging in hot weather and survives for long periods in soil, which makes it hard to control. The flg22 region of its flagellin differs in sequence and is reported to be poorly recognised by FLS2. Quorum sensing (the phc system) regulates production of virulence factors such as exopolysaccharide. Grafting onto resistant rootstocks is a standard countermeasure.",
    simplified: "The real host range is very wide (many plant families), but the game assigns Tomato as its host. The lifestyle classification is also simplified.",
    keywords: ["xylem", "wilt", "grafting", "phc system", "exopolysaccharide"]
  },

  "DIS-003": {
    name: "Black rot (Xanthomonas campestris pv. campestris)",
    text: {
      basic: "Enters the opponent's disease slot. Impact 4 (host: Cabbage). PAMP: flg22.",
      synergy: "If a cell wall degrading enzyme is in your discard pile, Impact +1 on entry."
    },
    flavor: "V-shaped yellowing from the leaf margin, with blackened veins.",
    study: "A bacterium causing black rot of brassica crops. It enters through hydathodes at the leaf margin, moves into the xylem, and produces V-shaped yellow lesions from the leaf edge with blackened veins. It can be seed-transmitted, so clean seed, hot-water seed treatment and crop rotation are the basic countermeasures. Quorum sensing using the signal molecule DSF regulates production of cell wall degrading enzymes.",
    simplified: "The lifestyle classification is simplified.",
    keywords: ["hydathode", "V-shaped lesion", "seed transmission", "DSF"]
  },

  "DIS-004": {
    name: "Clubroot (Plasmodiophora brassicae)",
    text: {
      basic: "Enters the opponent's disease slot. Impact 5 (host: Cabbage).",
      synergy: "[Counter] If a calcium amendment is in the opponent's discard pile, Impact -1 on entry (lime raises soil pH)."
    },
    flavor: "Roots swell into galls and can no longer take up water.",
    study: "An obligately parasitic protist that infects brassica roots and makes them swell into galls. The galls interfere with water and nutrient uptake, so plants wilt on sunny afternoons. Resting spores survive in soil for very long periods (reported at over ten years) and the disease is favoured by acidic, poorly drained soils. Control combines liming to correct soil pH, resistant cultivars, improved drainage and bait crops.",
    simplified: "Treated as having no PAMP in the game.",
    keywords: ["resting spore", "zoospore", "root hair infection", "soil pH", "clubroot-resistant cultivar"]
  },

  "DIS-005": {
    name: "Rice blast (Pyricularia oryzae)",
    text: {
      basic: "Enters the opponent's disease slot. Impact 4 (host: Rice). PAMP: chitin.",
      synergy: "If the opponent's plant is Rice, Impact +1 (adaptation to its host) and the -1 from rice silica is cancelled. If the opponent has excess nitrogen, a further Impact +1."
    },
    flavor: "Bursts through the leaf with the pressure of an appressorium.",
    study: "The fungus behind rice blast, the single most important disease of rice. When a spore lands on a leaf it forms an appressorium, builds up enormous turgor pressure inside it, and punches through the leaf epidermis. Outbreaks follow cool summers and long rainy spells that keep leaves wet, and heavy nitrogen fertilisation also increases disease. The effector AVR-Pita is recognised in rice carrying the resistance gene Pi-ta, triggering ETI.",
    simplified: "Rice blast is highly adapted to rice and cannot infect other crops; the game expresses this as 'Impact +1 against its host, Rice'. Silicon application really does reduce blast, but because blast is rice's most serious disease it cannot be stopped by silicon alone, so the totals still leave Impact 4 against rice.",
    keywords: ["appressorium", "leaf and panicle blast", "AVR-Pita", "Magnaporthe oryzae", "silicon"]
  },

  "DIS-006": {
    name: "Bacterial blight (Xanthomonas oryzae pv. oryzae)",
    text: {
      basic: "Enters the opponent's disease slot. Impact 4 (host: Rice). PAMP: flg22.",
      synergy: "If the weather is Prolonged rain, your QS +1 (it spreads after typhoons and flooding)."
    },
    flavor: "Leaves dry out white from the margin. Common after typhoons.",
    study: "The bacterium causing bacterial blight of rice. It enters through hydathodes or wounds, multiplies in the xylem, and causes leaves to dry out white from the margin inward. Outbreaks follow the wounding caused by typhoons and flooding. It uses TAL effectors to induce rice sugar transporter genes (SWEET genes) and obtain nutrients. The resistance gene Xa21 encodes a receptor kinase that recognises a bacterial molecule.",
    simplified: "The lifestyle is treated as biotrophic.",
    keywords: ["TAL effector", "SWEET", "Xa21", "xylem"]
  },

  "DIS-007": {
    name: "Grapevine downy mildew (Plasmopara viticola)",
    text: {
      basic: "Enters the opponent's disease slot. Impact 4 (host: Grape).",
      synergy: "If the opponent has a chitin receptor on their field, draw 1 card (oomycete cell walls are not mainly chitin)."
    },
    flavor: "White frost-like growth on the leaf underside; zoospores swim in rain.",
    study: "An oomycete that causes downy mildew of grapevine. Oomycetes look like moulds but are not fungi: they are closer to brown algae and diatoms, and their cell walls are built mainly from cellulose and glucans. This one is an obligate parasite that can only take nutrients from living cells; its zoospores swim in rain droplets and infect through stomata. It invaded Europe from North America in the nineteenth century and caused enormous damage, which led to the use of Bordeaux mixture, a blend of copper sulfate and lime.",
    simplified: "Oomycetes do have PAMPs, but the game has no matching PRR card, so this one is treated as having none.",
    keywords: ["oomycete", "zoospore", "Bordeaux mixture", "stomatal infection"]
  },

  "DIS-008": {
    name: "Grapevine powdery mildew (Erysiphe necator)",
    text: {
      basic: "Enters the opponent's disease slot. Impact 3 (host: Grape). PAMP: chitin. Strengthened by Dry weather, weakened by Prolonged rain.",
      synergy: "If a resistant strain is in your discard pile, Impact +1 on entry (the problem of fungicide resistance)."
    },
    flavor: "A colony like dusted white powder. It dislikes rain.",
    study: "An obligately parasitic fungus causing powdery mildew of grapevine. Its hyphae spread across the plant surface and push haustoria into epidermal cells to draw out nutrients. Unlike most diseases, its spores can germinate and infect without leaf wetness, and rain tends to damage or wash the spores away. Sulfur has been used against it for centuries, and the emergence of strains resistant to certain fungicides is now a problem.",
    simplified: "Being strengthened by dry weather is a simplification of the fact that it can infect without leaf wetness.",
    keywords: ["haustorium", "superficial growth", "sulfur fungicide", "fungicide resistance"]
  }

});

/* ---------- 灰色かび病菌と防御カード ---------- */
Object.assign(window.I18N.en.cards, {

  "DIS-009": {
    name: "Grey mould (Botrytis cinerea)",
    text: {
      basic: "Enters the opponent's disease slot. Impact 3 (host: all). PAMP: chitin.",
      synergy: "If the opponent is in the SA state, Impact +1 on entry (when SA dominates, JA-based defence weakens)."
    },
    flavor: "A grey mould that will settle on almost any plant.",
    study: "A necrotrophic fungus with a very wide host range, infecting over 200 plant species. It kills plant cells first with toxins, cell wall degrading enzymes and oxalic acid, then feeds on them. It is most damaging in cool, humid greenhouse production, entering through petals, wounds and senescing tissue and forming grey masses of spores. Ventilation to manage humidity and removal of diseased parts and crop debris are the basic countermeasures. Because necrotrophs can actually exploit plant cell death, the hypersensitive response is thought to be of little use against them.",
    simplified: "",
    keywords: ["necrotroph", "wide host range", "oxalic acid", "postharvest disease"]
  },

  "DEF-001": {
    name: "FLS2 receptor",
    text: {
      basic: "Place on your field. Halves the Impact of disease units carrying flg22 (PTI).",
      synergy: "If a chitin receptor is on your field, Defense +1 (several PRRs on watch)."
    },
    flavor: "Spots a fragment of bacterial flagellum and raises the alarm.",
    study: "FLS2 is a pattern recognition receptor (PRR) at the cell surface that recognises a conserved 22-amino-acid stretch (flg22) of bacterial flagellin. On recognition it forms a complex with the co-receptor BAK1 and triggers defence responses known as PTI: a burst of reactive oxygen species, MAP kinase activation and callose deposition. Many pathogenic bacteria use effectors to try to shut this pathway down.",
    simplified: "The effect of PTI is expressed as 'halves the Impact'.",
    keywords: ["PRR", "flg22", "BAK1", "PTI", "MAMP/PAMP"]
  },

  "DEF-002": {
    name: "Chitin receptor (CEBiP / CERK1)",
    text: {
      basic: "Place on your field. Halves the Impact of disease units carrying chitin (fungi) (PTI).",
      synergy: "If an FLS2 receptor is on your field, Defense +1."
    },
    flavor: "Senses fragments of fungal cell wall.",
    study: "Chitin is the main component of fungal cell walls, and plants recognise its fragments (chitin oligosaccharides) as a PAMP. In rice, CEBiP binds chitin and works together with the receptor kinase OsCERK1 to transmit the defence signal; in Arabidopsis the pair is LYK5 and CERK1. Pathogens such as rice blast have ways of masking their chitin to escape this recognition.",
    simplified: "The combination of receptors differs between plant species, but they are combined into one card here.",
    keywords: ["chitin", "CEBiP", "CERK1", "LysM domain"]
  },

  "DEF-003": {
    name: "R gene Pto",
    text: {
      basic: "Place on your field. If a unit carrying AvrPto is in your disease slot, ETI is triggered: that unit's Impact -4, its effector is removed, and Defense +1.",
      synergy: "If your plant is Tomato, draw 1 card."
    },
    flavor: "The sentry that sees through AvrPto.",
    study: "Pto is a resistance gene from wild tomato that encodes a protein kinase. It binds the bacterial speck effector AvrPto (and AvrPtoB) and, working with the NLR protein Prf, triggers ETI. ETI produces a strong defence accompanied by the hypersensitive response, holding pathogen growth in check. It is the classic demonstration of the gene-for-gene hypothesis at the molecular level.",
    simplified: "In reality Pto needs Prf to work, but the two are combined into one card.",
    keywords: ["gene-for-gene hypothesis", "Prf", "NLR", "ETI"]
  },

  "DEF-004": {
    name: "R gene Pi-ta",
    text: {
      basic: "Place on your field. If a unit carrying AVR-Pita is in your disease slot, ETI is triggered: that unit's Impact -4, its effector is removed, and Defense +1.",
      synergy: "If your plant is Rice, draw 1 card."
    },
    flavor: "The rice shield that recognises AVR-Pita from the blast fungus.",
    study: "Pi-ta is a rice blast resistance gene encoding an NLR (NBS-LRR) protein. It recognises the blast effector AVR-Pita and triggers ETI. In the field, isolates in which the AVR-Pita gene has mutated or been lost appear and break the resistance. Making a resistant cultivar last therefore depends on careful breeding and cropping strategy.",
    simplified: "",
    keywords: ["NLR", "resistance breakdown", "AVR-Pita", "ETI"]
  },

  "DEF-005": {
    name: "Salicylic acid (SA) signalling",
    text: {
      basic: "Biotrophic units in your disease slot get Impact -2, hemibiotrophic units Impact -1. Defense +1. You enter the SA state (JA cards are weakened).",
      synergy: "[Counter] If you are in the JA state, the values are halved (SA/JA antagonism)."
    },
    flavor: "The defence signal that works against parasites of living cells.",
    study: "Salicylic acid (SA) is the plant hormone at the centre of defence against biotrophic and hemibiotrophic pathogens. As SA accumulates, genes for PR proteins are induced through the transcriptional co-regulator NPR1 and others. SA is also involved in systemic acquired resistance (SAR), in which resistance spreads from an infected leaf to the whole plant. The SA and JA pathways often suppress one another, so strengthening one weakens the other.",
    simplified: "The antagonism is expressed as 'the other pathway is halved until the end of your next turn'.",
    keywords: ["NPR1", "PR protein", "SAR", "SA/JA antagonism"]
  },

  "DEF-006": {
    name: "Jasmonic acid / ethylene (JA/ET) signalling",
    text: {
      basic: "Necrotrophic units in your disease slot get Impact -2. Defense +1. You enter the JA state (SA cards are weakened).",
      synergy: "With Tomato the values are doubled (systemin). [Counter] In the SA state they are halved. If PGPB is on your field, Defense +1 (induced systemic resistance)."
    },
    flavor: "The defence signal that works against those who kill cells and feed on them.",
    study: "Jasmonic acid (JA) and ethylene (ET) are the plant hormones at the centre of defence against necrotrophic pathogens and chewing insects. When wounding or infection triggers JA production, genes for defence proteins and secondary metabolites are induced. JA and ET are also involved in most cases of induced systemic resistance (ISR) elicited by beneficial root bacteria. The pathway is mutually antagonistic with the SA pathway.",
    simplified: "The roles of JA and ET are combined into a single card.",
    keywords: ["JA-Ile", "COI1", "ISR", "SA/JA antagonism"]
  },

  "DEF-007": {
    name: "Hypersensitive response (HR)",
    text: {
      basic: "Remove one unit from your disease slot. The cost: your HP -2, and one of your field slots is unusable for 2 turns. It backfires against necrotrophs (the unit is not removed and gains Impact +1).",
      synergy: "If you are in the SA state, Defense +1."
    },
    flavor: "Killing the infected cells yourself, to seal the pathogen in.",
    study: "The hypersensitive response (HR) halts the spread of a pathogen by killing the cells at the infection site quickly, and it often accompanies ETI. It is highly effective against biotrophic pathogens that feed on living cells. Necrotrophic pathogens such as grey mould, on the other hand, obtain nutrients by killing cells, so they can exploit cell death; HR has been reported to help rather than hinder their infection.",
    simplified: "The cost of losing one's own tissue is expressed as 'HP -2 and a field slot out of use'.",
    keywords: ["programmed cell death", "ETI", "reactive oxygen species", "local lesion"]
  }

});

/* ---------- 共生微生物と分泌物質 ---------- */
Object.assign(window.I18N.en.cards, {

  "SYM-001": {
    name: "Arbuscular mycorrhizal fungus",
    text: {
      basic: "Place on your field. HP +2. While it stays on your field, HP +1 at each of your end phases (phosphorus supply).",
      synergy: "If a phosphate-solubilising bacterium is on your field, the healing is doubled. [Counter] No effect with Cabbage; halved with Rice."
    },
    flavor: "Builds arbuscules inside the root and delivers phosphorus.",
    study: "Arbuscular mycorrhizal fungi (phylum Glomeromycota) live in symbiosis with the roots of most land plants (reported at 70-80 per cent). They form tree-like structures called arbuscules inside root cortical cells, pass on phosphorus and other nutrients gathered from the soil, and receive sugars and lipids from photosynthesis in return. Some plants, including the brassicas, do not form mycorrhizas, and colonisation is also low in flooded paddy fields.",
    simplified: "",
    keywords: ["arbuscule", "Glomeromycota", "phosphate", "symbiosis"]
  },

  "SYM-002": {
    name: "Phosphate-solubilising bacterium",
    text: {
      basic: "Place on your field. HP +1, Cost +1 this turn.",
      synergy: "If an arbuscular mycorrhizal fungus is on your field, a further HP +1 (and the fungus's healing is doubled)."
    },
    flavor: "Dissolves phosphorus locked in the soil so the plant can use it.",
    study: "Much of the phosphorus in soil is bound to calcium, iron or aluminium in forms plants cannot take up. Phosphate-solubilising bacteria secrete organic acids and phosphatases that convert this phosphorus into available forms. Species of Pseudomonas and Bacillus are well known, and combining them with mycorrhizal fungi has been reported to improve plant phosphorus uptake further.",
    simplified: "",
    keywords: ["organic acid", "phosphatase", "rhizosphere", "biofertiliser"]
  },

  "SYM-003": {
    name: "Rhizobium (nodule bacterium)",
    text: {
      basic: "Place on your field. HP +1 (nitrogen fixation). Special: when played, and at each of your end phases while it stays on your field, every player whose plant is Grape (including you) loses 1 HP.",
      synergy: "If a legume green manure is in your discard pile, HP +1. While it is on your field, the healing from legume green manure is doubled."
    },
    flavor: "Forms nodules on legume roots and fixes nitrogen from the air.",
    study: "Rhizobia are Gram-negative bacteria that form nodules on legume roots and convert atmospheric nitrogen into ammonia (nitrogen fixation). Sensing flavonoids released by the plant, they produce signals called Nod factors that trigger nodule formation. Inside the nodule the enzyme nitrogenase does the work while leghaemoglobin regulates the oxygen concentration. Tomato, cabbage, rice and grape are not legumes, so they form no nodules and instead receive nitrogen through legume green manure. Crown gall of grapevine, incidentally, is caused by the related Allorhizobium vitis (formerly Agrobacterium vitis / Rhizobium vitis), a different species from the nodule-forming rhizobia.",
    simplified: "The grapevine crown gall bacterium (Allorhizobium vitis) is a separate species from the rhizobia, but the game combines them as relatives in one card and expresses this with the special effect that Grape loses HP.",
    keywords: ["nitrogen fixation", "root nodule", "Nod factor", "nitrogenase", "crown gall"]
  },

  "SYM-004": {
    name: "PGPB (plant growth-promoting bacteria)",
    text: {
      basic: "Place on your field. Defense +2 (induced systemic resistance).",
      synergy: "[Counter] If a predatory bacterium is on either field, the effect is halved."
    },
    flavor: "Settles around the roots and wakes the plant's defences.",
    study: "Plant growth-promoting bacteria (PGPB / PGPR) live around the roots in the rhizosphere and support plant growth by producing plant hormones, solubilising nutrients and competing with pathogens. Some fluorescent pseudomonads and bacilli also elicit induced systemic resistance (ISR), raising resistance in distant tissues such as leaves. ISR does not act on the pathogen directly; its hallmark is putting the plant's defences into a primed state.",
    simplified: "PGPB include Gram-positive bacteria too, but the game models them on Gram-negative fluorescent pseudomonads.",
    keywords: ["PGPR", "ISR", "priming", "rhizosphere"]
  },

  "SYM-005": {
    name: "Predatory bacterium (Bdellovibrio)",
    text: {
      basic: "Place on your field. Gram-negative units in your disease slot get Impact -2. Double-edged: it also eats your own PGPB on your field (removing it).",
      synergy: "If a quorum-quenching bacterium is on your field, a further Impact -1 on Gram-negative units."
    },
    flavor: "A tiny predator that slips inside other bacteria and eats them.",
    study: "Bdellovibrio bacteriovorus is a small bacterium that preys on other Gram-negative bacteria. It invades the periplasm between the prey's outer membrane and cell wall, multiplies inside, then bursts out. Its use for biological control of plant pathogenic bacteria is being studied, but because it is not selective about its prey it may also attack beneficial Gram-negative bacteria.",
    simplified: "",
    keywords: ["predatory bacterium", "periplasm", "biological control"]
  },

  "SYM-006": {
    name: "Quorum-quenching bacterium",
    text: {
      basic: "Place on your field. Opponent's QS -3. While it stays on your field, the opponent's QS -1 at each of your end phases.",
      synergy: "If the opponent's QS is 6 or higher, Gram-negative units in your disease slot get Impact -1."
    },
    flavor: "Breaks down the signals bacteria send each other, and silences them.",
    study: "Quorum sensing (QS) is the mechanism by which bacteria sense the density of their own kind from the concentration of signal molecules and, above a threshold, switch on genes for virulence factors all at once. Quorum quenching stops QS by degrading those signal molecules or blocking their action. The AHL lactonase (AiiA) of Bacillus species, for example, degrades AHL-type signals and is known to weaken the virulence of soft rot bacteria.",
    simplified: "In reality QS signal molecules differ between bacteria (AHL, DSF, 3-OH PAME and others), and no single degrading enzyme works on all of them.",
    keywords: ["AHL", "AiiA", "quorum quenching", "biological control"]
  },

  "MET-001": {
    name: "Cell wall degrading enzymes",
    text: {
      basic: "One unit you have sent in gets Impact +1.",
      synergy: "While QS is active (your QS is 6 or higher), +2 instead. If the target is a soft rot bacterium, a further Impact +2 (soft rot bacteria secrete these enzymes in quantity)."
    },
    flavor: "Breaks down pectin and cellulose to open a way in.",
    study: "Many pathogens secrete cell wall degrading enzymes such as pectinases, cellulases and xylanases to break through plant cell walls, gaining entry and nutrients. In soft rot and black rot bacteria, production of these enzymes is controlled by quorum sensing, so they are released together once cell density is high enough. The fragments of degraded cell wall are themselves a danger signal (DAMP) to the plant.",
    simplified: "",
    keywords: ["pectinase", "cellulase", "DAMP", "quorum sensing"]
  },

  "MET-002": {
    name: "Effector AvrPto",
    text: {
      basic: "Gives AvrPto to one unit you have sent in (it no longer suffers PTI). Disables the opponent's PRR receptors for 2 turns and lowers the opponent's Defense by 1. Note: if the opponent has R gene Pto on their field, ETI is triggered instead and the unit is badly weakened.",
      synergy: "If the target is tomato bacterial speck, Impact +1. If the opponent has an R gene on their field, draw 1 card (pressing on in full knowledge of the risk)."
    },
    flavor: "Jams the receptor kinase and silences the alarm.",
    study: "AvrPto is an effector that the bacterial speck pathogen injects into plant cells through its type III secretion system. It binds the kinase domain of pattern recognition receptors such as FLS2, blocking their function and suppressing PTI. In tomato cultivars carrying the resistance gene Pto, however, AvrPto is recognised and sets off a strong defence response (ETI). It is a neat example of the central point of the zigzag model: for a pathogen, an effector can be both a weapon and a weakness.",
    simplified: "Real pathogens inject many effectors at once, but the game represents them with a single card.",
    keywords: ["type III secretion system", "AvrPto", "PTI suppression", "ETI"]
  }

});

/* ---------- 分泌物質・天候・肥料・農家 ---------- */
Object.assign(window.I18N.en.cards, {

  "MET-003": {
    name: "Effector AVR-Pita",
    text: {
      basic: "Gives AVR-Pita to one unit you have sent in (it no longer suffers PTI). Disables the opponent's PRR receptors for 2 turns and lowers the opponent's Defense by 1. Note: if the opponent has R gene Pi-ta on their field, ETI is triggered instead and the unit is badly weakened.",
      synergy: "If the target is rice blast, Impact +1. If the opponent has an R gene on their field, draw 1 card."
    },
    flavor: "The molecule rice blast delivers into rice cells.",
    study: "AVR-Pita is an effector that the rice blast fungus delivers into rice cells during infection; its structure resembles a metalloprotease. When recognised by the product of the rice resistance gene Pi-ta it triggers ETI and the infection is stopped. In field populations, lineages that escape recognition through mutation, deletion or transposon insertion in this gene have been reported. Resistant cultivars can therefore lose their effect within a few years, which makes deploying cultivars wisely an ongoing challenge.",
    simplified: "",
    keywords: ["AVR-Pita", "Pi-ta", "escape from recognition", "race"]
  },

  "MET-004": {
    name: "Effector mutation",
    text: {
      basic: "Mutates the effector on one unit you have sent in. That unit is no longer recognised by R genes and suffers no ETI (and no PTI either).",
      synergy: "If the opponent has an R gene on their field, that unit gets Impact +1 (resistance breakdown)."
    },
    flavor: "Throw away the part that gets you spotted, and slip past the sentry.",
    study: "An effector is a weapon of invasion for a pathogen, but once recognised by an R gene it becomes a weakness that invites a powerful defence. In the field, therefore, lineages whose effector genes have mutated or been lost and so escape recognition are selected for. Such cases have been reported for AVR-Pita in rice blast and for effectors of the bacterial speck pathogen. It is a glimpse of coevolution, with pathogen and plant changing in response to each other.",
    simplified: "Real mutations arise by chance and spread through the pathogen population, but the game makes this a card you can play deliberately.",
    keywords: ["resistance breakdown", "coevolution", "race shift", "zigzag model"]
  },

  "MET-005": {
    name: "Biofilm formation",
    text: {
      basic: "One unit you have sent in gets Impact +1, and your QS +2.",
      synergy: "While QS is active (your QS is 6 or higher), the values are doubled (Impact +2, QS +4)."
    },
    flavor: "Shelter inside a film of polysaccharide, and build up numbers.",
    study: "Many bacteria build a sticky film of exopolysaccharide and other material, a biofilm, and live inside it as a community. Within the film, chemicals, desiccation and plant defence compounds reach them less easily, so the bacteria survive better. Biofilm formation is regulated by quorum sensing and proceeds all at once as cell density rises. In xylem-invading bacteria such as the bacterial wilt pathogen, the mass of cells and polysaccharide blocking the water-conducting vessels is what causes wilting.",
    simplified: "",
    keywords: ["exopolysaccharide", "biofilm", "quorum sensing", "vessel occlusion"]
  },

  "ENV-001": {
    name: "Change of weather",
    text: {
      basic: "Change the weather to any you choose (Clear, Hot and humid, Prolonged rain, Dry). The new weather lasts 2 turns.",
      synergy: "If a fungal unit is in your disease slot, draw 1 card (reading the weather to plan control)."
    },
    flavor: "When the weather turns, so does the microbe that benefits.",
    study: "Disease requires three things at once -- a pathogen, a host and a suitable environment -- a relationship known as the disease triangle. With the same pathogen and the same cultivar, the amount of disease still varies greatly with temperature and how long leaves stay wet. In practice, growers therefore shift the environment against the pathogen through ventilation, drainage, irrigation method and adequate plant spacing. Disease forecasting predicts how likely infection is from weather data and sets the timing of control measures.",
    simplified: "People cannot really change the weather itself. The card represents environmental control such as ventilation and irrigation under protected cultivation.",
    keywords: ["disease triangle", "leaf wetness duration", "disease forecasting", "environmental control"]
  },

  "FER-001": {
    name: "Nitrogen fertiliser",
    text: {
      basic: "HP +4. However, you enter the nitrogen-excess state: until the end of the opponent's next 2 end phases, units in your plant get Impact +1.",
      synergy: "If an arbuscular mycorrhizal fungus is on your field, HP +1 (better nutrient uptake)."
    },
    flavor: "It grows well, but soft growth brings more disease.",
    study: "Nitrogen is essential for plant growth and plants do poorly without it. Supplied in excess, however, tissues become soft and watery with thin cell walls, foliage grows dense and air movement around the base of the plant is reduced. Diseases such as rice blast and grey mould are known to increase as a result. Splitting applications and supplying the right amount is an important technique for both yield and disease management.",
    simplified: "Nitrogen fertiliser taking effect within one or two turns is a simplification for the game.",
    keywords: ["nitrogen excess", "soft overgrowth", "fertiliser management", "rice blast"]
  },

  "FER-002": {
    name: "Calcium amendment (lime)",
    text: {
      basic: "Defense +1. Soilborne units in your disease slot get Impact -1.",
      synergy: "If clubroot is in your disease slot, a further Impact -1 on it (correcting soil pH)."
    },
    flavor: "Knits the cell wall together and eases soil acidity.",
    study: "Calcium cross-links pectin in the cell wall, strengthening tissue and making it less susceptible to cell wall degrading enzymes. A shortage can cause physiological disorders such as blossom-end rot of tomato and tipburn of Chinese cabbage. Lime materials also correct soil acidity, and raising pH is used against clubroot, which is favoured by acid soils. Too much, however, impairs uptake of micronutrients, so application should be based on soil testing.",
    simplified: "Correcting pH with lime really acts slowly, but the game makes it an immediate card.",
    keywords: ["pectin cross-linking", "soil pH", "blossom-end rot", "soil testing"]
  },

  "FER-003": {
    name: "Legume green manure",
    text: {
      basic: "HP +3 (organic matter and nitrogen from the incorporated crop).",
      synergy: "If rhizobium is on your field, the healing is doubled (fixing nitrogen together with rhizobia)."
    },
    flavor: "Grow legumes, turn them in, and leave nitrogen in the soil.",
    study: "Green manuring means growing a crop when the field is otherwise idle and incorporating it into the soil to add organic matter and nutrients. Legume green manures such as hairy vetch and crotalaria fix atmospheric nitrogen in symbiosis with rhizobia, so they serve as a nitrogen source. The added organic matter also improves soil aggregate structure, water-holding capacity and microbial diversity. Some green manure crops have been reported to reduce harmful nematodes in the soil.",
    simplified: "Green manure really takes a cropping season or more to show its effect, but the game makes it an immediate card.",
    keywords: ["green manure", "nitrogen fixation", "soil aggregates", "rotation system"]
  },

  "FRM-001": {
    name: "Crop rotation and deep ploughing",
    text: {
      basic: "Soilborne units in your disease slot get Impact -3. HP +1.",
      synergy: "If a phosphate-solubilising bacterium is on your field, HP +1."
    },
    flavor: "Not growing the same crop in the same field is the best measure of all.",
    study: "Growing crops of the same family one after another lets pathogens and nematodes that use them as hosts build up in the soil, causing replant problems. Rotation with crops that are not hosts is the most basic way to reduce soilborne disease. Deep ploughing deepens the tilled layer, improves drainage and rooting, and buries residues so they break down. Against pathogens that survive extremely long in soil, however, such as the resting spores of clubroot, rotation alone has only limited effect.",
    simplified: "Rotation is really a matter of cropping plans, but the game makes it a card you can play during a match.",
    keywords: ["replant problems", "crop rotation", "deep ploughing", "cultural control"]
  }

});

/* ---------- 防除・特殊・追加の病害要因 ---------- */
Object.assign(window.I18N.en.cards, {

  "FRM-002": {
    name: "Control (fungicide spray)",
    text: {
      basic: "All units in your disease slot get Impact -3.",
      synergy: "[Counter] If the weather is Prolonged rain, the effect is halved (the spray is washed off). It is also halved if a resistant strain is in your disease slot."
    },
    flavor: "While they still work, rotate chemicals with different modes of action.",
    study: "Fungicides are a powerful way to hold disease down, but repeated use of products with the same mode of action lets resistant strains build up in the population. The advice is therefore to rotate chemicals with different modes of action and to spray no more often than necessary. Rain washes the chemical off the leaf surface and reduces its effect, so spray timing is decided with an eye on the weather. The underlying approach is integrated pest management (IPM), combining chemicals with cultural and biological control.",
    simplified: "Differences between products and target diseases are omitted and combined into one card. Real products may only be used on the crops and diseases for which they are registered.",
    keywords: ["fungicide resistance", "rotational spraying", "IPM", "mode of action"]
  },

  "SPC-001": {
    name: "Antimicrobial action (phytoalexin)",
    text: {
      basic: "Set face down in the trap slot. Triggers automatically when the opponent next plays a microbe card (disease agent or symbiont) and cancels its effect. It cannot cancel a card that has been given the resistant strain effect.",
      synergy: "If your plant is Grape (resveratrol) or Cabbage (glucosinolate), Defense +1 when it triggers."
    },
    flavor: "The plant's own antimicrobial compound, made once infection is sensed.",
    study: "Phytoalexins are antimicrobial secondary metabolites that a plant synthesises anew after a stimulus such as infection or wounding. Well-known examples include the stilbenes of grapevine such as resveratrol, sakuranetin and diterpenes in rice, and glyceollin in legumes. They are distinguished from phytoanticipins, compounds already present in the plant that do not increase with infection. Some pathogens have ways of detoxifying them, using degrading enzymes or efflux pumps.",
    simplified: "'Cancel one of the opponent's cards' is a game simplification of antimicrobial compounds blocking infection.",
    keywords: ["phytoalexin", "resveratrol", "sakuranetin", "secondary metabolism"]
  },

  "SPC-002": {
    name: "Resistant strain",
    text: {
      basic: "The next microbe card you play cannot be cancelled by an antimicrobial action card (trap). If that card is a disease agent, Impact +1.",
      synergy: "If the opponent has a card set in their trap slot, draw 1 card."
    },
    flavor: "Where the chemical no longer works, the survivors multiply.",
    study: "Where fungicides or antimicrobial compounds are present, only individuals carrying mutations that let them tolerate the chemical survive and multiply, and the population as a whole becomes resistant. Mechanisms include mutation of the target protein, efflux pumps that push the chemical out of the cell, and enzymes that break it down. Resistant strains against particular fungicide groups have been reported in many regions, for example in grapevine powdery mildew. Using chemicals with different modes of action is important to keep resistance from spreading.",
    simplified: "Resistance really develops over generations within a pathogen population, but the game condenses it into a single card.",
    keywords: ["fungicide resistance", "efflux pump", "target-site mutation", "selection pressure"]
  },

  "SPC-003": {
    name: "Genetic modification (introducing a resistance gene)",
    text: {
      basic: "Place on your field. Halves the Impact of units carrying flg22, and ETI is now triggered against any effector. The cost: your cost recovery each turn is reduced by 1 (the fitness cost of resistance).",
      synergy: "If a unit is in your disease slot, Defense +1."
    },
    flavor: "Introduce a receptor from another plant, and add another pair of eyes.",
    study: "Genetic engineering is used to transfer resistance genes or receptor genes from one plant into another species. The brassica EFR receptor, for instance, has been introduced into tomato and rice so that they recognise the bacterial translation factor EF-Tu, giving broad resistance to bacterial diseases. Keeping defence responses permanently switched on, however, can reduce growth and yield, which is known as the fitness cost of resistance. Cultivation and trade of genetically modified crops are regulated by law country by country, and the social debate continues.",
    simplified: "The kinds of gene introduced and their effects are greatly simplified; the game presents it as 'a broadly effective receptor plus ETI'.",
    keywords: ["EFR", "EF-Tu", "fitness cost", "Cartagena Protocol"]
  },

  "SPC-004": {
    name: "Autoclave",
    text: {
      basic: "Usable once per match. Resets both players' field slots, disease slots, traps, ongoing effects, weather and QS (HP is untouched).",
      synergy: "If the opponent's QS is 6 or higher, draw 2 cards."
    },
    flavor: "High-pressure steam, and every microbe on the board is gone.",
    study: "An autoclave sterilises by holding saturated steam at high temperature and pressure (typically around 121 degrees Celsius at about 2 atmospheres for 15 to 20 minutes). Because it kills even heat-resistant bacterial spores, it is used widely for sterilising media and equipment. In plant pathology it is indispensable for preparing media and for disposing of cultures after use. Steam disinfestation of soil applies the same principle in the field.",
    simplified: "A piece of laboratory sterilising equipment turned into a board-reset effect for the game.",
    keywords: ["sterilisation", "121 degrees C", "saturated steam", "soil disinfestation"]
  },

  "DIS-010": {
    name: "Bacterial grain rot (Burkholderia glumae)",
    text: {
      basic: "Enters the opponent's disease slot. Impact 3 (host: Rice). PAMP: flg22. Your QS +2.",
      synergy: "While QS is active (your QS is 6 or higher), Impact +2 on entry (production of the toxin toxoflavin begins)."
    },
    flavor: "Panicles fail to fill and die standing. Common in hot years.",
    study: "A Gram-negative bacterium causing bacterial grain rot and seedling rot of rice. It becomes more damaging when heading coincides with high temperatures, leaving grains unfilled, discoloured and dead. Through quorum sensing (the TofI/TofR system) it senses its own density and, above a threshold, produces the yellow toxin toxoflavin all at once. Toxoflavin generates reactive oxygen species that damage plant cells and is the main virulence factor; blocking quorum sensing is known to reduce virulence greatly.",
    simplified: "The fact that toxin production is regulated by QS is expressed as 'Impact +2 while QS is active'.",
    keywords: ["toxoflavin", "TofI/TofR", "quorum sensing", "high temperature at heading"]
  },

  "DIS-011": {
    name: "Potato late blight (Phytophthora infestans)",
    text: {
      basic: "Enters the opponent's disease slot. Impact 4 (hosts: Potato, Tomato). It has no chitin, so chitin receptors do not recognise it.",
      synergy: "If the weather is Prolonged rain or Hot and humid, Impact +1 on entry (zoospores swim through water)."
    },
    flavor: "Leaves blacken as if water-soaked, with white mould beneath. The pathogen that changed history.",
    study: "An oomycete causing late blight of potato and tomato. It looks like a mould but is not a fungus, belonging instead to a group close to the brown algae and diatoms. Its cell wall is built mainly from cellulose and glucans rather than chitin, which is why plant receptors that recognise chitin have trouble detecting it. In cool, humid spells, sporangia release zoospores that swim through films of water and enter through stomata and elsewhere. It caused the Irish potato famine of the 1840s and is known as the pathogen whose study gave rise to the discipline of plant pathology.",
    simplified: "Tomato is also a host, but the game treats it mainly as a disease of potato.",
    keywords: ["oomycete", "zoospore", "Irish potato famine", "RB/Rpi genes", "race"]
  },

  "DIS-012": {
    name: "Soft rot (Pectobacterium carotovorum)",
    text: {
      basic: "Enters the opponent's disease slot. Impact 3 (hosts: Potato, Cabbage). PAMP: flg22. Your QS +1.",
      synergy: "If a cell wall degrading enzyme is in your discard pile, Impact +2. A further Impact +1 while QS is active."
    },
    flavor: "Tissue dissolves into slime, with a smell all of its own.",
    study: "A Gram-negative bacterium causing soft rot of vegetables. It secretes large amounts of cell wall degrading enzymes such as pectate lyase and breaks tissue down. Enzyme production is regulated by quorum sensing using AHL-type signal molecules, so the enzymes are released all at once only when cell density is high enough -- too fast for the plant's defences. It enters through wounds and hydathodes and advances rapidly in hot, humid conditions. Reducing injury at harvest, improving air movement and drainage, and rotation to lower inoculum are the countermeasures.",
    simplified: "The real host range is very wide, but the game assigns Potato and Cabbage as its hosts.",
    keywords: ["pectate lyase", "AHL", "quorum sensing", "soft rot", "wound infection"]
  }

});

/* ---------- 炭疽病菌・付着器・害虫・土壌消毒・改植 ---------- */
Object.assign(window.I18N.en.cards, {

  "DIS-013": {
    name: "Anthracnose (Colletotrichum)",
    text: {
      basic: "Enters the opponent's disease slot. Impact 3 (hosts: all four except Rice). It cannot infect Rice. PAMP: chitin.",
      synergy: "If an appressorium is in your discard pile, Impact +1 on entry."
    },
    flavor: "Sunken lesions on fruit and leaves; spores spill from black specks.",
    study: "Fungi of the genus Colletotrichum cause anthracnose on a very wide range of plants including fruit trees, vegetables and ornamentals. (They are entirely different organisms from Bacillus anthracis, the bacterium behind anthrax in animals.) Wetted spores germinate and form an appressorium, then break through the plant epidermis. For a while after entry the fungus feeds on living cells, and only later kills them and spreads -- a hemibiotrophic way of life. Each species has its own host range, and no species is known to cause anthracnose on rice.",
    simplified: "The genus Colletotrichum contains many species with different hosts, but the game combines them into one card.",
    keywords: ["appressorium", "hemibiotroph", "Colletotrichum", "acervulus"]
  },

  "MET-006": {
    name: "Appressorium",
    text: {
      basic: "One fungal unit you have sent in that has an appressorium gets Impact +2. Playable only while a fungus with an appressorium (rice blast or anthracnose) is present.",
      synergy: "If the weather is Prolonged rain or Hot and humid, +4 instead (wet leaves let spores germinate and form appressoria)."
    },
    flavor: "Builds up pressure inside the cell and punches through the leaf surface.",
    study: "An appressorium is a structure dedicated to penetration that some fungi build on the plant surface. In rice blast, glycerol accumulates inside it to very high concentrations and generates enormous turgor pressure (reported to reach several megapascals), which drives a penetration peg through the epidermis. Melanin deposited in its wall lets it withstand that pressure, and fungicides that inhibit melanin biosynthesis have been used to block the mechanism. Forming an appressorium requires physical cues such as leaf wetness and the hardness and hydrophobicity of the surface.",
    simplified: "Everything from appressorium formation to penetration is combined into a single 'Impact +2' effect.",
    keywords: ["turgor pressure", "melanin", "penetration hypha", "MBI-D fungicide", "leaf wetness"]
  },

  "PST-001": {
    name: "Rice bug",
    text: {
      basic: "Opponent's HP -2 and opponent's Defense -1 (feeding leaves wounds).",
      synergy: "If the opponent's plant is Rice, the values are doubled (HP -4, Defense -2)."
    },
    flavor: "Sucks the panicle, stains the grain and opens wounds.",
    study: "The rice bug feeds on rice panicles at heading; the grains it sucks fail to fill and become pecky (discoloured) rice, lowering the grade of the crop. Because this feeding leaves tiny wounds in the husk, bacteria and other organisms are thought to enter more easily. Numbers have risen in some regions with warming and changes in the timing of weed cutting, making management of levee vegetation and well-timed control based on forecasting important. Insect pests and plant diseases are separate fields, but wounds can tie them together.",
    simplified: "The idea that bug feeding opens a door for bacteria is expressed as 'Defense -1'. It does not mean the insect carries a particular pathogen.",
    keywords: ["pecky rice", "sap feeding", "levee management", "pest forecasting"]
  },

  "FRM-003": {
    name: "Soil disinfestation",
    text: {
      basic: "Remove all soilborne units from your disease slot. However, you also lose the leftmost card on your field (useful microbes die along with the rest). Until your next end phase, soilborne units in your disease slot get Impact +1 (disinfested soil is a biological vacuum).",
      synergy: "If crop rotation and deep ploughing is in your discard pile, HP +3 (the burden is lighter when combined with cultural control)."
    },
    flavor: "Disinfest the whole soil -- pathogens and allies alike.",
    study: "Soil disinfestation reduces the organisms in soil by solarisation, reductive soil disinfestation or fumigants, and it is a powerful measure against soilborne diseases that build up under continuous cropping. Because it is not selective, however, beneficial organisms such as mycorrhizal fungi and antagonists are lost along with the pathogens. Freshly disinfested soil is left with few microbes -- a biological vacuum -- and if a pathogen is reintroduced it can multiply rapidly with nothing to compete against it. Management that combines rotation, better drainage and resistant cultivars, rather than relying on disinfestation alone, is therefore considered important.",
    simplified: "The field card lost is fixed as the leftmost one; not being able to choose reflects the fact that disinfestation is not selective.",
    keywords: ["soil solarisation", "reductive soil disinfestation", "fumigation", "biological vacuum", "IPM"]
  },

  "FRM-004": {
    name: "Replanting",
    text: {
      basic: "Choose and remove one card from your field, then HP +1 (replanting roots and all also loses the microbes living with them).",
      synergy: "If your plant is Grape, HP +3 instead (replanting does more for woody crops)."
    },
    flavor: "Pull out the old plant and start again. The root microbes start over too.",
    study: "Replanting means pulling out aged or diseased plants and setting new ones in their place. For perennial crops such as fruit trees and grapevine it is the basic way to renew an orchard whose yield has fallen. Because the roots are replaced as well, the microbial community living with them, mycorrhizal fungi included, is reset and takes time to re-establish on the new roots. Where soilborne pathogens remain, the new planting may fall ill again, so checking the condition of the soil beforehand is recommended.",
    simplified: "The time needed for rhizosphere microbes to re-establish is omitted; the slot simply opens up at once.",
    keywords: ["perennial crop", "orchard renewal", "rhizosphere re-establishment", "replant disease"]
  }

});

/* ---------- 植物 ---------- */
Object.assign(window.I18N.en.plants, {

  tomato: {
    name: "Tomato", family: "Solanaceae",
    trait: "Systemin: a wound signal doubles the effect of JA cards (jasmonate signalling).",
    flavor: "When wounded, systemin carries the alarm through the whole plant.",
    study: "In tomato, wounding activates systemin, an 18-amino-acid peptide that induces defence genes throughout the plant via the jasmonic acid (JA) pathway. Systemin is known as the first peptide signalling molecule discovered in plants. The JA pathway plays the central role in defence against chewing insects and necrotrophic pathogens. Tomato is also a research model for many diseases, including bacterial wilt, bacterial speck and grey mould.",
    simplified: "The action of systemin is expressed as 'JA cards have double effect'."
  },

  cabbage: {
    name: "Cabbage", family: "Brassicaceae",
    trait: "Glucosinolates: necrotrophic disease units get Impact -1. Brassicas form no mycorrhiza, so mycorrhizal cards have no effect.",
    flavor: "Defends itself with a mustard oil bomb. Forms no mycorrhiza.",
    study: "Brassicas contain sulfur compounds called glucosinolates; when tissue is damaged, the enzyme myrosinase breaks them down into pungent compounds such as isothiocyanates -- the so-called mustard oil bomb. These act defensively against insects and some pathogens. Unlike most land plants, brassicas are known not to form arbuscular mycorrhizas. Black rot and clubroot are major diseases of the family.",
    simplified: "The effect of glucosinolates is simplified to 'Impact -1 on necrotrophic units'."
  },

  rice: {
    name: "Rice", family: "Poaceae",
    trait: "Silicon: fungal disease units (rice blast and others) get Impact -1. Because paddies are flooded, mycorrhizal cards have half effect.",
    flavor: "Stores silicon and hardens the leaf surface.",
    study: "Rice takes up a great deal of silicon and deposits it in leaf epidermal cells and elsewhere, building physically tougher tissue. Silicon application is known to reduce diseases such as rice blast, and silicate fertilisers have long been used. In paddy fields the flooded soil is low in oxygen, so arbuscular mycorrhizal colonisation tends to be lower than in upland fields. Rice is also a model for plant immunity research with the blast and bacterial blight pathogens.",
    simplified: "The effect of silicon is simplified to 'Impact -1 on fungal units'."
  },

  grape: {
    name: "Grape", family: "Vitaceae",
    trait: "Woody: high HP at 33, but 1 less cost recovery from turn 2 onward. Carries the phytoalexin resveratrol. Affected by the rhizobium card.",
    flavor: "A woody frame and resveratrol make it strong in a long match.",
    study: "Grapevine is a perennial woody plant that stores nutrients in a thick trunk and roots and grows again each year. Stimuli such as infection or ultraviolet light prompt it to make resveratrol, a stilbene phytoalexin. In the nineteenth century powdery mildew and downy mildew were brought from North America to Europe and did enormous damage to viticulture, which led to the discovery of Bordeaux mixture. Crown gall caused by Allorhizobium vitis is also a problem.",
    simplified: "Being woody is expressed as 'higher HP, Defense 1 and slower cost recovery'."
  },

  potato: {
    name: "Potato", family: "Solanaceae",
    trait: "Tuber: cards that restore HP give +1 more (this does not apply to per-turn ongoing healing). HP is a little lower, however, and late blight and soft rot get Impact +1.",
    flavor: "Stores its strength in tubers underground. Weak to late blight.",
    study: "Potato belongs to the Solanaceae, like tomato, and stores carbohydrate in tubers formed by swollen underground stems. Tubers are also organs of vegetative propagation, so pathogens can be carried over to the next crop in seed potatoes. In nineteenth-century Ireland, an epidemic of late blight caused a famine that led to many deaths and mass emigration. Late blight and soft rot remain globally important diseases today; clean seed potatoes, better drainage and resistant cultivars are the basic countermeasures.",
    simplified: "Storing nutrients in tubers is expressed as '+1 to the effect of healing cards'."
  }

});

/* ---------- 天候 ---------- */
Object.assign(window.I18N.en.weather, {
  sunny: {
    name: "Clear",
    flavor: "Leaves dry out, and most pathogens struggle to move.",
    study: "When the sun dries leaf surfaces quickly, there is less of the moisture (leaf wetness) that spores need to germinate and bacteria need to enter, and most diseases spread less. Some diseases, however, such as powdery mildew, can infect without any leaf wetness at all.",
    simplified: ""
  },
  humid: {
    name: "Hot and humid",
    flavor: "Muggy weather is a friend to most pathogens.",
    study: "When both temperature and humidity are high, many bacterial and fungal diseases increase. Bacterial wilt is a typical disease that becomes more common in the heat. Under protected cultivation, lowering humidity by ventilation is the basic way to prevent diseases such as grey mould.",
    simplified: ""
  },
  rain: {
    name: "Prolonged rain",
    flavor: "Rain splash and wet leaves carry disease.",
    study: "When rain continues, leaves stay wet for long periods, making it easier for spores to germinate, zoospores to move and bacteria to enter. Rain splash spreads pathogens to the surrounding plants. Rice blast, downy mildew and bacterial blight are among the diseases that flare up after long rains and typhoons. Rain also washes applied chemicals away.",
    simplified: ""
  },
  dry: {
    name: "Dry",
    flavor: "A hard season for pathogens that need water.",
    study: "Prolonged dryness holds back bacterial diseases and downy mildews that spread through water. Powdery mildew, on the other hand, is known to do well even in fairly dry conditions. The plant itself also suffers water stress, so management such as irrigation becomes important.",
    simplified: ""
  }
});

/* ---------- 対戦相手 ---------- */
Object.assign(window.I18N.en.npcs, {
  student:   { name: "Agriculture student",      flavor: "Plays it carefully, by the textbook." },
  attacker:  { name: "Outbreak collector",       flavor: "Spreads disease relentlessly and pushes through." },
  symbiosis: { name: "Soil-building farmer",     flavor: "Protects plants with healthy soil and microbes." },
  counter:   { name: "Plant immunity researcher", flavor: "Reads the opponent's hand with receptors and R genes." }
});
