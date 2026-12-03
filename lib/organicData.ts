import type { OrganicQuestionItem } from "@/lib/types";

export const ORGANIC_SEED_VERSION = "oc-ch1-hydrocarbons-v2";

export const ORGANIC_CHAPTER_ORDER: string[] = [
  "Ch 1: Hydrocarbons & Basics",
];

export const ORGANIC_TOPIC_ORDER: string[] = [
  "Leaving Groups & Ring Expansion",
  "Alkane Synthesis & Decarboxylation",
  "Hydrogenation, Lindlar & Birch",
  "Free Radical Halogenation",
  "Alkene/Alkyne Additions & Ozonolysis",
  "EAS, Friedel-Crafts & SN2",
];

const BASE_TIME = 1764700000000;

type SeedInput = Omit<
  OrganicQuestionItem,
  | "starred"
  | "timesSeen"
  | "timesCorrect"
  | "correctStreak"
  | "mistakeCount"
  | "inMistakeVault"
  | "createdAt"
  | "isDefaultSample"
>;

const RAW_ORGANIC_QUESTIONS: SeedInput[] = [
  // ═══════════════════════════════════════════════════════════════
  // 1. LEAVING GROUPS & RING EXPANSION (Slides 1–2)
  // ═══════════════════════════════════════════════════════════════
  {
    id: "oc-ch1-01",
    chapter: "Ch 1: Hydrocarbons & Basics",
    topic: "Leaving Groups & Ring Expansion",
    slideRef: "Slide 1",
    title: "Best vs Bad Leaving Groups",
    difficulty: "Trap",
    question:
      "Which of the following statements about leaving groups (L.G.) and carbocation formation is INCORRECT?",
    reactionEquation:
      "$R\\text{-N}_2^+ \\longrightarrow R^+ + \\text{N}_2\\uparrow \\quad | \\quad R\\text{-OH} \\xrightarrow{\\text{H}_2\\text{SO}_4} R\\text{-OH}_2^+ \\longrightarrow R^+$",
    correctOption: {
      text: "$\\text{F}^-,\\ \\text{OH}^-,\\ \\text{CH}_3\\text{O}^-,$ and $\\text{TsO}^-$ are all bad leaving groups that require $\\text{H}^+$ activation.",
    },
    distractors: [
      {
        text: "$\\text{N}_2^+$ in $R\\text{-N}_2^+$ is the best leaving group because $\\text{N}_2$ gas escapes irreversibly.",
      },
      {
        text: "$\\text{CH}_3\\text{COO}^-,\\ \\text{CF}_3\\text{COO}^-,\\ \\text{TsO}^-,$ and $\\text{I}^-$ act directly as good leaving groups.",
      },
      {
        text: "Bad leaving groups like $-\\text{OH}$ and $-\\text{OR}$ can depart after protonation by $\\text{H}_2\\text{SO}_4$.",
      },
    ],
    mechanismNote:
      "$\\text{TsO}^-$ (tosylate) is an excellent leaving group (resonance-stabilized sulfonate), NOT a bad leaving group! The bad L.G. list on Slide 1 is $\\text{F}^-, \\text{OH}^-, \\text{NH}_2^-, \\text{RO}^-, \\text{CH}_3\\text{O}^-, \\text{C}_2\\text{H}_5\\text{O}^-$.",
    trapNote:
      "Good L.G.: $\\text{Cl}^-, \\text{Br}^-, \\text{I}^-, \\text{CH}_3\\text{COO}^-, \\text{CF}_3\\text{COO}^-, \\text{TsO}^-$, best is $\\text{N}_2^+$.",
  },
  {
    id: "oc-ch1-02",
    chapter: "Ch 1: Hydrocarbons & Basics",
    topic: "Leaving Groups & Ring Expansion",
    slideRef: "Slide 1",
    title: "Aryl Halide + aq. AgNO3 Exception",
    difficulty: "JEE PYQ",
    question:
      "Why does this reaction fail to give a white precipitate of $\\text{AgCl}$ with $\\text{aq. AgNO}_3$?",
    questionStructureId: "q-ph-cl-agno3",
    reactionEquation:
      "$\\text{Ph-Cl} + \\text{aq. AgNO}_3 \\not\\longrightarrow \\text{Ph}^+ + \\text{AgCl}\\downarrow + \\text{NO}_3^-$",
    correctOption: {
      text: "in an $sp^2$ orbital perpendicular to the $\\pi$-cloud (another plane), preventing resonance & aromatic stabilization.",
    },
    distractors: [
      {
        text: "in a $p$-orbital parallel to the $\\pi$-cloud, making the ring antiaromatic with $4\\pi$ electrons.",
      },
      {
        text: "in an $sp^3$ orbital conjugated with the $\\pi$-cloud, making $\\text{Ph}^+$ too stable to precipitate $\\text{AgCl}$.",
      },
      {
        text: "in a delocalized $\\pi^*$-orbital that reacts reversibly with $\\text{NO}_3^-$ before $\\text{Ag}^+$ can coordinate.",
      },
    ],
    mechanismNote:
      "In $\\text{Ph}^+$, the positive charge sits in an $sp^2$ orbital in the ring plane — orthogonal (another plane) to the perpendicular $p$-orbitals of the $\\pi$-system. Thus NO resonance delocalization stabilizes it (plus $\\text{C-Cl}$ has partial double bond character).",
    trapNote:
      "$R\\text{-X} + \\text{aq. AgNO}_3$ works ONLY when $R^+$ is stable; aryl/vinyl halides fail!",
  },
  {
    id: "oc-ch1-03",
    chapter: "Ch 1: Hydrocarbons & Basics",
    topic: "Leaving Groups & Ring Expansion",
    slideRef: "Slide 1",
    title: "6 → 7 Ring Expansion Exception Rule",
    difficulty: "Tricky",
    question:
      "Ring stability follows $4 < 5 < 6 > 7$. Normally $6 \\to 7$ ring expansion does NOT occur, EXCEPT when the expansion directly leads to formation of:",
    reactionEquation:
      "$4\\text{-ring} < 5\\text{-ring} < 6\\text{-ring} > 7\\text{-ring}$",
    correctOption: {
      text: "$\\text{C=O},\\ \\text{P=O},\\ \\text{S=O},\\ \\text{N}_2$ loss, or an aromatic ring.",
    },
    distractors: [
      {
        text: "$\\text{C=C},\\ \\text{C=N},\\ \\text{P=O},\\ \\text{S=O},$ or a tertiary ($3^\\circ$) carbocation.",
      },
      {
        text: "$\\text{C=O},\\ \\text{C}\\equiv\\text{C},\\ \\text{N}_2$ loss, or an antiaromatic ring.",
      },
      {
        text: "$\\text{C=O},\\ \\text{P=O},\\ \\text{S=O},$ or a resonance-stabilized allylic carbocation.",
      },
    ],
    mechanismNote:
      "$6 \\to 7$ ring expansion is thermodynamically unfavourable unless compensated by forming a very strong $\\pi$-bond ($\\text{C=O}, \\text{P=O}, \\text{S=O}$), $\\text{N}_2$ gas, or an aromatic ring (e.g., tropylium cation).",
    trapNote:
      "Memorize the 5 driving forces for $6 \\to 7$: $\\text{C=O},\\ \\text{P=O},\\ \\text{S=O},\\ \\text{N}_2$, Aromatic.",
  },
  {
    id: "oc-ch1-04",
    chapter: "Ch 1: Hydrocarbons & Basics",
    topic: "Leaving Groups & Ring Expansion",
    slideRef: "Slide 1",
    title: "Ring Expansion Driving Force",
    difficulty: "Trap",
    question:
      "Predict the final major neutral product obtained from the carbocation shown below after rearrangement and $-\\text{H}^+$:",
    questionStructureId: "q-ring-exp-oh-ch2plus",
    reactionEquation:
      "$\\text{1-hydroxy-1-(CH}_2^+)\\text{cyclohexane} \\xrightarrow{\\text{ring expansion}} \\xrightarrow{-\\text{H}^+} \\text{Cycloheptanone}$",
    correctOption: {
      text: "",
      structureId: "opt-cycloheptanone",
    },
    distractors: [
      {
        text: "",
        structureId: "opt-2methylcyclohexanone",
      },
      {
        text: "",
        structureId: "opt-cyclohexane-ch2oh",
      },
      {
        text: "",
        structureId: "opt-cycloheptenol",
      },
    ],
    mechanismNote:
      "Answer: **Cycloheptanone** (7-membered ketone). Ring adjacent $\\text{C}^+$ triggers $6 \\to 7$ ring expansion ONLY because the $\\oplus$ shifts onto the $-\\text{OH}$-bearing carbon, giving an octet-complete protonated ketone $\\text{C=O}^+\\text{H}$, which loses $\\text{H}^+$ to form cycloheptanone ($\\text{C=O}$ driving force!).",
    trapNote:
      "6-ring with adjacent $\\text{C}^+$ expands to 7-ring here because $\\text{C=O}$ forms!",
  },
  {
    id: "oc-ch1-05",
    chapter: "Ch 1: Hydrocarbons & Basics",
    topic: "Leaving Groups & Ring Expansion",
    slideRef: "Slide 2",
    title: "Prochiral Carbocation + Nucleophile Stereochemistry",
    difficulty: "Tricky",
    question:
      "When $\\text{OH}^-$ attacks the planar prochiral carbocation shown below, the stereochemical outcome is:",
    questionStructureId: "q-prochiral-cplus",
    reactionEquation:
      "$\\text{Planar prochiral } \\text{C}^+ + \\text{OH}^- \\longrightarrow (d) + (l)\\text{ Racemic mixture}$",
    correctOption: {
      text: "Equimolar $(d,l)$ racemic mixture",
      structureId: "opt-racemic-oh-pair",
    },
    distractors: [
      {
        text: "Single enantiomer (wedge attack only)",
        structureId: "opt-single-wedge-oh",
      },
      {
        text: "Single enantiomer (dash attack only)",
        structureId: "opt-single-dash-oh",
      },
      {
        text: "Optically inactive *meso* alcohol (plane of symmetry)",
      },
    ],
    mechanismNote:
      "A prochiral carbocation is $sp^2$ hybridized (trigonal planar). $\\text{Nu}^-$ attacks equally from top and bottom lobes of the empty $p$-orbital, creating $(R)$ and $(S)$ enantiomers in $50:50$ ratio — a racemic mixture.",
    trapNote:
      "Prochiral $\\text{C}^+ + \\text{Nu}^- \\implies$ Racemic mixture (50% wedge + 50% dash). Also remember anions can act as (1) Nucleophile or (2) Base.",
  },

  // ═══════════════════════════════════════════════════════════════
  // 2. ALKANE SYNTHESIS & DECARBOXYLATION (Slides 2–3, 15–16)
  // ═══════════════════════════════════════════════════════════════
  {
    id: "oc-ch1-06",
    chapter: "Ch 1: Hydrocarbons & Basics",
    topic: "Alkane Synthesis & Decarboxylation",
    slideRef: "Slide 2",
    title: "Intramolecular Wurtz Trap (2,3-Dichlorobutane)",
    difficulty: "Trap",
    question:
      "How many total products (including stereoisomers) are formed when 2,3-dichlorobutane is treated with $\\text{Na / Dry Ether}$?",
    questionStructureId: "q-wurtz-23-dichlorobutane",
    reactionEquation:
      "$\\text{CH}_3\\text{-CH(Cl)-CH(Cl)-CH}_3 \\xrightarrow{\\text{Na / Dry Ether}} \\text{cis-2-butene} + \\text{trans-2-butene}$",
    correctOption: {
      text: "2 (cis-2-butene and trans-2-butene via intramolecular coupling)",
    },
    distractors: [
      {
        text: "1 (2,3-dimethylbutane / single symmetrical alkene without geometrical isomers)",
      },
      {
        text: "3 (cis-2-butene, trans-2-butene, and 1-butene)",
      },
      {
        text: "4 (meso- and d,l-3,4-dimethylhexane plus cis/trans-2-butene)",
      },
    ],
    mechanismNote:
      "Rule: '$\\text{Cl}$ hatao, $\\bullet$ banao, do dimerization.' Because both $\\text{Cl}$ atoms are on adjacent carbons of the same molecule, intramolecular diradical coupling forms a $\\pi$-bond: $\\text{CH}_3\\text{-}\\dot{\\text{C}}\\text{H-}\\dot{\\text{C}}\\text{H-CH}_3 \\to \\text{CH}_3\\text{-CH=CH-CH}_3$, which exists as 2 geometric isomers (*cis* and *trans*).",
    trapNote:
      "Vicinal dihalide + $\\text{Na/DE}$ does intramolecular elimination to alkene — don't forget *cis* + *trans* = 2!",
  },
  {
    id: "oc-ch1-07",
    chapter: "Ch 1: Hydrocarbons & Basics",
    topic: "Alkane Synthesis & Decarboxylation",
    slideRef: "Slide 3",
    title: "Wurtz vs Fittig vs Wurtz-Fittig vs Corey-House",
    difficulty: "Tricky",
    question:
      "Which method cleanly gives an unsymmetrical alkane $R\\text{-}R'$ (even with odd carbon count) WITHOUT producing significant $R\\text{-}R$ and $R'\\text{-}R'$ self-dimer mixtures?",
    reactionEquation:
      "$R_2\\text{CuLi} + R'\\text{-X} \\longrightarrow R\\text{-}R' + \\text{LiX} + R\\text{-Cu}$",
    correctOption: {
      text: "Corey-House reaction ($R_2\\text{CuLi} + R'\\text{-X}$)",
    },
    distractors: [
      {
        text: "Wurtz reaction ($R\\text{-Cl} + R'\\text{-Cl} + \\text{Na/Dry Ether}$)",
      },
      {
        text: "Kolbe's electrolysis ($R\\text{COOK} + R'\\text{COOK}$)",
      },
      {
        text: "Fittig reaction ($\\text{Ar-Cl} + 2\\text{Na} + \\text{Cl-Ar}$)",
      },
    ],
    mechanismNote:
      "Wurtz and Kolbe's electrolysis cleanly give symmetrical alkanes with an even number of carbons ($R\\text{-}R$); mixing $R$ and $R'$ yields 3 products ($R\\text{-}R, R'\\text{-}R', R\\text{-}R'$). Fittig only couples two aryl halides to biphenyl. Corey-House selectively forms $R\\text{-}R'$.",
    trapNote:
      "Wurtz/Kolbe = even-carbon symmetrical dimers; Corey-House = any alkane $R\\text{-}R'$; Fittig = $\\text{Ar-Ar}$.",
  },
  {
    id: "oc-ch1-08",
    chapter: "Ch 1: Hydrocarbons & Basics",
    topic: "Alkane Synthesis & Decarboxylation",
    slideRef: "Slide 3",
    title: "Soda-Lime Decarboxylation Elimination Trap",
    difficulty: "JEE PYQ",
    question:
      "Predict the major product (and its DOU) when the $\\beta$-bromo carboxylic acid below is heated with soda lime ($\\text{NaOH / CaO}$):",
    questionStructureId: "q-sodalime-2-br-cp-cooh",
    reactionEquation:
      "$\\text{2-bromocyclopentane-1-COOH} \\xrightarrow{\\text{NaOH/CaO}} [\\text{carbanion adjacent to Br}] \\longrightarrow \\text{Cyclopentene (DOU = 2)}$",
    correctOption: {
      text: "$\\text{DOU} = 2$",
      structureId: "opt-cyclopentene",
    },
    distractors: [
      {
        text: "$\\text{DOU} = 1$",
        structureId: "opt-bromocyclopentane",
      },
      {
        text: "$\\text{DOU} = 3$",
        structureId: "opt-cyclopentadiene",
      },
      {
        text: "$\\text{DOU} = 0$ ($n$-pentane via ring cleavage)",
      },
    ],
    mechanismNote:
      "Trick: '$\\text{CO}_2$ hatao, $\\ominus$ banao.' Decarboxylation first forms a carbanion at C1. Because C2 carries a good leaving group ($-\\text{Br}$), the carbanion immediately kicks out $\\text{Br}^-$ internally to form **cyclopentene** (1 ring + 1 $\\pi$ bond $\\implies \\text{DOU} = 2$), NOT bromocyclopentane!",
    trapNote:
      "Always check the intermediate carbanion in Soda-Lime ($R^-$) for adjacent leaving groups before protonating!",
  },
  {
    id: "oc-ch1-09",
    chapter: "Ch 1: Hydrocarbons & Basics",
    topic: "Alkane Synthesis & Decarboxylation",
    slideRef: "Slide 3",
    title: "Kolbe's Electrolysis Anode Products",
    difficulty: "Tricky",
    question:
      "During Kolbe's electrolysis of aqueous $\\text{CH}_3\\text{CH}_2\\text{COO}^-\\text{K}^+$, what products are liberated at the ANODE?",
    reactionEquation:
      "$2\\,R\\text{COO}^-\\text{K}^+ \\xrightarrow{\\text{electrolysis}} R\\text{-}R + 2\\text{CO}_2\\text{ (anode)} + \\text{H}_2 + 2\\text{KOH (cathode)}$",
    correctOption: {
      text: "$n$-Butane ($\\text{CH}_3\\text{CH}_2\\text{CH}_2\\text{CH}_3$) and $\\text{CO}_2$ via oxidation",
    },
    distractors: [
      {
        text: "Ethane ($\\text{CH}_3\\text{CH}_3$) and $\\text{CO}_2$ via oxidation",
      },
      {
        text: "$n$-Butane ($\\text{CH}_3\\text{CH}_2\\text{CH}_2\\text{CH}_3$) and $\\text{H}_2$ via reduction",
      },
      {
        text: "Propane ($\\text{CH}_3\\text{CH}_2\\text{CH}_3$) and $\\text{CO}_2$ via oxidation",
      },
    ],
    mechanismNote:
      "At anode (oxidation): $2\\,\\text{CH}_3\\text{CH}_2\\text{COO}^- \\to 2\\,\\text{CH}_3\\text{CH}_2^\\bullet + 2\\text{CO}_2 + 2e^-$, then radical dimerization gives **butane** ($R\\text{-}R$). Do NOT confuse with soda-lime decarboxylation which gives ethane ($R\\text{-H}$)!",
    trapNote:
      "Kolbe = $R\\text{-}R + \\text{CO}_2$ at anode (even C); Soda-lime = $R\\text{-H}$ (1 C less).",
  },
  {
    id: "oc-ch1-10",
    chapter: "Ch 1: Hydrocarbons & Basics",
    topic: "Alkane Synthesis & Decarboxylation",
    slideRef: "Slide 15 & 18",
    title: "n-Hexane: Isomerisation vs Aromatisation",
    difficulty: "Tricky",
    question:
      "Treating $n$-hexane with $\\text{Anhyd. AlCl}_3 / \\text{HCl},\\ \\Delta$ versus $\\text{Cr}_2\\text{O}_3\\text{ (or V}_2\\text{O}_5\\text{) at } 773\\text{ K},\\ 10\\text{–}20\\text{ atm}$ yields respectively:",
    reactionEquation:
      "$n\\text{-Hexane} \\xrightarrow{\\text{AlCl}_3/\\text{HCl}} \\text{2- \\& 3-Methylpentane} \\quad | \\quad n\\text{-Hexane} \\xrightarrow{\\text{Cr}_2\\text{O}_3, 773\\text{ K}} \\text{Benzene}$",
    correctOption: {
      text: "(i) 2-methylpentane + 3-methylpentane (isomerisation), and (ii) Benzene (aromatisation)",
    },
    distractors: [
      {
        text: "(i) Benzene (aromatisation), and (ii) 2-methylpentane + 3-methylpentane (isomerisation)",
      },
      {
        text: "(i) Cyclohexane (cyclisation), and (ii) Toluene (aromatisation)",
      },
      {
        text: "(i) 2,2-dimethylbutane only, and (ii) Cyclohexene",
      },
    ],
    mechanismNote:
      "NCERT classics highlighted on Slides 15 & 18: $\\text{Anhyd. AlCl}_3 + \\text{HCl}$ isomerises straight-chain $n$-hexane into branched hexanes (2-methylpentane + 3-methylpentane). Oxide catalysts ($\\text{Cr}_2\\text{O}_3 / \\text{V}_2\\text{O}_5 / \\text{Mo}_2\\text{O}_3$) at $773\\text{ K},\\ 10\\text{–}20\\text{ atm}$ dehydrogenate and cyclize $n$-hexane to **benzene**.",
    trapNote:
      "$\\text{AlCl}_3/\\text{HCl}$ = Isomerisation; $\\text{Cr}_2\\text{O}_3/\\text{V}_2\\text{O}_5/\\text{Mo}_2\\text{O}_3,\\ 773\\text{ K}$ = Aromatisation.",
  },

  // ═══════════════════════════════════════════════════════════════
  // 3. HYDROGENATION, LINDLAR & BIRCH (Slides 3–5)
  // ═══════════════════════════════════════════════════════════════
  {
    id: "oc-ch1-11",
    chapter: "Ch 1: Hydrocarbons & Basics",
    topic: "Hydrogenation, Lindlar & Birch",
    slideRef: "Slide 4",
    title: "Lindlar's Catalyst Product",
    difficulty: "Tricky",
    question:
      "What is the major product when the alkyne shown below is treated with $\\text{H}_2 / \\text{Pd-BaSO}_4$ (or $\\text{CaCO}_3$) poisoned with S / quinoline?",
    questionStructureId: "q-2butyne",
    reactionEquation:
      "$\\text{CH}_3\\text{-C}\\equiv\\text{C-CH}_3 \\xrightarrow{\\text{H}_2/\\text{Pd-BaSO}_4\\text{ + Quinoline}} \\text{cis-2-butene}$",
    correctOption: {
      text: "",
      structureId: "opt-cis-2butene",
    },
    distractors: [
      {
        text: "",
        structureId: "opt-trans-2butene",
      },
      {
        text: "",
        structureId: "opt-butane",
      },
      {
        text: "1:1 mixture of cis- and trans-2-butene",
      },
    ],
    mechanismNote:
      "Answer: **cis-2-butene**. Unpoisoned $\\text{H}_2/\\text{Pd}$ reduces 2-butyne all the way to $n$-butane. $\\text{Na/liq. NH}_3$ gives *trans*-2-butene via anti-addition. Lindlar's catalyst ($\\text{H}_2/\\text{Pd}$ on $\\text{BaSO}_4$ or $\\text{CaCO}_3$ + poisoned S or quinoline) stops at the **cis-alkene** via 4-MCTS *syn* addition.",
    trapNote:
      "Lindlar = *cis*-alkene (*syn*); Birch ($\\text{Na/liq. NH}_3$) = *trans*-alkene (*anti*); $\\text{H}_2/\\text{Pd}$ = alkane.",
  },
  {
    id: "oc-ch1-12",
    chapter: "Ch 1: Hydrocarbons & Basics",
    topic: "Hydrogenation, Lindlar & Birch",
    slideRef: "Slide 4",
    title: "CSE Stereochemistry: cis-2-Butene + D2/Ni",
    difficulty: "Trap",
    question:
      "Identify the correct Fischer projection and optical activity of the product formed when **cis-2-butene** reacts with $\\text{D}_2 / \\text{Ni}$:",
    questionStructureId: "opt-cis-2butene",
    reactionEquation:
      "$\\text{cis-2-butene} + \\text{D}_2 \\xrightarrow{\\text{Ni (Syn)}} \\text{Erythro (Meso) 2,3-dideuteriobutane}$",
    correctOption: {
      text: "Erythro, optically inactive",
      structureId: "opt-fischer-erythro-d2",
    },
    distractors: [
      {
        text: "Threo, racemic mixture",
        structureId: "opt-fischer-threo-d2-rac",
      },
      {
        text: "Erythro, racemic mixture",
        structureId: "opt-fischer-erythro-d2-rac",
      },
      {
        text: "Threo, optically inactive",
        structureId: "opt-fischer-threo-d2-meso",
      },
    ],
    mechanismNote:
      "Use **CSE**: **C**is alkene + **S**yn addition ($\\text{D}_2/\\text{Ni}$) $\\to$ **E**rythro! Because the alkene is symmetrical ($\\text{CH}_3$ on both sides), both $\\text{D}$ atoms sit on the same side in the Fischer projection, creating a horizontal plane of symmetry = **Meso**.",
    trapNote:
      "CSE = Cis + Syn $\\to$ Erythro (same side in Fischer $\\implies$ Meso if symmetrical!).",
  },
  {
    id: "oc-ch1-13",
    chapter: "Ch 1: Hydrocarbons & Basics",
    topic: "Hydrogenation, Lindlar & Birch",
    slideRef: "Slide 4",
    title: "TST Stereochemistry: trans-2-Butene + D2/Ni",
    difficulty: "Trap",
    question:
      "Identify the correct Fischer projection and optical activity of the product formed when **trans-2-butene** reacts with $\\text{D}_2 / \\text{Ni}$:",
    questionStructureId: "opt-trans-2butene",
    reactionEquation:
      "$\\text{trans-2-butene} + \\text{D}_2 \\xrightarrow{\\text{Ni (Syn)}} \\text{Threo (Racemic) 2,3-dideuteriobutane}$",
    correctOption: {
      text: "Threo, racemic mixture",
      structureId: "opt-fischer-threo-d2-rac",
    },
    distractors: [
      {
        text: "Erythro, optically inactive",
        structureId: "opt-fischer-erythro-d2",
      },
      {
        text: "Threo, optically inactive",
        structureId: "opt-fischer-threo-d2-meso",
      },
      {
        text: "Erythro, racemic mixture",
        structureId: "opt-fischer-erythro-d2-rac",
      },
    ],
    mechanismNote:
      "Use **TST**: **T**rans alkene + **S**yn addition ($\\text{D}_2/\\text{Ni}$) $\\to$ **T**hreo! In the Fischer projection, the two $\\text{D}$ atoms sit on opposite sides — no plane of symmetry — giving a $(d,l)$ **Racemic mixture**.",
    trapNote:
      "TST = Trans + Syn $\\to$ Threo (opposite sides in Fischer $\\implies$ Racemic!).",
  },
  {
    id: "oc-ch1-14",
    chapter: "Ch 1: Hydrocarbons & Basics",
    topic: "Hydrogenation, Lindlar & Birch",
    slideRef: "Slide 5",
    title: "H2/Ni (25 °C) Selectivity: 2p–2p vs 2p–3p",
    difficulty: "JEE PYQ",
    question:
      "Which carbonyl derivative undergoes reduction with $\\text{H}_2 / \\text{Ni}$ at $25\\,^\\circ\\text{C}$ to give an alcohol ($R\\text{-CH}_2\\text{-OH}$), whereas the other three show NO reaction?",
    reactionEquation:
      "$\\text{CH}_3\\text{COCl} \\xrightarrow{\\text{H}_2/\\text{Ni}} \\text{CH}_3\\text{CH}_2\\text{OH} \\quad (2p\\text{–}3p\\text{ weak}) \\quad | \\quad -\\text{COOH}, -\\text{CONH}_2, -\\text{COOR} \\xrightarrow{\\text{H}_2/\\text{Ni}, 25^\\circ\\text{C}} \\text{No Rxn}$",
    correctOption: {
      text: "$\\text{CH}_3\\text{-C(=O)-Cl}$ (due to weaker $2p\\text{–}3p$ $\\text{C–Cl}$ overlap)",
    },
    distractors: [
      {
        text: "$\\text{CH}_3\\text{-C(=O)-OH}$ (due to weaker $2p\\text{–}2p$ $\\text{C–O}$ overlap)",
      },
      {
        text: "$\\text{CH}_3\\text{-C(=O)-NH}_2$ (due to weaker $2p\\text{–}2p$ $\\text{C–N}$ overlap)",
      },
      {
        text: "$\\text{CH}_3\\text{-C(=O)-OR}$ (due to weaker $2p\\text{–}2p$ $\\text{C–O}$ overlap)",
      },
    ],
    mechanismNote:
      "Acids ($-\\text{COOH}$), amides ($-\\text{CONH}_2$), and esters ($-\\text{COOR}$) have strong $2p\\text{–}2p$ resonance overlap, so $\\text{H}_2/\\text{Ni}$ at $25\\,^\\circ\\text{C}$ gives **No Reaction**. Acid chlorides ($\\text{CH}_3\\text{COCl}$) have poor $2p\\text{–}3p$ overlap, making them reactive enough to reduce to $R\\text{-CH}_2\\text{-OH}$ (also note $\\text{CH}_2=\\text{CH-CN}$ and $\\text{CH}_3\\text{NO}_2$ reduce completely with $\\text{H}_2/\\text{Pd}$ to amines!).",
    trapNote:
      "Only acid chloride ($2p\\text{–}3p$) reduces with $\\text{H}_2/\\text{Ni}$ ($25^\\circ\\text{C}$); $2p\\text{–}2p$ acid/amide/ester = No Rxn.",
  },
  {
    id: "oc-ch1-15",
    chapter: "Ch 1: Hydrocarbons & Basics",
    topic: "Hydrogenation, Lindlar & Birch",
    slideRef: "Slide 5",
    title: "Optically Inactive Product on Hydrogenation",
    difficulty: "Tricky",
    question:
      "Hydrogenation ($\\text{H}_2/\\text{Pd}$) of the optically active alkene shown below gives an optically **inactive** alkane because:",
    questionStructureId: "q-opt-inactive-alkene",
    reactionEquation:
      "$\\text{CH}_2=\\text{C(CH}_3)\\text{-CH(CH}_3)\\text{-CH(CH}_3)_2 \\xrightarrow{\\text{H}_2/\\text{Pd}} (\\text{CH}_3)_2\\text{CH-CH(CH}_3)\\text{-CH(CH}_3)_2$",
    correctOption: {
      text: "C3 now carries two identical isopropyl groups, destroying chirality.",
    },
    distractors: [
      {
        text: "Hydrogenation causes racemization at C3 via a planar radical.",
      },
      {
        text: "The product contains an internal plane of symmetry (*meso* form) with two chiral centers.",
      },
      {
        text: "Double bond migration converts the molecule into a symmetrical alkene first.",
      },
    ],
    mechanismNote:
      "Before hydrogenation, C3 was bonded to $-\\text{H}$, $-\\text{CH}_3$, $-\\text{CH(CH}_3)_2$, and $-\\text{C(CH}_3)=\\text{CH}_2$ (4 different groups $\\to$ chiral!). After $\\text{H}_2/\\text{Pd}$, $-\\text{C(CH}_3)=\\text{CH}_2$ becomes $-\\text{CH(CH}_3)_2$, so C3 has two identical isopropyl groups $\\implies$ NOT chiral $\\implies$ optically inactive!",
    trapNote:
      "Always check if hydrogenation makes two groups on a chiral center identical!",
  },
  {
    id: "oc-ch1-16",
    chapter: "Ch 1: Hydrocarbons & Basics",
    topic: "Hydrogenation, Lindlar & Birch",
    slideRef: "Slide 5",
    title: "Birch Reduction of Anisole (EDG)",
    difficulty: "JEE PYQ",
    question:
      "Birch reduction of **Anisole** using $\\text{Na / liquid NH}_3$ gives which major diene?",
    questionStructureId: "q-birch-anisole",
    reactionEquation:
      "$\\text{Ph-OCH}_3 \\xrightarrow{\\text{Na / liq. NH}_3} \\text{1-methoxycyclohexa-1,4-diene (EDG stays on C=C)}$",
    correctOption: {
      text: "",
      structureId: "opt-1meo-14-diene",
    },
    distractors: [
      {
        text: "",
        structureId: "opt-3meo-14-diene",
      },
      {
        text: "",
        structureId: "opt-1meo-13-diene",
      },
      {
        text: "",
        structureId: "opt-5meo-13-diene",
      },
    ],
    mechanismNote:
      "Answer: **1-Methoxycyclohexa-1,4-diene**. Birch reduction ALWAYS gives a non-conjugated **1,4-cyclohexadiene**. With an **EDG** ($-\\text{OCH}_3, -\\text{CH}_3$), the electron-rich carbanion intermediate avoids the ipso carbon, so the ipso carbon is NOT reduced and retains a $\\text{C=C}$ double bond.",
    trapNote:
      "Birch + EDG: double bond STAYS ON the EDG carbon; Birch + EWG: EWG carbon GETS REDUCED.",
  },
  {
    id: "oc-ch1-17",
    chapter: "Ch 1: Hydrocarbons & Basics",
    topic: "Hydrogenation, Lindlar & Birch",
    slideRef: "Slide 5",
    title: "Birch Reduction of Benzoic Acid (EWG)",
    difficulty: "JEE PYQ",
    question:
      "Birch reduction of **Benzoic acid** with $\\text{Na / liquid NH}_3$ yields which major product?",
    questionStructureId: "q-birch-benzoic",
    reactionEquation:
      "$\\text{Ph-COOH} \\xrightarrow{\\text{Na / liq. NH}_3} \\text{Cyclohexa-2,5-diene-1-carboxylic acid}$",
    correctOption: {
      text: "",
      structureId: "opt-cooh-25-diene",
    },
    distractors: [
      {
        text: "",
        structureId: "opt-cooh-14-diene",
      },
      {
        text: "",
        structureId: "opt-cooh-13-diene",
      },
      {
        text: "",
        structureId: "opt-cooh-24-diene",
      },
    ],
    mechanismNote:
      "Answer: **Cyclohexa-2,5-diene-1-carboxylic acid**. With an **EWG** ($-\\text{COOH}$), the carbanion intermediate is stabilized AT the ipso (and para) carbon, so protonation occurs at the ipso carbon — leaving double bonds at C2–C3 and C5–C6.",
    trapNote:
      "Compare Anisole (EDG $\\to$ C=C on ipso) vs Benzoic acid (EWG $\\to$ ipso is $sp^3$ reduced)!",
  },

  // ═══════════════════════════════════════════════════════════════
  // 4. FREE RADICAL HALOGENATION (Slides 6–8, 22)
  // ═══════════════════════════════════════════════════════════════
  {
    id: "oc-ch1-18",
    chapter: "Ch 1: Hydrocarbons & Basics",
    topic: "Free Radical Halogenation",
    slideRef: "Slide 6",
    title: "Iodination of Methane & Oxidising Agent",
    difficulty: "Tricky",
    question:
      "In the free-radical halogenation $\\text{CH}_4 + \\text{I}_2 \\rightleftharpoons \\text{CH}_3\\text{I} + \\text{HI}$, why must an oxidising agent like $\\text{HNO}_3$ (or $\\text{HIO}_3$) be added?",
    reactionEquation:
      "$\\text{CH}_4 + \\text{I}_2 \\rightleftharpoons \\text{CH}_3\\text{-I} + \\text{HI} \\quad | \\quad \\text{HI} + \\text{HNO}_3 \\longrightarrow \\text{I}_2$",
    correctOption: {
      text: "The $\\text{H–I}$ bond breaks easily and reduces $\\text{CH}_3\\text{I}$ back to $\\text{CH}_4$; $\\text{HNO}_3$ oxidises $\\text{HI}$ back to $\\text{I}_2$.",
    },
    distractors: [
      {
        text: "The reaction is violently exothermic like $\\text{F}_2$, so $\\text{HNO}_3$ slows down initiation.",
      },
      {
        text: "$\\text{I}_2$ cannot dissociate under $h\\nu$, so $\\text{HNO}_3$ acts as a radical initiator for $\\text{I}^\\bullet$.",
      },
      {
        text: "$\\text{HI}$ reacts with $\\text{CH}_4$ to form $\\text{CHI}_3$; $\\text{HNO}_3$ prevents polyiodination.",
      },
    ],
    mechanismNote:
      "Fluorination ($\\text{F}_2$) is explosive/uncontrollable. Chlorination/bromination are controlled. Iodination is reversible because $\\text{HI}$ has a weak bond (breaks easily) and reduces $\\text{CH}_3\\text{I}$ back to $\\text{CH}_4$; adding $\\text{HNO}_3$ / $\\text{HIO}_3$ oxidises $\\text{HI} \\to \\text{I}_2$ to drive the reaction forward.",
    trapNote:
      "$\\text{HI} + \\text{HNO}_3 \\to \\text{I}_2$ shifts reversible iodination forward.",
  },
  {
    id: "oc-ch1-19",
    chapter: "Ch 1: Hydrocarbons & Basics",
    topic: "Free Radical Halogenation",
    slideRef: "Slide 6",
    title: "Monochlorination of 2,3-Dimethylbutane",
    difficulty: "Trap",
    question:
      "Total number of products (including stereoisomers) obtained on monochlorination ($\\text{Cl}_2 / h\\nu$) of the alkane shown below is:",
    questionStructureId: "q-photohal-23dmb",
    reactionEquation:
      "$(\\text{CH}_3)_2\\text{CH-CH}(\\text{CH}_3)_2 \\xrightarrow{\\text{Cl}_2 / h\\nu} \\text{2-chloro-2,3-DMB (1)} + \\text{1-chloro-2,3-DMB (}R,S\\text{ = 2)} = 3$",
    correctOption: {
      text: "3 (1 achiral $3^\\circ$ chloride + 2 enantiomers at the $1^\\circ$ position)",
    },
    distractors: [
      {
        text: "2 (only two structural isomers: $3^\\circ$ chloride and $1^\\circ$ chloride)",
      },
      {
        text: "4 (2 stereoisomers at C2 and 2 stereoisomers at C1)",
      },
      {
        text: "5 (including a meso diastereomer and two enantiomeric pairs)",
      },
    ],
    mechanismNote:
      "2,3-Dimethylbutane has only TWO types of H atoms: two equivalent $3^\\circ$ H's and twelve equivalent $1^\\circ$ H's. Replacing $3^\\circ$ H gives 2-chloro-2,3-dimethylbutane (achiral = **1**). Replacing $1^\\circ$ H creates a chiral center at C2 ($R$ and $S$ = **2**). Total = $1 + 2 = \\mathbf{3}$.",
    trapNote:
      "Always check every monochloro product for new chiral centers ($R,S$)!",
  },
  {
    id: "oc-ch1-20",
    chapter: "Ch 1: Hydrocarbons & Basics",
    topic: "Free Radical Halogenation",
    slideRef: "Slide 6",
    title: "Monochlorination of Chlorocyclobutane",
    difficulty: "JEE PYQ",
    question:
      "On monochlorination ($\\text{Cl}_2 / h\\nu$) of the substrate below, what is the exact count of structural dichloro isomers vs total stereoisomers?",
    questionStructureId: "q-photohal-cl-cyclobutane",
    reactionEquation:
      "$\\text{Chlorocyclobutane} \\xrightarrow{\\text{Cl}_2/h\\nu} \\text{1,1- (1)} + \\text{1,2- (cis meso + trans d,l = 3)} + \\text{1,3- (cis + trans = 2)}$",
    correctOption: {
      text: "3 structural isomers; 6 total stereoisomers (1 + 3 + 2)",
    },
    distractors: [
      {
        text: "3 structural isomers; 5 total stereoisomers (1 + 3 + 1)",
      },
      {
        text: "3 structural isomers; 7 total stereoisomers (1 + 4 + 2)",
      },
      {
        text: "4 structural isomers; 6 total stereoisomers (1 + 2 + 2 + 1)",
      },
    ],
    mechanismNote:
      "1,1-dichlorocyclobutane = **1** (achiral). 1,2-dichlorocyclobutane has 2 chiral centers with symmetry: *cis* is **meso (1)** + *trans* is **d,l pair (2)** = **3** (NOT $2^2=4$!). 1,3-dichlorocyclobutane has no chiral carbons but has **2** geometrical isomers (*cis* and *trans*)! Total = $1 + 3 + 2 = \\mathbf{6}$ stereoisomers (careful: if 1,3 is miscounted as 1, you get 5!).",
    trapNote:
      "1,2-dichloro = 3 (*meso* + *d,l*); 1,3-dichloro = 2 (*cis* + *trans*, no chiral C!).",
  },
  {
    id: "oc-ch1-21",
    chapter: "Ch 1: Hydrocarbons & Basics",
    topic: "Free Radical Halogenation",
    slideRef: "Slide 7",
    title: "Bromo Derivatives of Ethane (Excess Br2)",
    difficulty: "JEE PYQ",
    question:
      "The total number of bromo derivatives obtained on treating ethane ($\\text{CH}_3\\text{-CH}_3$) with excess of $\\text{Br}_2$ in diffused sunlight is:",
    reactionEquation:
      "$\\text{C}_2\\text{H}_6 \\xrightarrow{\\text{excess Br}_2 / h\\nu} \\text{C}_2\\text{H}_5\\text{Br} \\to \\dots \\to \\text{C}_2\\text{Br}_6 \\quad (\\text{Total} = 9)$",
    correctOption: {
      text: "9",
    },
    distractors: [
      {
        text: "8",
      },
      {
        text: "10",
      },
      {
        text: "6",
      },
    ],
    mechanismNote:
      "Count by number of Br atoms: Mono (1): $\\text{C}_2\\text{H}_5\\text{Br}$. Di (2): 1,1- and 1,2-. Tri (2): 1,1,1- and 1,1,2-. Tetra (2): 1,1,1,2- and 1,1,2,2-. Penta (1): $\\text{CHBr}_2\\text{CBr}_3$. Hexa (1): $\\text{C}_2\\text{Br}_6$. Sum = $1 + 2 + 2 + 2 + 1 + 1 = \\mathbf{9}$ (none are chiral!).",
    trapNote:
      "1 + 2 + 2 + 2 + 1 + 1 = 9 bromo/chloro derivatives of ethane!",
  },
  {
    id: "oc-ch1-22",
    chapter: "Ch 1: Hydrocarbons & Basics",
    topic: "Free Radical Halogenation",
    slideRef: "Slide 22",
    title: "% Product Calculation: Isobutane + Cl2 / hv",
    difficulty: "JEE PYQ",
    question:
      "Given relative reactivity of $1^\\circ : 2^\\circ : 3^\\circ$ H toward chlorination is $1 : 3.8 : 4.5$, what is the percentage of **isobutyl chloride ($1^\\circ$)** vs **tert-butyl chloride ($3^\\circ$)** formed from isobutane ($\\text{Cl}_2 / h\\nu$)?",
    reactionEquation:
      "$\\frac{P_1}{P_2} = \\frac{n_1 \\times r_1}{n_2 \\times r_2} = \\frac{9 \\times 1}{1 \\times 4.5} = \\frac{2}{1}$",
    correctOption: {
      text: "66.67% isobutyl chloride (Major) and 33.33% tert-butyl chloride (Minor)",
    },
    distractors: [
      {
        text: "33.33% isobutyl chloride (Minor) and 66.67% tert-butyl chloride (Major)",
      },
      {
        text: "81.8% tert-butyl chloride (Major) and 18.2% isobutyl chloride (Minor)",
      },
      {
        text: "90.0% isobutyl chloride (Major) and 10.0% tert-butyl chloride (Minor)",
      },
    ],
    mechanismNote:
      "$P_1\\text{ (isobutyl Cl)} = 9 \\times 1 = 9$; $P_2\\text{ (tert-butyl Cl)} = 1 \\times 4.5 = 4.5$. Ratio $P_1 : P_2 = 2 : 1$ (total $= 3$). Thus $1^\\circ$ chloride is $\\frac{2}{3} \\times 100 = \\mathbf{66.67\\%}$ (Major!) and $3^\\circ$ chloride is $\\mathbf{33.33\\%}$ (Minor!).",
    trapNote:
      "Chlorination is reactive (statistical factor wins: $1^\\circ$ is MAJOR); Bromination is selective ($1:80:1600 \\implies 3^\\circ$ is $>99\\%$ MAJOR!).",
  },
  {
    id: "oc-ch1-23",
    chapter: "Ch 1: Hydrocarbons & Basics",
    topic: "Free Radical Halogenation",
    slideRef: "Slide 8 & 11",
    title: "NBS & Br2/hv vs Br2/CCl4 on Alkenes",
    difficulty: "Tricky",
    question:
      "When propene ($\\text{CH}_2=\\text{CH-CH}_3$) is treated with (i) $\\text{Br}_2 / h\\nu$ (or $\\text{NBS}$) versus (ii) $\\text{Br}_2 / \\text{CCl}_4$, the products are respectively:",
    reactionEquation:
      "$\\text{Propene} \\xrightarrow{\\text{Br}_2/h\\nu\\text{ or NBS}} \\text{CH}_2=\\text{CH-CH}_2\\text{Br} \\quad | \\quad \\text{Propene} \\xrightarrow{\\text{Br}_2/\\text{CCl}_4} \\text{CH}_2\\text{Br-CHBr-CH}_3$",
    correctOption: {
      text: "(i) 3-bromoprop-1-ene (allylic substitution) and (ii) 1,2-dibromopropane (anti-addition)",
    },
    distractors: [
      {
        text: "(i) 1,2-dibromopropane (radical addition) and (ii) 3-bromoprop-1-ene (ionic substitution)",
      },
      {
        text: "(i) 2-bromoprop-1-ene (vinylic substitution) and (ii) 1,2-dibromopropane (syn-addition)",
      },
      {
        text: "(i) 1-bromopropane (anti-Markovnikov) and (ii) 1,2-dibromopropane (anti-addition)",
      },
    ],
    mechanismNote:
      "NBS or $\\text{Br}_2 / h\\nu / \\Delta$ provides low/radical $\\text{Br}^\\bullet$ that abstracts the weak allylic (or benzylic) H $\\to$ **allylic substitution** (double bond stays intact). $\\text{Br}_2 / \\text{CCl}_4$ performs electrophilic **anti-addition** across the $\\pi$-bond via a cyclic bromonium ion (NCC).",
    trapNote:
      "NBS / $h\\nu$ / high $\\Delta$ = allylic/benzylic free radical substitution; $\\text{Br}_2/\\text{CCl}_4$ = anti-addition.",
  },

  // ═══════════════════════════════════════════════════════════════
  // 5. ALKENE / ALKYNE ADDITIONS & OZONOLYSIS (Slides 8–16)
  // ═══════════════════════════════════════════════════════════════
  {
    id: "oc-ch1-24",
    chapter: "Ch 1: Hydrocarbons & Basics",
    topic: "Alkene/Alkyne Additions & Ozonolysis",
    slideRef: "Slide 8",
    title: "Carbocation Stability Hierarchy",
    difficulty: "Tricky",
    question:
      "Arrange the following carbocation classes in decreasing order of stability: Classical Carbocation (C.C), Octet Complete Carbocation (O.C.C), Non-Classical Carbocation (N.C.C), Resonance-Stabilized Carbocation (R.S.C):",
    reactionEquation:
      "$\\text{O.C.C } (\\text{CH}_2=\\text{O}^+\\text{H}) > \\text{R.S.C} > \\text{N.C.C} > \\text{C.C}$",
    correctOption: {
      text: "$\\text{O.C.C} > \\text{R.S.C} > \\text{N.C.C} > \\text{C.C}$",
    },
    distractors: [
      {
        text: "$\\text{R.S.C} > \\text{O.C.C} > \\text{N.C.C} > \\text{C.C}$",
      },
      {
        text: "$\\text{O.C.C} > \\text{N.C.C} > \\text{R.S.C} > \\text{C.C}$",
      },
      {
        text: "$\\text{R.S.C} > \\text{N.C.C} > \\text{O.C.C} > \\text{C.C}$",
      },
    ],
    mechanismNote:
      "An Octet Complete Carbocation (like $\\text{CH}_2^+\\text{-OH} \\leftrightarrow \\text{CH}_2=\\text{O}^+\\text{H}$) has every atom with a complete octet — always #1! Next is Resonance-Stabilized (R.S.C), then bridged Non-Classical (N.C.C), and last is Classical (C.C).",
    trapNote:
      "Mnemonic: **O.C.C > R.S.C > N.C.C > C.C**.",
  },
  {
    id: "oc-ch1-25",
    chapter: "Ch 1: Hydrocarbons & Basics",
    topic: "Alkene/Alkyne Additions & Ozonolysis",
    slideRef: "Slide 8",
    title: "1,2-Dimethylcyclohexene + H3O+ Product Count",
    difficulty: "Trap",
    question:
      "How many total stereoisomeric products are formed when the cyclic alkene below reacts with $\\text{H}_3\\text{O}^+$?",
    questionStructureId: "q-hyd-12dmch",
    reactionEquation:
      "$\\text{1,2-Dimethylcyclohexene} \\xrightarrow{\\text{H}_3\\text{O}^+} \\text{1,2-dimethylcyclohexan-1-ol } (2\\text{ chiral centers} \\implies 2^2 = 4)$",
    correctOption: {
      text: "4 (both cis and trans diastereomers, each as a pair of enantiomers)",
    },
    distractors: [
      {
        text: "2 (only one racemic pair because $\\text{H}_2\\text{O}$ attacks anti)",
      },
      {
        text: "3 (a meso form plus a d,l enantiomeric pair)",
      },
      {
        text: "1 (achiral tertiary alcohol with a plane of symmetry)",
      },
    ],
    mechanismNote:
      "Protonation at C2 creates a chiral center at C2 (either $R$ or $S$) and a planar $3^\\circ$ carbocation at C1. $\\text{H}_2\\text{O}$ attacks from above or below at C1, producing 2 chiral centers without a symmetry plane in 1,2-dimethylcyclohexan-1-ol $\\implies 2^2 = \\mathbf{4}$ stereoisomers!",
    trapNote:
      "Two chiral centers with DIFFERENT substituents ($-\\text{OH}$ at C1, $-\\text{H}$ at C2) = NO meso $\\implies 2^2 = 4$!",
  },
  {
    id: "oc-ch1-26",
    chapter: "Ch 1: Hydrocarbons & Basics",
    topic: "Alkene/Alkyne Additions & Ozonolysis",
    slideRef: "Slide 9",
    title: "Ring Expansion + Dehydration on Heating",
    difficulty: "JEE PYQ",
    question:
      "What is the major product formed when the alkene shown below is heated with $\\text{H}_3\\text{O}^+$ ($\\Delta$)?",
    questionStructureId: "q-hyd-1me-1vinyl-cp",
    reactionEquation:
      "$\\text{1-Me-1-vinylcyclopentane} \\xrightarrow{\\text{H}_3\\text{O}^+,\\ \\Delta} \\text{Ring expansion } (5 \\to 6) \\longrightarrow \\text{1,2-dimethylcyclohexene}$",
    correctOption: {
      text: "",
      structureId: "opt-12-dimethylcyclohexene",
    },
    distractors: [
      {
        text: "",
        structureId: "opt-1ethylcyclohexene",
      },
      {
        text: "",
        structureId: "opt-1me-cp-ethanol",
      },
      {
        text: "",
        structureId: "opt-23-dimethylcyclohexene",
      },
    ],
    mechanismNote:
      "Answer: **1,2-Dimethylcyclohexene**. Protonation of $-\\text{CH=CH}_2$ forms a $2^\\circ$ carbocation adjacent to the 5-ring. Ring expansion ($5 \\to 6$) forms a $2^\\circ$ cyclohexyl cation that shifts to the $3^\\circ$ 1,2-dimethylcyclohexyl cation, and heating ($\\Delta$) drives E1 elimination to the tetrasubstituted alkene.",
    trapNote:
      "5-ring adjacent to $\\text{C}^+$ ALWAYS expands $5 \\to 6$; with $\\Delta$, elimination gives most substituted alkene.",
  },
  {
    id: "oc-ch1-27",
    chapter: "Ch 1: Hydrocarbons & Basics",
    topic: "Alkene/Alkyne Additions & Ozonolysis",
    slideRef: "Slide 9",
    title: "NO2-CH=CH2 + HCl (Markovnikov Trap)",
    difficulty: "Trap",
    question:
      "What is the major product of the reaction $\\text{NO}_2\\text{-CH=CH}_2 + \\text{HCl} \\longrightarrow$ ?",
    reactionEquation:
      "$\\text{NO}_2\\text{-CH=CH}_2 + \\text{HCl} \\longrightarrow \\text{NO}_2\\text{-CH}_2\\text{-CH}_2\\text{-Cl}$",
    correctOption: {
      text: "$\\text{NO}_2\\text{-CH}_2\\text{-CH}_2\\text{-Cl}$ (anti-Markovnikov product)",
    },
    distractors: [
      {
        text: "$\\text{NO}_2\\text{-CH(Cl)-CH}_3$ (Markovnikov product)",
      },
      {
        text: "$\\text{Cl-CH=CH-NO}_2$ (vinylic substitution product)",
      },
      {
        text: "$\\text{CH}_3\\text{-CH(Cl)-NO}_2$ (rearranged nitroalkane)",
      },
    ],
    mechanismNote:
      "If $\\text{H}^+$ added via Markovnikov, it would form $\\text{NO}_2\\text{-}\\overset{\\oplus}{\\text{C}}\\text{H-CH}_3$, placing $\\text{C}^+$ right next to the positively charged nitrogen ($\\text{N}^+$) of $-\\text{NO}_2$ ('Two positives can never be together!'). Instead, $\\text{C}^+$ forms at the terminal carbon ($\\text{NO}_2\\text{-CH}_2\\text{-CH}_2^+$), giving $\\text{NO}_2\\text{-CH}_2\\text{-CH}_2\\text{-Cl}$.",
    trapNote:
      "Strong $-M/-I$ groups ($-\\text{NO}_2, -\\text{CF}_3, -\\text{NR}_3^+$) on $\\text{C=C}$ reverse Markovnikov orientation!",
  },
  {
    id: "oc-ch1-28",
    chapter: "Ch 1: Hydrocarbons & Basics",
    topic: "Alkene/Alkyne Additions & Ozonolysis",
    slideRef: "Slide 10",
    title: "Anti-Markovnikov Addition with HCl (JEE PYQ)",
    difficulty: "JEE PYQ",
    question:
      "Which one of the following alkenes when treated with $\\text{HCl}$ yields majorly an **anti-Markovnikov** product?",
    reactionEquation:
      "$\\text{F}_3\\text{C-CH=CH}_2 + \\text{HCl} \\longrightarrow \\text{F}_3\\text{C-CH}_2\\text{-CH}_2\\text{-Cl}$",
    correctOption: {
      text: "$\\text{F}_3\\text{C-CH=CH}_2$",
    },
    distractors: [
      {
        text: "$\\text{CH}_3\\text{O-CH=CH}_2$",
      },
      {
        text: "$\\text{H}_2\\text{N-CH=CH}_2$",
      },
      {
        text: "$\\text{Cl-CH=CH}_2$",
      },
    ],
    mechanismNote:
      "$-\\text{OCH}_3$, $-\\text{NH}_2$, and $-\\text{Cl}$ all have $+R$ lone pairs that stabilize an adjacent $\\alpha$-carbocation (giving the normal Markovnikov product). $-\\text{CF}_3$ has a powerful $-I$ effect with NO $+R$ donation, putting $\\delta^+$ on the $\\alpha$-carbon and forcing $\\text{C}^+$ to the $\\beta$-carbon ($\\text{F}_3\\text{C-CH}_2\\text{-CH}_2^+$).",
    trapNote:
      "$-\\text{CF}_3$ (max $-I$, no $+R$) flips $\\text{HCl}$ addition to anti-Markovnikov!",
  },
  {
    id: "oc-ch1-29",
    chapter: "Ch 1: Hydrocarbons & Basics",
    topic: "Alkene/Alkyne Additions & Ozonolysis",
    slideRef: "Slide 10",
    title: "Peroxide Effect Scope (HBr vs HCl / HI / HF)",
    difficulty: "Tricky",
    question:
      "Propene reacts with $\\text{HX}$ in the presence of organic peroxide ($R_2\\text{O}_2$). Anti-Markovnikov addition occurs:",
    reactionEquation:
      "$\\text{CH}_3\\text{-CH=CH}_2 + \\text{HBr} \\xrightarrow{R_2\\text{O}_2} \\text{CH}_3\\text{-CH}_2\\text{-CH}_2\\text{-Br (Major)}$",
    correctOption: {
      text: "ONLY with $\\text{HBr} / R_2\\text{O}_2$ (not with $\\text{HCl},\\ \\text{HI},$ or $\\text{HF}$).",
    },
    distractors: [
      {
        text: "with both $\\text{HCl} / R_2\\text{O}_2$ and $\\text{HBr} / R_2\\text{O}_2$ (not $\\text{HI}$ or $\\text{HF}$).",
      },
      {
        text: "with $\\text{HBr} / R_2\\text{O}_2$ and $\\text{HI} / R_2\\text{O}_2$ (not $\\text{HCl}$ or $\\text{HF}$).",
      },
      {
        text: "with all four $\\text{HX}$ acids when heated with $R_2\\text{O}_2$ under UV light.",
      },
    ],
    mechanismNote:
      "Only $\\text{HBr} / R_2\\text{O}_2$ has BOTH propagation steps exothermic in free-radical addition. For $\\text{HCl}$ (H-abstraction is endothermic) and $\\text{HI}$ (radical addition to alkene is endothermic), the chain fails and ionic Markovnikov addition dominates.",
    trapNote:
      "Kharasch Peroxide Effect = $\\text{HBr} + R_2\\text{O}_2$ ONLY!",
  },
  {
    id: "oc-ch1-30",
    chapter: "Ch 1: Hydrocarbons & Basics",
    topic: "Alkene/Alkyne Additions & Ozonolysis",
    slideRef: "Slide 10",
    title: "3-Chloro-1-butene + HCl Product Count (JEE PYQ)",
    difficulty: "JEE PYQ",
    question:
      "The total number of possible isomeric products formed when **3-chloro-1-butene** reacts with $\\text{HCl}$ through carbocation formation is:",
    reactionEquation:
      "$\\text{CH}_2=\\text{CH-CH(Cl)-CH}_3 + \\text{HCl} \\longrightarrow \\text{2,3-dichlorobutane (3)} + \\text{2,2-dichlorobutane (1)} = 4$",
    correctOption: {
      text: "4 (meso-2,3-dichlorobutane + d,l-2,3-dichlorobutane + 2,2-dichlorobutane)",
    },
    distractors: [
      {
        text: "3 (only meso- and d,l-2,3-dichlorobutane, no hydride shift due to Cl)",
      },
      {
        text: "5 (4 stereoisomers of 2,3-dichlorobutane + 1 of 2,2-dichlorobutane)",
      },
      {
        text: "2 (only structural isomers: 2,3-dichlorobutane and 2,2-dichlorobutane)",
      },
    ],
    mechanismNote:
      "Protonation gives $\\text{CH}_3\\text{-}\\overset{\\oplus}{\\text{C}}\\text{H-CH(Cl)-CH}_3$. Direct $\\text{Cl}^-$ attack gives 2,3-dichlorobutane, which is symmetrical with 2 chiral centers $\\implies$ **3** stereoisomers (*meso* + *d,l*, NOT $2^2=4$!). A 1,2-H shift gives the octet-stabilized cation $\\text{CH}_3\\text{-CH}_2\\text{-}\\overset{\\oplus}{\\text{C}}\\text{(Cl)-CH}_3$, which yields achiral 2,2-dichlorobutane (**1**). Total = $3 + 1 = \\mathbf{4}$.",
    trapNote:
      "Don't count $2^2=4$ for 2,3-dichlorobutane (it has a *meso* form = 3!) and don't miss the hydride shift to 2,2-dichlorobutane (+1) = **4**!",
  },
  {
    id: "oc-ch1-31",
    chapter: "Ch 1: Hydrocarbons & Basics",
    topic: "Alkene/Alkyne Additions & Ozonolysis",
    slideRef: "Slide 11",
    title: "CAT / TAE Stereochemistry: cis-2-Butene + Br2/CCl4",
    difficulty: "Trap",
    question:
      "Identify the correct Fischer projection and stereochemical outcome for the addition of $\\text{Br}_2 / \\text{CCl}_4$ to **cis-2-butene**:",
    questionStructureId: "opt-cis-2butene",
    reactionEquation:
      "$\\text{cis-2-butene} + \\text{Br}_2/\\text{CCl}_4 \\text{ (Anti)} \\longrightarrow \\text{Threo (Racemic } \\pm\\text{-2,3-dibromobutane)}$",
    correctOption: {
      text: "Threo, racemic mixture",
      structureId: "opt-fischer-threo-br2-rac",
    },
    distractors: [
      {
        text: "Erythro, optically inactive",
        structureId: "opt-fischer-erythro-br2-meso",
      },
      {
        text: "Threo, optically inactive",
        structureId: "opt-fischer-threo-br2-meso",
      },
      {
        text: "Erythro, racemic mixture",
        structureId: "opt-fischer-erythro-br2-rac",
      },
    ],
    mechanismNote:
      "Use **CAT**: **C**is alkene + **A**nti addition ($\\text{Br}_2/\\text{CCl}_4$) $\\to$ **T**hreo (a racemic $(d,l)$ pair, $+\\text{ M.I.}$!). Conversely, **TAE**: **T**rans alkene + **A**nti addition $\\to$ **E**rythro (*meso*).",
    trapNote:
      "CAT = Cis + Anti $\\to$ Threo (Racemic); TAE = Trans + Anti $\\to$ Erythro (Meso).",
  },
  {
    id: "oc-ch1-32",
    chapter: "Ch 1: Hydrocarbons & Basics",
    topic: "Alkene/Alkyne Additions & Ozonolysis",
    slideRef: "Slide 11",
    title: "Halohydrin Formation: Propene + Cl2 / H2O",
    difficulty: "Tricky",
    question:
      "The major product of adding $\\text{Cl}_2 / \\text{H}_2\\text{O}$ to propene ($\\text{H}_3\\text{C-CH=CH}_2$) is:",
    reactionEquation:
      "$\\text{CH}_3\\text{-CH=CH}_2 + \\text{Cl}_2/\\text{H}_2\\text{O} \\xrightarrow{\\text{NCC}} \\text{CH}_3\\text{-CH(OH)-CH}_2\\text{-Cl}$",
    correctOption: {
      text: "$\\text{CH}_3\\text{-CH(OH)-CH}_2\\text{-Cl}$ (1-chloropropan-2-ol, Markovnikov + Anti)",
    },
    distractors: [
      {
        text: "$\\text{CH}_3\\text{-CH(Cl)-CH}_2\\text{-OH}$ (2-chloropropan-1-ol)",
      },
      {
        text: "$\\text{CH}_3\\text{-CH(Cl)-CH}_2\\text{-Cl}$ (1,2-dichloropropane)",
      },
      {
        text: "$\\text{CH}_3\\text{-CH(OH)-CH}_2\\text{-OH}$ (propane-1,2-diol)",
      },
    ],
    mechanismNote:
      "First, $\\text{Cl}_2$ forms a bridged cyclic chloronium ion (NCC). Then the nucleophilic solvent $\\text{H}_2\\text{O}$ opens the ring at the more substituted ($2^\\circ$) carbon (which holds greater $\\delta^+$ in the transition state) from the opposite face $\\implies \\text{CH}_3\\text{-CH(OH)-CH}_2\\text{-Cl}$.",
    trapNote:
      "In $\\text{X}_2 / \\text{H}_2\\text{O}$: $\\text{OH}$ goes Markovnikov (more substituted C) and $\\text{X}$ goes to less substituted C (Anti).",
  },
  {
    id: "oc-ch1-33",
    chapter: "Ch 1: Hydrocarbons & Basics",
    topic: "Alkene/Alkyne Additions & Ozonolysis",
    slideRef: "Slide 12",
    title: "OMDM vs H3O+ & Kucherov's Reaction",
    difficulty: "Tricky",
    question:
      "Which hydration method converts 3-methylbut-1-ene into **3-methylbutan-2-ol** (Markovnikov product WITHOUT carbocation rearrangement), and what reagent converts propyne into **acetone**?",
    reactionEquation:
      "$\\text{OMDM: (1) Hg(OAc)}_2,\\text{H}_2\\text{O (2) NaBH}_4 \\quad | \\quad \\text{Kucherov: HgSO}_4/\\text{H}_2\\text{SO}_4/\\text{H}_2\\text{O}$",
    correctOption: {
      text: "OMDM ($\\text{Hg(OAc)}_2,\\text{H}_2\\text{O} / \\text{NaBH}_4$) for no-rearrangement alcohol; Kucherov ($\\text{HgSO}_4/\\text{H}_2\\text{SO}_4/\\text{H}_2\\text{O}$) for acetone",
    },
    distractors: [
      {
        text: "Acid-catalyzed hydration ($\\text{H}_3\\text{O}^+$) for no-rearrangement alcohol; Hydroboration-oxidation ($\\text{BH}_3/\\text{H}_2\\text{O}_2$) for acetone",
      },
      {
        text: "Hydroboration-oxidation ($\\text{B}_2\\text{H}_6/\\text{H}_2\\text{O}_2$) for Markovnikov alcohol; OMDM for propanal",
      },
      {
        text: "OMDM for anti-Markovnikov alcohol; $\\text{H}_3\\text{O}^+$ alone for rapid conversion of propyne to acetone",
      },
    ],
    mechanismNote:
      "OMDM proceeds through a bridged mercurinium ion (N.C.C) $\\implies$ **Markovnikov + NO Rearrangement** (whereas $\\text{H}_3\\text{O}^+$ forms a classical $\\text{C}^+$ and rearranges!). Alkynes don't hydrate easily with $\\text{H}^+/\\text{H}_2\\text{O}$ alone; Kucherov's reaction ($\\text{HgSO}_4/\\text{H}_2\\text{SO}_4/\\text{H}_2\\text{O}$ or $\\text{Hg}^{2+}$) converts propyne $\\to$ enol $\\to$ **acetone**.",
    trapNote:
      "OMDM = Markovnikov + NO Rearrangement; HBO = Anti-Markovnikov + Syn; Kucherov = Alkyne $\\to$ Ketone.",
  },
  {
    id: "oc-ch1-34",
    chapter: "Ch 1: Hydrocarbons & Basics",
    topic: "Alkene/Alkyne Additions & Ozonolysis",
    slideRef: "Slide 12 & 11",
    title: "Baeyer's Reagent vs Br2/CCl4 on Cyclohexene",
    difficulty: "Trap",
    question:
      "The alkene below treated with **Baeyer's reagent** (cold dil. alkaline $1\\%\\ \\text{KMnO}_4$) gives which stereoisomer?",
    questionStructureId: "q-cyclohexene",
    reactionEquation:
      "$\\text{Cyclohexene} + \\text{cold dil. alk. KMnO}_4 \\xrightarrow{\\text{Syn addition}} \\text{cis-cyclohexane-1,2-diol}$",
    correctOption: {
      text: "",
      structureId: "opt-cyclohexane-syn-diol",
    },
    distractors: [
      {
        text: "",
        structureId: "opt-cyclohexane-anti-diol",
      },
      {
        text: "",
        structureId: "opt-cyclohexane-trans-dbr",
      },
      {
        text: "",
        structureId: "opt-cyclohexane-cis-dbr",
      },
    ],
    mechanismNote:
      "Answer: **cis-Cyclohexane-1,2-diol** (*meso*). Baeyer's reagent (cold dil. alk. $\\text{KMnO}_4$, discharges purple colour) adds two $-\\text{OH}$ groups on the **same side (Syn addition)** via a cyclic manganate ester.",
    trapNote:
      "Cold dil. alk. $\\text{KMnO}_4$ = Syn vic-diol; $\\text{Br}_2/\\text{CCl}_4$ = Anti vic-dibromide.",
  },
  {
    id: "oc-ch1-35",
    chapter: "Ch 1: Hydrocarbons & Basics",
    topic: "Alkene/Alkyne Additions & Ozonolysis",
    slideRef: "Slide 14",
    title: "Cyclohexene + KMnO4–H2SO4 / Heat (OMSGP)",
    difficulty: "JEE PYQ",
    question:
      "The alkene below on heating with acidic $\\text{KMnO}_4$ ($\\text{KMnO}_4\\text{-H}_2\\text{SO}_4,\\ \\Delta$) gives Product 'A':",
    questionStructureId: "q-cyclohexene",
    reactionEquation:
      "$\\text{Cyclohexene} \\xrightarrow{\\text{KMnO}_4\\text{-H}_2\\text{SO}_4,\\ \\Delta} \\text{HOOC-(CH}_2)_4\\text{-COOH (Adipic acid)}$",
    correctOption: {
      text: "Adipic acid — $\\text{HOOC-(CH}_2)_4\\text{-COOH}$",
    },
    distractors: [
      {
        text: "Glutaric acid — $\\text{HOOC-(CH}_2)_3\\text{-COOH}$",
      },
      {
        text: "Succinic acid — $\\text{HOOC-(CH}_2)_2\\text{-COOH}$",
      },
      {
        text: "Oxalic acid — $\\text{HOOC-COOH}$",
      },
    ],
    mechanismNote:
      "Cleaving the $\\text{C=C}$ of a 6-membered ring oxidizes both alkene carbons to $-\\text{COOH}$, leaving 4 internal $-\\text{CH}_2-$ carbons: $\\text{HOOC-(CH}_2)_4\\text{-COOH}$. Recall **O M S G A P** (0, 1, 2, 3, 4, 5 $\\text{CH}_2$): Oxalic(0), Malonic(1), Succinic(2), Glutaric(3), **Adipic(4)**, Pimelic(5).",
    trapNote:
      "Mnemonic **O M S G A P** $\\to$ 0, 1, 2, 3, 4, 5 $\\text{CH}_2$ groups!",
  },
  {
    id: "oc-ch1-36",
    chapter: "Ch 1: Hydrocarbons & Basics",
    topic: "Alkene/Alkyne Additions & Ozonolysis",
    slideRef: "Slide 13",
    title: "Reductive vs Oxidative Ozonolysis",
    difficulty: "Tricky",
    question:
      "What are the products of $R_2\\text{C=CH}_2$ under (i) Reductive ozonolysis ($\\text{O}_3,\\ \\text{Zn/H}_2\\text{O}$ or $\\text{Me}_2\\text{S}$) vs (ii) Oxidative ozonolysis ($\\text{O}_3,\\ \\text{H}_2\\text{O}_2$ or $\\text{Ag}_2\\text{O}$)?",
    reactionEquation:
      "$R_2\\text{C=CH}_2 \\xrightarrow{\\text{Reductive}} R_2\\text{C=O} + \\text{HCHO} \\quad | \\quad R_2\\text{C=CH}_2 \\xrightarrow{\\text{Oxidative}} R_2\\text{C=O} + \\text{CO}_2$",
    correctOption: {
      text: "(i) $R_2\\text{C=O} + \\text{HCHO}$, and (ii) $R_2\\text{C=O} + \\text{CO}_2$",
    },
    distractors: [
      {
        text: "(i) $R_2\\text{C=O} + \\text{HCHO}$, and (ii) $R_2\\text{C=O} + \\text{HCOOH}$",
      },
      {
        text: "(i) $R_2\\text{CH-OH} + \\text{CH}_3\\text{OH}$, and (ii) $R_2\\text{C=O} + \\text{HCHO}$",
      },
      {
        text: "(i) $R_2\\text{C=O} + \\text{CO}_2$, and (ii) $R\\text{COOH} + \\text{CO}_2$",
      },
    ],
    mechanismNote:
      "In reductive ozonolysis ($\\text{Zn/H}_2\\text{O}$ or $(\\text{CH}_3)_2\\text{S}$), $=\\text{CH}_2$ stops at formaldehyde ($\\text{HCHO}$). In oxidative ozonolysis ($\\text{H}_2\\text{O}_2 / \\text{H}_2\\text{O} / \\text{Ag}_2\\text{O}$), $\\text{HCHO} \\to \\text{HCOOH} \\to \\mathbf{\\text{CO}_2 + \\text{H}_2\\text{O}}$! Meanwhile $=\\text{CHR} \\to R\\text{COOH}$ and $=\\text{C}R_2 \\to R_2\\text{C=O}$.",
    trapNote:
      "Oxidative ozonolysis turns terminal $=\\text{CH}_2$ all the way into $\\text{CO}_2$ (not $\\text{HCOOH}$!).",
  },
  {
    id: "oc-ch1-37",
    chapter: "Ch 1: Hydrocarbons & Basics",
    topic: "Alkene/Alkyne Additions & Ozonolysis",
    slideRef: "Slide 14",
    title: "C6H8 Ozonolysis Structure Puzzle",
    difficulty: "JEE PYQ",
    question:
      "A hydrocarbon '$X$' ($\\text{C}_6\\text{H}_8$) consumes 2 moles of $\\text{H}_2$ on catalytic hydrogenation per mole of $X$. On reductive ozonolysis, '$X$' yields 2 moles of methanedicarbaldehyde ($\\text{OHC-CH}_2\\text{-CHO}$). Identify '$X$':",
    reactionEquation:
      "$\\text{C}_6\\text{H}_8 \\ (\\text{DOU}=3) \\xrightarrow{2\\text{H}_2} \\text{C}_6\\text{H}_{12} \\quad | \\quad \\text{C}_6\\text{H}_8 \\xrightarrow{\\text{O}_3/\\text{Zn-H}_2\\text{O}} 2\\,\\text{OHC-CH}_2\\text{-CHO}$",
    correctOption: {
      text: "",
      structureId: "opt-14-cyclohexadiene",
    },
    distractors: [
      {
        text: "",
        structureId: "opt-13-cyclohexadiene",
      },
      {
        text: "",
        structureId: "opt-135-hexatriene",
      },
      {
        text: "",
        structureId: "opt-3methylenecyclopentene",
      },
    ],
    mechanismNote:
      "Answer: **Cyclohexa-1,4-diene**. $\\text{DOF/DOU} = \\frac{14-8}{2} = 3$. Since 1 mol $X$ absorbs $2\\text{ mol H}_2$, $X$ has $2\\pi$ bonds + $1$ ring (rules out acyclic hexa-1,3,5-triene which absorbs $3\\text{ H}_2$). Joining two $\\text{OHC-CH}_2\\text{-CHO}$ fragments by removing $4\\text{ O}$'s across the two $\\text{C=O}$ pairs yields cyclohexa-1,4-diene.",
    trapNote:
      "Align the two $\\text{O=CH-CH}_2\\text{-CH=O}$ units face-to-face and snap the oxygens off $\\to$ 1,4-diene!",
  },
  {
    id: "oc-ch1-38",
    chapter: "Ch 1: Hydrocarbons & Basics",
    topic: "Alkene/Alkyne Additions & Ozonolysis",
    slideRef: "Slide 15",
    title: "Molar Mass from Ethanal + Propanone Ozonolysis",
    difficulty: "JEE PYQ",
    question:
      "Molar mass of hydrocarbon ($X$) which on ozonolysis consumes 1 mol $\\text{O}_3$ per mol of $X$ and gives 1 mol each of **ethanal** and **propanone** is:",
    reactionEquation:
      "$X + 1\\,\\text{O}_3 \\longrightarrow \\text{CH}_3\\text{CHO} + \\text{CH}_3\\text{COCH}_3 \\implies X = \\text{CH}_3\\text{-CH=C(CH}_3)_2$",
    correctOption: {
      text: "$70\\text{ g mol}^{-1}$ (2-methylbut-2-ene, $\\text{C}_5\\text{H}_{10}$)",
    },
    distractors: [
      {
        text: "$68\\text{ g mol}^{-1}$ (2-methylbuta-1,3-diene, $\\text{C}_5\\text{H}_8$)",
      },
      {
        text: "$84\\text{ g mol}^{-1}$ (2,3-dimethylbut-2-ene, $\\text{C}_6\\text{H}_{12}$)",
      },
      {
        text: "$56\\text{ g mol}^{-1}$ (2-methylpropene, $\\text{C}_4\\text{H}_8$)",
      },
    ],
    mechanismNote:
      "Join $\\text{CH}_3\\text{-CH=O}$ and $\\text{O=C(CH}_3)_2$ by removing $\\text{O}_2$ $\\implies \\text{CH}_3\\text{-CH=C(CH}_3)_2$ ($\\text{C}_5\\text{H}_{10}$). Molar mass $= 5(12) + 10(1) = \\mathbf{70\\text{ g mol}^{-1}}$.",
    trapNote:
      "Count carbons directly: ethanal (2 C) + propanone (3 C) = 5 C alkene ($\\text{C}_5\\text{H}_{10} = 70$).",
  },
  {
    id: "oc-ch1-39",
    chapter: "Ch 1: Hydrocarbons & Basics",
    topic: "Alkene/Alkyne Additions & Ozonolysis",
    slideRef: "Slide 15",
    title: "Hydroboration-Oxidation (HBO) Stoichiometry & Regiochemistry",
    difficulty: "Tricky",
    question:
      "In Hydroboration-Oxidation (1) $\\text{B}_2\\text{H}_6/\\text{THF}$ (or $\\text{BH}_3$), (2) $\\text{H}_2\\text{O}_2/\\text{OH}^-$ of propene, what are the molar ratio (alkene : $\\text{BH}_3$), stereochemistry, and product?",
    reactionEquation:
      "$3\\,\\text{CH}_3\\text{CH=CH}_2 + \\text{BH}_3 \\xrightarrow{\\text{THF}} (\\text{CH}_3\\text{CH}_2\\text{CH}_2)_3\\text{B} \\xrightarrow{\\text{H}_2\\text{O}_2/\\text{OH}^-} 3\\,\\text{CH}_3\\text{CH}_2\\text{CH}_2\\text{OH}$",
    correctOption: {
      text: "$3:1$ ratio, **Syn** addition via 4-MCTS, **Anti-Markovnikov** propan-1-ol (no rearrangement)",
    },
    distractors: [
      {
        text: "$1:1$ ratio, **Anti** addition, **Anti-Markovnikov** propan-1-ol (no rearrangement)",
      },
      {
        text: "$3:1$ ratio, **Syn** addition via 4-MCTS, **Markovnikov** propan-2-ol (no rearrangement)",
      },
      {
        text: "$2:1$ ratio, **Anti** addition via NCC, **Anti-Markovnikov** propan-1-ol (rearrangement possible)",
      },
    ],
    mechanismNote:
      "$\text{BH}_3$ has 3 B–H bonds, so 3 moles of alkene react with 1 mole of $\\text{BH}_3$ ($3:1$) via a 4-membered cyclic transition state (**4-MCTS**, *syn/cis* addition, no carbocation, no rearrangement) to give anti-Markovnikov alcohol.",
    trapNote:
      "HBO = $3:1$ (alkene : $\\text{BH}_3$) + Anti-Markovnikov + Syn + No rearrangement.",
  },
  {
    id: "oc-ch1-40",
    chapter: "Ch 1: Hydrocarbons & Basics",
    topic: "Alkene/Alkyne Additions & Ozonolysis",
    slideRef: "Slide 16",
    title: "1-Bromopropene → NaNH2 → Red Hot Fe Tube (873 K)",
    difficulty: "JEE PYQ",
    question:
      "What is the major product 'A' of the sequence: $\\text{CH}_3\\text{-CH=CHBr} \\xrightarrow{\\text{1) NaNH}_2} \\xrightarrow{\\text{2) Red hot iron tube, 873 K}} \\mathbf{A}$?",
    reactionEquation:
      "$\\text{CH}_3\\text{-CH=CHBr} \\xrightarrow{\\text{NaNH}_2} \\text{CH}_3\\text{-C}\\equiv\\text{CH} \\xrightarrow{\\text{Fe tube, 873 K}} \\text{1,3,5-trimethylbenzene}$",
    correctOption: {
      text: "",
      structureId: "opt-135-tmb",
    },
    distractors: [
      {
        text: "",
        structureId: "opt-124-tmb",
      },
      {
        text: "",
        structureId: "opt-123-tmb",
      },
      {
        text: "",
        structureId: "opt-hexamethylbenzene",
      },
    ],
    mechanismNote:
      "Answer: **1,3,5-Trimethylbenzene (Mesitylene)**. Step 1: $\\text{NaNH}_2$ performs dehydrohalogenation of 1-bromopropene to **propyne** ($\\text{CH}_3\\text{-C}\\equiv\\text{CH}$). Step 2: 3 molecules of propyne undergo cyclic trimerisation in a red hot iron tube at $873\\text{ K}$ symmetrically to Mesitylene.",
    trapNote:
      "Propyne + Red hot Fe tube ($873\\text{ K}$) $\\to$ **1,3,5-trimethylbenzene** (symmetrical!), NOT 1,2,4-!",
  },

  // ═══════════════════════════════════════════════════════════════
  // 6. EAS, FRIEDEL-CRAFTS & SN2 (Slides 17–23)
  // ═══════════════════════════════════════════════════════════════
  {
    id: "oc-ch1-41",
    chapter: "Ch 1: Hydrocarbons & Basics",
    topic: "EAS, Friedel-Crafts & SN2",
    slideRef: "Slide 17",
    title: "Active Electrophiles in EAS (Nitration & Sulphonation)",
    difficulty: "Trap",
    question:
      "The active electrophile in (i) Nitration ($\\text{Conc. HNO}_3 + \\text{Conc. H}_2\\text{SO}_4$) and (ii) Sulphonation (Oleum / $\\text{H}_2\\text{SO}_4 + \\text{SO}_3$) of benzene are respectively:",
    reactionEquation:
      "$\\text{Nitration: } \\text{NO}_2^+\\ (\\text{O=}\\overset{\\oplus}{\\text{N}}\\text{=O}) \\quad | \\quad \\text{Sulphonation: } \\text{SO}_3\\text{ (neutral)}$",
    correctOption: {
      text: "(i) $\\text{NO}_2^+$ (nitronium ion) and (ii) $\\text{SO}_3$ (neutral sulfur trioxide)",
    },
    distractors: [
      {
        text: "(i) $\\text{NO}_2^+$ (nitronium ion) and (ii) $\\text{HSO}_3^+$ (protonated sulfonyl ion)",
      },
      {
        text: "(i) $\\text{NO}^+$ (nitrosonium ion) and (ii) $\\text{SO}_3^-$ (sulfite radical)",
      },
      {
        text: "(i) $\\text{NO}_2$ (neutral radical) and (ii) $\\text{SO}_3$ (neutral sulfur trioxide)",
      },
    ],
    mechanismNote:
      "In nitration, $\\text{H}_2\\text{SO}_4$ protonates $\\text{HNO}_3$ to generate linear $\\text{NO}_2^+$ ($\\text{O=}\\overset{\\oplus}{\\text{N}}\\text{=O}$). In sulphonation, the active electrophile is **neutral $\\text{SO}_3$** (with a strongly electrophilic S atom bonded to three electronegative O atoms).",
    trapNote:
      "Nitration electrophile = $\\text{NO}_2^+$ (charged); Sulphonation electrophile = $\\text{SO}_3$ (neutral!).",
  },
  {
    id: "oc-ch1-42",
    chapter: "Ch 1: Hydrocarbons & Basics",
    topic: "EAS, Friedel-Crafts & SN2",
    slideRef: "Slide 18",
    title: "Friedel-Crafts Alkylation Rearrangement (Isobutyl Chloride)",
    difficulty: "Tricky",
    question:
      "Benzene reacts with **isobutyl chloride** ($(\\text{CH}_3)_2\\text{CH-CH}_2\\text{Cl}$) in the presence of anhydrous $\\text{AlCl}_3$ to give as the major product:",
    reactionEquation:
      "$\\text{Ph-H} + (\\text{CH}_3)_2\\text{CH-CH}_2\\text{Cl} \\xrightarrow{\\text{AlCl}_3} [(\\text{CH}_3)_3\\text{C}^+] \\longrightarrow \\text{tert-Butylbenzene}$",
    correctOption: {
      text: "",
      structureId: "opt-tert-butylbenzene",
    },
    distractors: [
      {
        text: "",
        structureId: "opt-isobutylbenzene",
      },
      {
        text: "",
        structureId: "opt-sec-butylbenzene",
      },
      {
        text: "",
        structureId: "opt-n-butylbenzene",
      },
    ],
    mechanismNote:
      "Answer: **tert-Butylbenzene**. $\\text{AlCl}_3$ abstracts $\\text{Cl}^-$ to form $1^\\circ$ isobutyl cation $(\\text{CH}_3)_2\\text{CH-CH}_2^+$, which immediately undergoes a 1,2-hydride shift to the much more stable $3^\\circ$ *tert*-butyl cation $(\\text{CH}_3)_3\\text{C}^+$.",
    trapNote:
      "FC Alkylation = classical $\\text{C}^+$ intermediate $\\implies$ rearrangement ALWAYS happens! (Use FC Acylation + Clemmensen/WK to avoid rearrangement.)",
  },
  {
    id: "oc-ch1-43",
    chapter: "Ch 1: Hydrocarbons & Basics",
    topic: "EAS, Friedel-Crafts & SN2",
    slideRef: "Slide 18",
    title: "Intramolecular Friedel-Crafts: 1-Chloro-3-phenylpropane",
    difficulty: "Tricky",
    question:
      "Treating the arylalkyl chloride shown below with anhydrous $\\text{AlCl}_3$ gives which major cyclic product?",
    questionStructureId: "q-fc-3ph-1cl-propane",
    reactionEquation:
      "$\\text{Ph-CH}_2\\text{CH}_2\\text{CH}_2\\text{Cl} \\xrightarrow{\\text{AlCl}_3} \\text{Indane (5-membered fused ring)}$",
    correctOption: {
      text: "",
      structureId: "opt-indane",
    },
    distractors: [
      {
        text: "",
        structureId: "opt-tetralin",
      },
      {
        text: "",
        structureId: "opt-1ph-propene",
      },
      {
        text: "",
        structureId: "opt-1me-benzocyclobutene",
      },
    ],
    mechanismNote:
      "Answer: **Indane** (benzene fused to 5-membered ring). $\\text{AlCl}_3$ generates $\\text{Ph-CH}_2\\text{CH}_2\\text{CH}_2^+$. Even though it is $1^\\circ$, fast intramolecular attack onto the *ortho* position closes a strain-free 5-membered ring.",
    trapNote:
      "Count chain carbons carefully: 3-carbon tether ($-\\text{CH}_2\\text{CH}_2\\text{CH}_2-$) = 5-membered fused ring (**Indane**), 4-carbon tether = 6-membered (**Tetralin**).",
  },
  {
    id: "oc-ch1-44",
    chapter: "Ch 1: Hydrocarbons & Basics",
    topic: "EAS, Friedel-Crafts & SN2",
    slideRef: "Slide 19",
    title: "Intramolecular FC: Rearrangement + Ortho vs Para Sterics",
    difficulty: "JEE PYQ",
    question:
      "Predict the major cyclised product when the arylalkyl chloride shown below is treated with (1) $\\text{Anhyd. AlCl}_3$, (2) $\\text{H}_2\\text{O}$:",
    questionStructureId: "q-fc-meta-och3-chain",
    reactionEquation:
      "$1^\\circ\\text{ C}^+ \\xrightarrow{1,2\\text{-H shift}} 3^\\circ\\text{ C}^+ \\xrightarrow{\\text{para to }-\\text{OCH}_3\\text{ (less repulsion)}} \\text{6-Methoxy-1,1-dimethylindane}$",
    correctOption: {
      text: "",
      structureId: "opt-fc-para-dimethylindane",
    },
    distractors: [
      {
        text: "",
        structureId: "opt-fc-ortho-dimethylindane",
      },
      {
        text: "",
        structureId: "opt-fc-para-tetralin-me",
      },
      {
        text: "",
        structureId: "opt-fc-ortho-tetralin-me",
      },
    ],
    mechanismNote:
      "Answer: **6-Methoxy-1,1-dimethylindane** (*para* ring closure). Two traps combined! (1) The $1^\\circ$ carbocation $-\\text{CH(CH}_3)-\\text{CH}_2^+$ rearranges via 1,2-H shift to the $3^\\circ$ carbocation $-\\text{C}^+(\\text{CH}_3)_2$, shortening the tether to a 5-membered ring! (2) $-\\text{OCH}_3$ ($+M$) activates both *ortho* and *para* positions, but the bulky $3^\\circ$ carbocation suffers steric repulsion *ortho* to $-\\text{OCH}_3$, so it attacks **para** to $-\\text{OCH}_3$!",
    trapNote:
      "Step 1: $1^\\circ \\to 3^\\circ$ hydride shift (gives 5-ring!). Step 2: Attack *para* to $-\\text{OCH}_3$ (avoids *ortho* steric repulsion).",
  },
  {
    id: "oc-ch1-45",
    chapter: "Ch 1: Hydrocarbons & Basics",
    topic: "EAS, Friedel-Crafts & SN2",
    slideRef: "Slide 19",
    title: "EAS Reactivity Order (EDG vs EWG)",
    difficulty: "Tricky",
    question:
      "Arrange (a) Toluene ($\\text{Ph-CH}_3$), (b) Benzene, (c) $\\text{Ph-CF}_3$, (d) Anisole ($\\text{Ph-OCH}_3$), and (e) $N,N$-Dimethylaniline ($\\text{Ph-NMe}_2$) in **decreasing** order of reactivity towards electrophilic aromatic substitution:",
    reactionEquation:
      "$\\text{Ph-NMe}_2\\ (+M) > \\text{Ph-OCH}_3\\ (+M) > \\text{Ph-CH}_3\\ (+H/+I) > \\text{Ph-H} > \\text{Ph-CF}_3\\ (-I/-H)$",
    correctOption: {
      text: "$e > d > a > b > c$",
    },
    distractors: [
      {
        text: "$d > e > a > b > c$",
      },
      {
        text: "$e > d > b > a > c$",
      },
      {
        text: "$e > a > d > b > c$",
      },
    ],
    mechanismNote:
      "Electrophiles seek electron-rich rings. $+M$ power of $-\\text{NMe}_2$ ($e$) beats $-\\text{OCH}_3$ ($d$) because N is less electronegative and donates its lone pair more readily. Next is $+H/+I$ $-\\text{CH}_3$ ($a$), neutral benzene ($b$), and strongly deactivating EWG $-\\text{CF}_3$ ($c$).",
    trapNote:
      "$-\\text{NMe}_2 > -\\text{OCH}_3 > -\\text{CH}_3 > -\\text{H} > -\\text{CF}_3$ ($e > d > a > b > c$).",
  },
  {
    id: "oc-ch1-46",
    chapter: "Ch 1: Hydrocarbons & Basics",
    topic: "EAS, Friedel-Crafts & SN2",
    slideRef: "Slide 19",
    title: "Nitration of N-Phenylbenzamide",
    difficulty: "JEE PYQ",
    question:
      "Predict the major mononitration product when **$N$-phenylbenzamide** is treated with $\\text{HNO}_3 / \\text{Conc. H}_2\\text{SO}_4$:",
    questionStructureId: "q-nitration-nphenylbenzamide",
    reactionEquation:
      "$\\text{Ph-NH-C(=O)-Ph} \\xrightarrow{\\text{HNO}_3/\\text{H}_2\\text{SO}_4} p\\text{-NO}_2\\text{-C}_6\\text{H}_4\\text{-NH-C(=O)-Ph}$",
    correctOption: {
      text: "",
      structureId: "opt-benzamide-para-nh",
    },
    distractors: [
      {
        text: "",
        structureId: "opt-benzamide-meta-co",
      },
      {
        text: "",
        structureId: "opt-benzamide-para-co",
      },
      {
        text: "",
        structureId: "opt-benzamide-meta-nh",
      },
    ],
    mechanismNote:
      "Answer: **para to $-\\text{NH}-$**. The left ring is directly bonded to $-\\text{NH}-$ (an **EDG** with $+M$ lone pair $\\implies$ electron-rich, $o/p$-directing, *para* major). The right ring is bonded to $-\\text{C(=O)}-$ (an **EWG** $\\implies$ electron-deficient, deactivated). EAS always attacks the more activated ring!",
    trapNote:
      "Between two benzene rings, nitration ALWAYS attacks the ring bonded to the $+M$ group ($-\\text{NH}-$), at *para*!",
  },
  {
    id: "oc-ch1-47",
    chapter: "Ch 1: Hydrocarbons & Basics",
    topic: "EAS, Friedel-Crafts & SN2",
    slideRef: "Slide 20",
    title: "Failures of Friedel-Crafts Reactions & Chlorobenzene",
    difficulty: "Trap",
    question:
      "Which statement accurately explains Friedel-Crafts failures and chlorobenzene's behaviour?",
    reactionEquation:
      "$\\text{Ph-NH}_2,\\ \\text{Ph-NO}_2,\\ \\text{Ph-CHO},\\ \\text{Ph-COR},\\ \\text{Ph-CN} \\not\\to \\text{FC Rxn (consume AlCl}_3\\text{)}$",
    correctOption: {
      text: "Aniline ($\\text{Ph-NH}_2$) and $-\\text{NO}_2, -\\text{CHO}, -\\text{COR}, -\\text{CN}$ fail FC because they act as Lewis bases and complex with $\\text{AlCl}_3$; Chlorobenzene is deactivated ($-I$) yet $o/p$-directing ($+R$).",
    },
    distractors: [
      {
        text: "Aniline fails FC due to $-I$ deactivation, while nitrobenzene undergoes FC slowly at high temperature because $-\\text{NO}_2$ is a $m$-director.",
      },
      {
        text: "Chlorobenzene fails FC completely because $-\\text{Cl}$ is a Lewis base; Phenol fails FC completely under all conditions.",
      },
      {
        text: "Chlorobenzene is deactivated by $-R$ and $o/p$-directing by $+I$; Benzaldehyde gives rapid *meta*-FC acylation.",
      },
    ],
    mechanismNote:
      "Strongly deactivating groups ($-\\text{NO}_2, -\\text{CHO}, -\\text{COR}, -\\text{CN}$) AND Lewis-base groups like aniline ($-\\text{NH}_2$) react with the Lewis acid $\\text{AlCl}_3$ to form deactivating salts/adducts, so FC fails. Phenol and chlorobenzene still undergo FC with limitations; in chlorobenzene, **$-I > +R$** makes it deactivated, while **$+R$** controls $o/p$-orientation!",
    trapNote:
      "Chlorobenzene: Deactivating because of **$-I$**, $o/p$-directing because of **$+R$**. Aniline + $\\text{AlCl}_3$ = Lewis acid-base salt $\\implies$ NO FC!",
  },
  {
    id: "oc-ch1-48",
    chapter: "Ch 1: Hydrocarbons & Basics",
    topic: "EAS, Friedel-Crafts & SN2",
    slideRef: "Slide 21",
    title: "Clemmensen vs Wolff-Kishner vs Mozingo Reduction",
    difficulty: "Tricky",
    question:
      "Which set correctly matches the three carbonyl-to-methylene ($\\text{C=O} \\to \\text{CH}_2$) reductions with their reagents and medium?",
    reactionEquation:
      "$\\text{Clemmensen: Zn-Hg/HCl} \\quad | \\quad \\text{Wolff-Kishner: N}_2\\text{H}_4/\\text{KOH} \\quad | \\quad \\text{Mozingo: } \\text{HS-(CH}_2)_3\\text{-SH / Raney Ni}$",
    correctOption: {
      text: "Clemmensen: $\\text{Zn-Hg / Conc. HCl}$ (acidic); Wolff-Kishner: $\\text{N}_2\\text{H}_4 / \\text{KOH}$ (basic); Mozingo: dithiol $\\text{HS-(CH}_2)_3\\text{-SH}$ (neutral)",
    },
    distractors: [
      {
        text: "Clemmensen: $\\text{N}_2\\text{H}_4 / \\text{KOH}$ (basic); Wolff-Kishner: $\\text{Zn-Hg / HCl}$ (acidic); Mozingo: $\\text{LiAlH}_4$ (neutral)",
      },
      {
        text: "Clemmensen: $\\text{Zn-Hg / Conc. HCl}$ (acidic); Wolff-Kishner: $\\text{HS-(CH}_2)_3\\text{-SH / H}^+$; Mozingo: $\\text{NH}_2\\text{NH}_2 / \\text{KOH}$",
      },
      {
        text: "Clemmensen: $\\text{Zn / NaOH}$ (basic); Wolff-Kishner: $\\text{N}_2\\text{H}_4 / \\text{H}_2\\text{SO}_4$ (acidic); Mozingo: $\\text{NaBH}_4 / \\text{EtOH}$",
      },
    ],
    mechanismNote:
      "All three reduce $\\text{C=O} \\to \\text{CH}_2$: Clemmensen uses $\\text{Zn-Hg / Conc. HCl}$ (avoid if acid-sensitive $-\\text{OH}$ is present); Wolff-Kishner uses $\\text{NH}_2\\text{-NH}_2 / \\text{KOH}$ (avoid if base-sensitive $-\\text{Br}$ is present); Mozingo uses 1,3-propanedithiol + Raney Ni (neutral!).",
    trapNote:
      "Acid-sensitive substrate? Use Wolff-Kishner or Mozingo. Base-sensitive substrate? Use Clemmensen or Mozingo.",
  },
  {
    id: "oc-ch1-49",
    chapter: "Ch 1: Hydrocarbons & Basics",
    topic: "EAS, Friedel-Crafts & SN2",
    slideRef: "Slide 21",
    title: "Synthesis of 4-Bromo-2-nitroethylbenzene (JEE PYQ)",
    difficulty: "JEE PYQ",
    question:
      "The correct sequence of reagents used to synthesize the target compound shown below from benzene is:",
    questionStructureId: "q-4br-2no2-ethylbenzene",
    reactionEquation:
      "$\\text{Benzene} \\xrightarrow{\\text{CH}_3\\text{COCl/AlCl}_3} \\xrightarrow{\\text{Zn-Hg/HCl}} \\xrightarrow{\\text{Br}_2/\\text{AlBr}_3} \\xrightarrow{\\text{HNO}_3/\\text{H}_2\\text{SO}_4} \\text{4-Br-2-NO}_2\\text{-ethylbenzene}$",
    correctOption: {
      text: "$\\text{CH}_3\\text{COCl/AlCl}_3,\\ \\text{Zn-Hg/HCl},\\ \\text{Br}_2/\\text{AlBr}_3,\\ \\text{HNO}_3/\\text{H}_2\\text{SO}_4$",
    },
    distractors: [
      {
        text: "$\\text{HNO}_3/\\text{H}_2\\text{SO}_4,\\ \\text{Br}_2/\\text{AlCl}_3,\\ \\text{CH}_3\\text{COCl/AlCl}_3,\\ \\text{Zn-Hg/HCl}$",
      },
      {
        text: "$\\text{Br}_2/\\text{AlBr}_3,\\ \\text{CH}_3\\text{COCl/AlCl}_3,\\ \\text{HNO}_3/\\text{H}_2\\text{SO}_4,\\ \\text{Zn/HCl}$",
      },
      {
        text: "$\\text{CH}_3\\text{COCl/AlCl}_3,\\ \\text{Br}_2/\\text{AlBr}_3,\\ \\text{HNO}_3/\\text{H}_2\\text{SO}_4,\\ \\text{Zn/HCl}$",
      },
    ],
    mechanismNote:
      "(1) FC Acylation gives acetophenone $\\to$ (2) Clemmensen ($\\text{Zn-Hg/HCl}$) gives ethylbenzene $\\to$ (3) Bromination ($\\text{Br}_2/\\text{AlBr}_3$) goes *para* to ethyl (4-bromoethylbenzene) $\\to$ (4) Nitration is directed by activating ethyl ($o/p$, *para* blocked $\\implies$ C2 *ortho* to ethyl!) giving **4-bromo-2-nitroethylbenzene**. Note why the others fail: starting with $\\text{HNO}_3$ prevents FC acylation; brominating acetophenone puts Br at *meta* (C3); nitrating 4-bromoacetophenone puts $\\text{NO}_2$ at C3 (not C2!).",
    trapNote:
      "Acylate $\\to$ Reduce to Ethyl $\\to$ Brominate (*para*) $\\to$ Nitrate (*ortho* to Ethyl)!",
  },
  {
    id: "oc-ch1-50",
    chapter: "Ch 1: Hydrocarbons & Basics",
    topic: "EAS, Friedel-Crafts & SN2",
    slideRef: "Slide 22 & 23",
    title: "SN2 Nucleophilicity in Water vs DMSO & Substrate Limit",
    difficulty: "Trap",
    question:
      "Which statement about $\\text{S}_\\text{N}2$ reactions and solvent effects is 100% CORRECT?",
    reactionEquation:
      "$\\text{Water (Protic): } \\text{F}^- < \\text{Cl}^- < \\text{Br}^- < \\text{I}^- \\quad | \\quad \\text{DMSO (Aprotic): } \\text{F}^- > \\text{Cl}^- > \\text{Br}^- > \\text{I}^-$",
    correctOption: {
      text: "Nucleophilicity order is $\\text{F}^- < \\text{Cl}^- < \\text{Br}^- < \\text{I}^-$ in water (polar protic) and $\\text{F}^- > \\text{Cl}^- > \\text{Br}^- > \\text{I}^-$ in DMSO (polar aprotic); $3^\\circ$ alkyl halides give NO $\\text{S}_\\text{N}2$.",
    },
    distractors: [
      {
        text: "Nucleophilicity order is $\\text{F}^- > \\text{Cl}^- > \\text{Br}^- > \\text{I}^-$ in water and $\\text{F}^- < \\text{Cl}^- < \\text{Br}^- < \\text{I}^-$ in DMSO; $3^\\circ$ alkyl halides give slow $\\text{S}_\\text{N}2$.",
      },
      {
        text: "Nucleophilicity order is $\\text{F}^- < \\text{Cl}^- < \\text{Br}^- < \\text{I}^-$ in both water and DMSO because polarizability always dominates.",
      },
      {
        text: "Acetone, DMSO, DMF, and *tert*-butanol are all polar aprotic solvents that accelerate $\\text{S}_\\text{N}2$ equally.",
      },
    ],
    mechanismNote:
      "In **polar protic** solvents ($\\text{H}_2\\text{O}$, methanol, ammonia, *tert*-butanol — have acidic H for H-bonding), small $\\text{F}^-$ is tightly caged by solvation, so $\\text{I}^-$ is the strongest nucleophile. In **polar aprotic** solvents (Acetone, DMSO, DMF, Pyridine), anions are unsolvated ('naked'), so basicity rules: $\\text{F}^- > \\text{Cl}^- > \\text{Br}^- > \\text{I}^-$. And there is **NO $\\text{S}_\\text{N}2$ in $3^\\circ$ alkyl halides** due to backside steric blockade.",
    trapNote:
      "*tert*-Butanol is polar PROTIC (H-bonds via $-\\text{OH}$)! DMSO/DMF/Acetone/Pyridine = polar APROTIC.",
  },
  {
    id: "oc-ch1-51",
    chapter: "Ch 1: Hydrocarbons & Basics",
    topic: "Alkene/Alkyne Additions & Ozonolysis",
    slideRef: "Slide 10",
    title: "Regioselective 2 HBr Addition to Nitro-Diene",
    difficulty: "Trap",
    question:
      "Predict the major product when the conjugated nitro-diene shown below reacts with **2 equivalents of $\\text{HBr}$**:",
    questionStructureId: "q-diene-me-no2",
    reactionEquation:
      "$\\text{1-Methyl-4-nitrocyclohexa-1,3-diene} + 2\\,\\text{HBr} \\longrightarrow \\text{1,3-dibromo-1-methyl-4-nitrocyclohexane}$",
    correctOption: {
      text: "",
      structureId: "opt-13-dibromo-1me-4no2",
    },
    distractors: [
      {
        text: "",
        structureId: "opt-14-dibromo-1me-4no2",
      },
      {
        text: "",
        structureId: "opt-23-dibromo-1me-4no2",
      },
      {
        text: "",
        structureId: "opt-24-dibromo-1me-4no2",
      },
    ],
    mechanismNote:
      "Answer: **1,3-dibromo-1-methyl-4-nitrocyclohexane**. On the top $\\text{C=C}$, $\\text{Br}^-$ attacks C1 (bearing $-\\text{CH}_3$, $3^\\circ$ carbocation). On the bottom $\\text{C=C}$ adjacent to $-\\text{NO}_2$, forming $\\text{C}^+$ at C4 next to $-\\text{NO}_2$ is strongly destabilized, so $\\text{Br}^-$ attacks C3 (away from $-\\text{NO}_2$).",
    trapNote:
      "Never place a carbocation $\\alpha$ to $-\\text{NO}_2$; $\\text{Br}$ goes to C1 (next to $\\text{CH}_3$) and C3 (meta to $\\text{CH}_3$, away from $\\text{NO}_2$)!",
  },
];

export const ORGANIC_SAMPLE_QUESTIONS: OrganicQuestionItem[] =
  RAW_ORGANIC_QUESTIONS.map((item, idx) => ({
    ...item,
    starred: false,
    timesSeen: 0,
    timesCorrect: 0,
    correctStreak: 0,
    mistakeCount: 0,
    inMistakeVault: false,
    createdAt: BASE_TIME + idx,
    isDefaultSample: true,
  }));
