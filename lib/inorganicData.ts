import type { InorganicQuestionItem } from "@/lib/types";
import {
  CH2_DF_BLOCK_QUESTIONS,
  INORGANIC_CH2_TOPICS,
} from "@/lib/inorganicCh2Data";

export const INORGANIC_SEED_VERSION = "ioc-ch2-dfblock-v1";

export const INORGANIC_CHAPTER_ORDER: string[] = [
  "Ch 1: Periodicity in Properties",
  "Ch 2: d and f Block Elements",
];

export const INORGANIC_TOPIC_ORDER: string[] = [
  "IUPAC, Block & Slater's Rule",
  "Atomic & Ionic Radius",
  "Ionisation Enthalpy",
  "Electron Gain Enthalpy",
  "Electronegativity & Bonding",
  "Oxides, Hydroxides & Reactivity",
  ...INORGANIC_CH2_TOPICS,
];

const BASE_TIME = 1764900000000;

type SeedInput = Omit<
  InorganicQuestionItem,
  | "starred"
  | "timesSeen"
  | "timesCorrect"
  | "correctStreak"
  | "mistakeCount"
  | "inMistakeVault"
  | "createdAt"
  | "isDefaultSample"
>;

const RAW_INORGANIC_QUESTIONS: SeedInput[] = [
  // ═══════════════════════════════════════════════════════════════
  // 1. IUPAC, BLOCK & SLATER'S RULE (Page 1 & 3)
  // ═══════════════════════════════════════════════════════════════
  {
    id: "ioc-ch1-01",
    chapter: "Ch 1: Periodicity in Properties",
    topic: "IUPAC, Block & Slater's Rule",
    pageRef: "Page 1",
    title: "IUPAC Nomenclature for Z > 100",
    difficulty: "Tricky",
    question:
      "Using IUPAC roots ($0=\\text{nil},\\ 1=\\text{un},\\ 2=\\text{bi},\\ 3=\\text{tri},\\ 4=\\text{quad},\\ 5=\\text{pent},\\ 6=\\text{hex},\\ 7=\\text{sept},\\ 8=\\text{oct},\\ 9=\\text{enn}$), which pair of atomic number and IUPAC name/symbol is **INCORRECT**?",
    trendSummary:
      "$108 \\to \\text{unniloctium (Uno)} \\quad | \\quad 7 = \\text{sept (s)},\\ 8 = \\text{oct (o)},\\ 9 = \\text{enn (e)}$",
    correctOption:
      "$Z = 109 \\to$ unnilnonium (Unn)",
    distractors: [
      "$Z = 108 \\to$ unniloctium (Uno)",
      "$Z = 117 \\to$ ununseptium (Uus)",
      "$Z = 104 \\to$ unnilquadium (Unq)",
    ],
    explanationNote:
      "Digit $9$ uses the root **enn** (symbol `e`), NOT `non`! So $Z = 109$ is **unnilennium (Une)**, not unnilnonium.",
    trapNote:
      "$4=\\text{quad (q)},\\ 7=\\text{sept (s)},\\ 8=\\text{oct (o)},\\ 9=\\text{enn (e)}$ — watch out for `enn` (not `non`) and `sept` (not `hept`)!",
  },
  {
    id: "ioc-ch1-02",
    chapter: "Ch 1: Periodicity in Properties",
    topic: "IUPAC, Block & Slater's Rule",
    pageRef: "Page 1",
    title: "Group 15, 16 & 17 Family Names",
    difficulty: "Tricky",
    question:
      "Which set correctly matches Group 15, Group 16, and Group 17 with their standard chemical family names?",
    trendSummary:
      "$\\text{G-15: Pnictogens} \\quad | \\quad \\text{G-16: Chalcogens} \\quad | \\quad \\text{G-17: Halogens}$",
    correctOption:
      "G-15: Pnictogens, G-16: Chalcogens, G-17: Halogens",
    distractors: [
      "G-15: Chalcogens, G-16: Pnictogens, G-17: Halogens",
      "G-15: Pnictogens, G-16: Halogens, G-17: Chalcogens",
      "G-15: Aerogens, G-16: Chalcogens, G-17: Pnictogens",
    ],
    explanationNote:
      "G-15 (Nitrogen family) = **Pnictogens**; G-16 (Oxygen family) = **Chalcogens** (ore-forming); G-17 ($\\text{F, Cl, Br, I}$) = **Halogens** (salt-forming).",
    trapNote:
      "15 = Pnictogens, 16 = Chalcogens, 17 = Halogens.",
  },
  {
    id: "ioc-ch1-03",
    chapter: "Ch 1: Periodicity in Properties",
    topic: "IUPAC, Block & Slater's Rule",
    pageRef: "Page 1 & 3",
    title: "Group Number & General Block Configurations",
    difficulty: "Trap",
    question:
      "Which rule for determining group number and general electronic configuration is **INCORRECT**?",
    trendSummary:
      "$s\\text{-grp} = n_v \\quad | \\quad p\\text{-grp} = 10 + n_v \\quad | \\quad d\\text{-grp} = n_{ns} + n_{(n-1)d}$",
    correctOption:
      "For $f$-block elements, general configuration is $(n-2)f^{1\\text{–}14}\\,(n-1)d^{0\\text{–}10}\\,ns^{0\\text{–}2}$",
    distractors: [
      "For $p$-block elements, Group No. $= 10 + \\text{No. of valence } e^-$",
      "For $d$-block elements, Group No. $= \\text{No. of } e^- \\text{ in } n^{\\text{th}} \\text{ shell} + \\text{No. of } e^- \\text{ in } (n-1)d$",
      "For $d$-block elements, general configuration is $(n-1)d^{1\\text{–}10}\\,ns^{0\\text{–}2}$ (e.g. Pd is $4d^{10}5s^0$)",
    ],
    explanationNote:
      "For $f$-block elements, the general configuration is $(n-2)f^{0\\text{–}14}\\,(n-1)d^{0\\text{–}1}\\,ns^2$ (note $ns^2$ and only $0\\text{–}1$ in $(n-1)d$, NOT $d^{0\\text{–}10}$ and $ns^{0\\text{–}2}$!). Remember $d$-block allows $ns^{0\\text{–}2}$ (e.g., $\\text{Pd}$).",
    trapNote:
      "$d$-block: $(n-1)d^{1\\text{–}10}ns^{0\\text{–}2}$; $f$-block: $(n-2)f^{0\\text{–}14}(n-1)d^{0\\text{–}1}ns^2$.",
  },
  {
    id: "ioc-ch1-04",
    chapter: "Ch 1: Periodicity in Properties",
    topic: "IUPAC, Block & Slater's Rule",
    pageRef: "Page 1",
    title: "Shielding Effect Order of Subshells",
    difficulty: "Tricky",
    question:
      "The decreasing order of shielding (screening) power of subshells for a given principal shell $n$ is:",
    trendSummary:
      "$\\text{Shielding order: } s > p > d > f$",
    correctOption:
      "$s > p > d > f$",
    distractors: [
      "$f > d > p > s$",
      "$s > p > f > d$",
      "$p > s > d > f$",
    ],
    explanationNote:
      "$s$-orbitals are spherical and penetrate closest to the nucleus, shielding outer electrons most effectively; $d$ and especially diffuse $f$-orbitals shield very poorly (causing lanthanide & $d$-block contractions!).",
    trapNote:
      "Shielding: **$s > p > d > f$** (poor $3d$ & $4f$ shielding drives Ga/Al and Tl/In IE anomalies!).",
  },
  {
    id: "ioc-ch1-05",
    chapter: "Ch 1: Periodicity in Properties",
    topic: "IUPAC, Block & Slater's Rule",
    pageRef: "Page 1",
    title: "Slater's Rule for 3p Electron (Sulfur, Z = 16)",
    difficulty: "JEE PYQ",
    question:
      "Using Slater's rule for Sulfur ($Z=16$: $1s^2\\,2s^2\\,2p^6\\,3s^2\\,3p^4$), calculate the shielding constant $\\sigma$ and effective nuclear charge $Z_{\\text{eff}}$ on a **$3p$ electron**:",
    trendSummary:
      "$\\sigma = (0.35 \\times 5) + (0.85 \\times 8) + (1 \\times 2) = 10.55 \\implies Z_{\\text{eff}} = 16 - 10.55 = 5.45$",
    correctOption:
      "$\\sigma = 10.55,\\quad Z_{\\text{eff}} = 5.45$",
    distractors: [
      "$\\sigma = 10.90,\\quad Z_{\\text{eff}} = 5.10$",
      "$\\sigma = 10.20,\\quad Z_{\\text{eff}} = 5.80$",
      "$\\sigma = 9.55,\\quad Z_{\\text{eff}} = 6.45$",
    ],
    explanationNote:
      "For an $(s,p)$ valence electron: the other $5$ electrons in the same $(3s,3p)$ group contribute $0.35$ each ($5\\times 0.35 = 1.75$); the $8$ electrons in $(n-1)$ ($2s,2p$) contribute $0.85$ each ($8\\times 0.85 = 6.80$); the $2$ electrons in $1s$ contribute $1.00$ each ($2.00$). Total $\\sigma = 10.55$, so $Z_{\\text{eff}} = 16 - 10.55 = \\mathbf{5.45}$. (Trap: $10.90$ forgets to exclude the test electron itself!)",
    trapNote:
      "For $(s,p)$ electron: same shell $= 0.35 \\times (N-1)$, $(n-1) = 0.85$, inner $= 1.00$.",
  },
  {
    id: "ioc-ch1-06",
    chapter: "Ch 1: Periodicity in Properties",
    topic: "IUPAC, Block & Slater's Rule",
    pageRef: "Page 1",
    title: "Slater's Rule for 3d Electron (Zinc, Z = 30)",
    difficulty: "Trap",
    question:
      "Using Slater's rule for Zinc ($Z=30$: $(1s^2)(2s^2\\,2p^6)(3s^2\\,3p^6)(3d^{10})(4s^2)$), find $\\sigma$ and $Z_{\\text{eff}}$ experienced by a **$3d$ electron**:",
    trendSummary:
      "$\\sigma = (0.35 \\times 9) + (1 \\times 18) + (0 \\times 2) = 21.15 \\implies Z_{\\text{eff}} = 30 - 21.15 = 8.85$",
    correctOption:
      "$\\sigma = 21.15,\\quad Z_{\\text{eff}} = 8.85$",
    distractors: [
      "$\\sigma = 21.85,\\quad Z_{\\text{eff}} = 8.15$",
      "$\\sigma = 19.95,\\quad Z_{\\text{eff}} = 10.05$",
      "$\\sigma = 21.50,\\quad Z_{\\text{eff}} = 8.50$",
    ],
    explanationNote:
      "For a $d$ or $f$ electron: $4s^2$ electrons are OUTSIDE $(3d)$ and contribute **$0$**! The other $9$ electrons in $(3d)$ contribute $0.35$ each ($3.15$), and ALL $18$ electrons in inner groups $(1s^2, 2s^2 2p^6, 3s^2 3p^6)$ contribute **$1.00$** each ($18.00$) — NOT $0.85$! Thus $\\sigma = 21.15,\\ Z_{\\text{eff}} = 30 - 21.15 = \\mathbf{8.85}$.",
    trapNote:
      "For $d/f$ electron: ALL inner groups below $(nd)$ count $1.00$ (never $0.85$), and outer $ns^2$ counts $0$!",
  },

  // ═══════════════════════════════════════════════════════════════
  // 2. ATOMIC & IONIC RADIUS (Page 2)
  // ═══════════════════════════════════════════════════════════════
  {
    id: "ioc-ch1-07",
    chapter: "Ch 1: Periodicity in Properties",
    topic: "Atomic & Ionic Radius",
    pageRef: "Page 2",
    title: "Isoelectronic Radius & Z/e Ratio Rule",
    difficulty: "Tricky",
    question:
      "For isoelectronic species, how does ionic radius vary with nuclear charge $Z$, electron count $e$, and ionic charge?",
    trendSummary:
      "$\\frac{Z}{e} \\uparrow \\implies R \\downarrow \\quad | \\quad (-\\text{ve charge}) \\uparrow \\implies \\text{size} \\uparrow,\\quad (+\\text{ve charge}) \\uparrow \\implies \\text{size} \\downarrow$",
    correctOption:
      "Higher $Z/e$ decreases radius; more $-\\text{ve}$ charge increases size while more $+\\text{ve}$ charge decreases size.",
    distractors: [
      "Higher $Z/e$ increases radius; more $-\\text{ve}$ charge decreases size while more $+\\text{ve}$ charge increases size.",
      "Higher $Z/e$ decreases radius; both $-\\text{ve}$ and $+\\text{ve}$ charges increase size relative to neutral atom.",
      "Radius depends only on principal quantum number $n$ and is identical for all isoelectronic ions.",
    ],
    explanationNote:
      "Greater $Z/e$ means stronger nuclear pull per electron $\\implies$ smaller radius ($R \\downarrow$). Anions expand due to extra $e^-$–$e^-$ repulsion ($A^- > A$); cations shrink due to higher $Z_{\\text{eff}}$ ($A^{2+} < A^+ < A$).",
    trapNote:
      "$Z/e \\uparrow \\implies R \\downarrow$; more $-\\text{ve}$ charge $\\implies$ larger; more $+\\text{ve}$ charge $\\implies$ smaller.",
  },
  {
    id: "ioc-ch1-08",
    chapter: "Ch 1: Periodicity in Properties",
    topic: "Atomic & Ionic Radius",
    pageRef: "Page 2",
    title: "Noble Gas vs Alkali Metal Radius Trap",
    difficulty: "Trap",
    question:
      "Comparing atomic radii of noble gases (van der Waals) with the next period's alkali metals (metallic), which set of inequalities is **100% CORRECT**?",
    trendSummary:
      "$\\text{Ne} > \\text{Li},\\quad \\text{Ar} > \\text{Na} \\quad | \\quad \\text{Kr} < \\text{K},\\quad \\text{Xe} < \\text{Rb}$",
    correctOption:
      "$\\text{Ne} > \\text{Li},\\quad \\text{Ar} > \\text{Na},\\quad \\text{Kr} < \\text{K},\\quad \\text{Xe} < \\text{Rb}$",
    distractors: [
      "$\\text{Ne} > \\text{Li},\\quad \\text{Ar} > \\text{Na},\\quad \\text{Kr} > \\text{K},\\quad \\text{Xe} > \\text{Rb}$",
      "$\\text{Ne} < \\text{Li},\\quad \\text{Ar} < \\text{Na},\\quad \\text{Kr} < \\text{K},\\quad \\text{Xe} < \\text{Rb}$",
      "$\\text{Ne} > \\text{Li},\\quad \\text{Ar} < \\text{Na},\\quad \\text{Kr} < \\text{K},\\quad \\text{Xe} > \\text{Rb}$",
    ],
    explanationNote:
      "In Periods 2 and 3, the van der Waals radii of $\\text{Ne}$ and $\\text{Ar}$ exceed the metallic radii of $\\text{Li}$ and $\\text{Na}$ ($\\text{Ne} > \\text{Li}$, $\\text{Ar} > \\text{Na}$). However, in Periods 4 and 5, metallic $\\text{K}$ and $\\text{Rb}$ become larger than $\\text{Kr}$ and $\\text{Xe}$: **$\\text{Kr} < \\text{K}$ and $\\text{Xe} < \\text{Rb}$**!",
    trapNote:
      "Trap: $\\text{Ne} > \\text{Li}$ and $\\text{Ar} > \\text{Na}$, BUT $\\text{Kr} < \\text{K}$ and $\\text{Xe} < \\text{Rb}$!",
  },
  {
    id: "ioc-ch1-09",
    chapter: "Ch 1: Periodicity in Properties",
    topic: "Atomic & Ionic Radius",
    pageRef: "Page 2",
    title: "Group 1 vs Group 2 Radius (Periods 2 & 3)",
    difficulty: "Tricky",
    question:
      "Arrange $\\text{Li},\\ \\text{Be},\\ \\text{Na},\\ \\text{Mg}$ in **increasing** order of atomic radius:",
    trendSummary:
      "$\\text{Be} < \\text{Li} < \\text{Mg} < \\text{Na}$",
    correctOption:
      "$\\text{Be} < \\text{Li} < \\text{Mg} < \\text{Na}$",
    distractors: [
      "$\\text{Be} < \\text{Mg} < \\text{Li} < \\text{Na}$",
      "$\\text{Li} < \\text{Be} < \\text{Na} < \\text{Mg}$",
      "$\\text{Mg} < \\text{Be} < \\text{Na} < \\text{Li}$",
    ],
    explanationNote:
      "Across a period, radius decreases ($\\text{Be} < \\text{Li}$ and $\\text{Mg} < \\text{Na}$). Down a group, adding a shell increases radius ($\\text{Li} < \\text{Mg}$). Combining gives the S-order: **$\\text{Be} < \\text{Li} < \\text{Mg} < \\text{Na}$**.",
    trapNote:
      "Period 2 & 3 S-curve: $\\text{Be} < \\text{Li} < \\text{Mg} < \\text{Na}$.",
  },
  {
    id: "ioc-ch1-10",
    chapter: "Ch 1: Periodicity in Properties",
    topic: "Atomic & Ionic Radius",
    pageRef: "Page 2",
    title: "Group 1 vs Group 2 Radius (Periods 4–6)",
    difficulty: "Trap",
    question:
      "Arrange $\\text{K},\\ \\text{Ca},\\ \\text{Sr},\\ \\text{Ba},\\ \\text{Rb},\\ \\text{Cs}$ in **increasing** order of atomic radius:",
    trendSummary:
      "$\\text{Ca} < \\text{Sr} < \\text{Ba} < \\text{K} < \\text{Rb} < \\text{Cs}$",
    correctOption:
      "$\\text{Ca} < \\text{Sr} < \\text{Ba} < \\text{K} < \\text{Rb} < \\text{Cs}$",
    distractors: [
      "$\\text{Ca} < \\text{K} < \\text{Sr} < \\text{Rb} < \\text{Ba} < \\text{Cs}$",
      "$\\text{Ca} < \\text{Sr} < \\text{K} < \\text{Ba} < \\text{Rb} < \\text{Cs}$",
      "$\\text{K} < \\text{Ca} < \\text{Sr} < \\text{Rb} < \\text{Ba} < \\text{Cs}$",
    ],
    explanationNote:
      "Unlike Periods 2–3, in Period 4–6 **Group 1 ($\text{K, Rb, Cs}$) sits above ALL of $\\text{Ca, Sr, Ba}$**! Even $\\text{K}$ ($227\\text{ pm}$) is larger than $\\text{Ba}$ ($222\\text{ pm}$) due to lanthanide/high-$Z$ contraction in Group 2: **$\\text{Ca} < \\text{Sr} < \\text{Ba} < \\text{K} < \\text{Rb} < \\text{Cs}$**.",
    trapNote:
      "Big trap! $\\text{K} > \\text{Ba}$! So $\\text{Ca} < \\text{Sr} < \\text{Ba} < \\text{K} < \\text{Rb} < \\text{Cs}$.",
  },
  {
    id: "ioc-ch1-11",
    chapter: "Ch 1: Periodicity in Properties",
    topic: "Atomic & Ionic Radius",
    pageRef: "Page 2",
    title: "3d-Series Atomic Radius Trend",
    difficulty: "JEE PYQ",
    question:
      "Which order accurately represents the atomic radius trend across the **$3d$ transition series** ($\\text{Sc}$ to $\\text{Zn}$)?",
    trendSummary:
      "$\\text{Sc} > \\text{Ti} > \\text{V} > \\text{Cr} > \\text{Mn} > \\text{Fe} \\approx \\text{Co} \\approx \\text{Ni} < \\text{Cu} < \\text{Zn}$",
    correctOption:
      "$\\text{Sc} > \\text{Ti} > \\text{V} > \\text{Cr} > \\text{Mn} > \\text{Fe} \\approx \\text{Co} \\approx \\text{Ni} < \\text{Cu} < \\text{Zn}$",
    distractors: [
      "$\\text{Sc} > \\text{Ti} > \\text{V} > \\text{Cr} > \\text{Mn} > \\text{Fe} > \\text{Co} > \\text{Ni} > \\text{Cu} > \\text{Zn}$",
      "$\\text{Sc} > \\text{Ti} > \\text{V} > \\text{Cr} \\approx \\text{Mn} \\approx \\text{Fe} < \\text{Co} < \\text{Ni} < \\text{Cu} < \\text{Zn}$",
      "$\\text{Sc} > \\text{Ti} > \\text{V} > \\text{Cr} > \\text{Mn} > \\text{Fe} \\approx \\text{Co} \\approx \\text{Ni} > \\text{Cu} > \\text{Zn}$",
    ],
    explanationNote:
      "From $\\text{Sc}$ to $\\text{Mn}$, increasing $Z_{\\text{eff}}$ shrinks the radius. At $\\text{Fe, Co, Ni}$, rising $3d$ $e^-$–$e^-$ repulsion balances $Z_{\\text{eff}}$, keeping size **almost constant**. At $\\text{Cu}$ and $\\text{Zn}$, filled $3d^{10}$ repulsion dominates, causing radius to **increase** ($\\text{Ni} < \\text{Cu} < \\text{Zn}$).",
    trapNote:
      "$\\text{Sc} \\to \\text{Mn}$: size $\\downarrow$; $\\text{Fe} \\approx \\text{Co} \\approx \\text{Ni}$: almost same; $\\text{Cu} < \\text{Zn}$: size $\\uparrow$!",
  },
  {
    id: "ioc-ch1-12",
    chapter: "Ch 1: Periodicity in Properties",
    topic: "Atomic & Ionic Radius",
    pageRef: "Page 2",
    title: "Periodic Variation of Zeff & Radius",
    difficulty: "Tricky",
    question:
      "Moving left-to-right across a period and top-to-bottom down a group, $Z_{\\text{eff}}$ and atomic radius (for main-group elements excluding noble gases) behave as:",
    trendSummary:
      "$\\text{Across period: } Z_{\\text{eff}}\\uparrow,\\ R\\downarrow \\quad | \\quad \\text{Down group: } Z_{\\text{eff}}\\downarrow\\text{ (or }\\approx\\text{const),}\\ R\\uparrow$",
    correctOption:
      "$Z_{\\text{eff}} \\uparrow$ across period & $\\downarrow$ down group; Radius $\\downarrow$ across period & $\\uparrow$ down group",
    distractors: [
      "$Z_{\\text{eff}} \\downarrow$ across period & $\\uparrow$ down group; Radius $\\uparrow$ across period & $\\downarrow$ down group",
      "$Z_{\\text{eff}} \\uparrow$ across period & $\\uparrow$ down group; Radius $\\downarrow$ across period & $\\uparrow$ down group",
      "$Z_{\\text{eff}} \\uparrow$ across period & $\\downarrow$ down group; Radius $\\uparrow$ across period & $\\uparrow$ down group",
    ],
    explanationNote:
      "Across a period, electrons enter the same shell ($\\sigma$ rises slowly while $Z$ rises by $+1$), so $Z_{\\text{eff}} \\uparrow$ and $R \\downarrow$. Down a group, the outer shell $n$ increases, so $R \\uparrow$ while effective pull on valence shell drops ($Z_{\\text{eff}} \\downarrow$).",
    trapNote:
      "Across period: $Z_{\\text{eff}}\\uparrow \\implies R\\downarrow$. Down group: $Z_{\\text{eff}}\\downarrow,\\ n\\uparrow \\implies R\\uparrow$.",
  },

  // ═══════════════════════════════════════════════════════════════
  // 3. IONISATION ENTHALPY (Page 2 & 3)
  // ═══════════════════════════════════════════════════════════════
  {
    id: "ioc-ch1-13",
    chapter: "Ch 1: Periodicity in Properties",
    topic: "Ionisation Enthalpy",
    pageRef: "Page 2",
    title: "2nd Period Ionisation Enthalpy Order",
    difficulty: "JEE PYQ",
    question:
      "Which is the correct **increasing** order of first ionisation enthalpy ($\\text{IE}_1$) for 2nd-period elements?",
    trendSummary:
      "$\\text{Li} < \\text{B} < \\text{Be} < \\text{C} < \\text{O} < \\text{N} < \\text{F} < \\text{Ne}$",
    correctOption:
      "$\\text{Li} < \\text{B} < \\text{Be} < \\text{C} < \\text{O} < \\text{N} < \\text{F} < \\text{Ne}$",
    distractors: [
      "$\\text{Li} < \\text{Be} < \\text{B} < \\text{C} < \\text{N} < \\text{O} < \\text{F} < \\text{Ne}$",
      "$\\text{Li} < \\text{B} < \\text{Be} < \\text{C} < \\text{N} < \\text{O} < \\text{F} < \\text{Ne}$",
      "$\\text{Li} < \\text{Be} < \\text{B} < \\text{C} < \\text{O} < \\text{N} < \\text{F} < \\text{Ne}$",
    ],
    explanationNote:
      "Two classic jumps occur: (1) $\\text{Be} > \\text{B}$ because $\\text{Be}$ has a penetrating filled $2s^2$ subshell vs $\\text{B}$'s single $2p^1$; (2) $\\text{N} > \\text{O}$ because $\\text{N}$ has a stable half-filled $2p^3$ configuration.",
    trapNote:
      "2nd Period IE flips: **B < Be** and **O < N**!",
  },
  {
    id: "ioc-ch1-14",
    chapter: "Ch 1: Periodicity in Properties",
    topic: "Ionisation Enthalpy",
    pageRef: "Page 2",
    title: "3rd Period Ionisation Enthalpy Order",
    difficulty: "JEE PYQ",
    question:
      "Which is the correct **increasing** order of first ionisation enthalpy ($\\text{IE}_1$) for 3rd-period elements?",
    trendSummary:
      "$\\text{Na} < \\text{Al} < \\text{Mg} < \\text{Si} < \\text{S} < \\text{P} < \\text{Cl} < \\text{Ar}$",
    correctOption:
      "$\\text{Na} < \\text{Al} < \\text{Mg} < \\text{Si} < \\text{S} < \\text{P} < \\text{Cl} < \\text{Ar}$",
    distractors: [
      "$\\text{Na} < \\text{Mg} < \\text{Al} < \\text{Si} < \\text{P} < \\text{S} < \\text{Cl} < \\text{Ar}$",
      "$\\text{Na} < \\text{Al} < \\text{Mg} < \\text{Si} < \\text{P} < \\text{S} < \\text{Cl} < \\text{Ar}$",
      "$\\text{Na} < \\text{Mg} < \\text{Al} < \\text{Si} < \\text{S} < \\text{P} < \\text{Cl} < \\text{Ar}$",
    ],
    explanationNote:
      "Just like Period 2: $\\text{Mg}$ ($3s^2$) $> \\text{Al}$ ($3p^1$), and $\\text{P}$ (half-filled $3p^3$) $> \\text{S}$ ($3p^4$). Thus **$\\text{Na} < \\text{Al} < \\text{Mg} < \\text{Si} < \\text{S} < \\text{P} < \\text{Cl} < \\text{Ar}$**.",
    trapNote:
      "3rd Period IE flips: **Al < Mg** and **S < P**!",
  },
  {
    id: "ioc-ch1-15",
    chapter: "Ch 1: Periodicity in Properties",
    topic: "Ionisation Enthalpy",
    pageRef: "Page 2",
    title: "Group-2 Ionisation Enthalpy Exception",
    difficulty: "Trap",
    question:
      "What is the correct **decreasing** order of first ionisation enthalpy in Group 2 (Alkaline Earth Metals)?",
    trendSummary:
      "$\\text{Be} > \\text{Mg} > \\text{Ca} > \\text{Sr} > \\text{Ra} > \\text{Ba}$",
    correctOption:
      "$\\text{Be} > \\text{Mg} > \\text{Ca} > \\text{Sr} > \\text{Ra} > \\text{Ba}$",
    distractors: [
      "$\\text{Be} > \\text{Mg} > \\text{Ca} > \\text{Sr} > \\text{Ba} > \\text{Ra}$",
      "$\\text{Be} > \\text{Mg} > \\text{Ca} > \\text{Ra} > \\text{Sr} > \\text{Ba}$",
      "$\\text{Be} > \\text{Ca} > \\text{Mg} > \\text{Sr} > \\text{Ra} > \\text{Ba}$",
    ],
    explanationNote:
      "IE decreases down Group 2 from $\\text{Be}$ to $\\text{Ba}$, EXCEPT **$\\text{Ra} > \\text{Ba}$**! Poor shielding of $5f^{14}$ (actinide/relativistic contraction) pulls $7s^2$ closer in Radium, giving $\\text{Ra}$ higher IE than $\\text{Ba}$.",
    trapNote:
      "Group-2 trap at the bottom: **Ra > Ba**!",
  },
  {
    id: "ioc-ch1-16",
    chapter: "Ch 1: Periodicity in Properties",
    topic: "Ionisation Enthalpy",
    pageRef: "Page 2",
    title: "Group-13 W-Curve Ionisation Enthalpy",
    difficulty: "JEE PYQ",
    question:
      "The correct **decreasing** order of first ionisation enthalpy in Group 13 (Boron family) is:",
    trendSummary:
      "$\\text{B} > \\text{Tl} > \\text{Ga} > \\text{Al} > \\text{In}$",
    correctOption:
      "$\\text{B} > \\text{Tl} > \\text{Ga} > \\text{Al} > \\text{In}$",
    distractors: [
      "$\\text{B} > \\text{Al} > \\text{Ga} > \\text{In} > \\text{Tl}$",
      "$\\text{B} > \\text{Ga} > \\text{Tl} > \\text{Al} > \\text{In}$",
      "$\\text{B} > \\text{Tl} > \\text{Al} > \\text{Ga} > \\text{In}$",
    ],
    explanationNote:
      "Remember the W-curve: **$\\text{B} > \\text{Tl} > \\text{Ga} > \\text{Al} > \\text{In}$**! $\\text{Ga} > \\text{Al}$ due to poor $3d^{10}$ shielding ($d$-block contraction); $\\text{Tl} > \\text{Ga}$ due to very poor $4f^{14}$ shielding (lanthanide contraction).",
    trapNote:
      "Group-13 IE = **B > Tl > Ga > Al > In** (W-shape; don't confuse with Group-13 EN: $\\text{B} > \\text{Tl} > \\text{In} > \\text{Ga} > \\text{Al}$!).",
  },
  {
    id: "ioc-ch1-17",
    chapter: "Ch 1: Periodicity in Properties",
    topic: "Ionisation Enthalpy",
    pageRef: "Page 2",
    title: "Group-14 Ionisation Enthalpy Exception",
    difficulty: "JEE PYQ",
    question:
      "The correct **decreasing** order of first ionisation enthalpy in Group 14 (Carbon family) is:",
    trendSummary:
      "$\\text{C} > \\text{Si} > \\text{Ge} > \\text{Pb} > \\text{Sn}$",
    correctOption:
      "$\\text{C} > \\text{Si} > \\text{Ge} > \\text{Pb} > \\text{Sn}$",
    distractors: [
      "$\\text{C} > \\text{Si} > \\text{Ge} > \\text{Sn} > \\text{Pb}$",
      "$\\text{C} > \\text{Si} > \\text{Pb} > \\text{Ge} > \\text{Sn}$",
      "$\\text{C} > \\text{Ge} > \\text{Si} > \\text{Pb} > \\text{Sn}$",
    ],
    explanationNote:
      "Down Group 14, IE decreases $\\text{C} > \\text{Si} > \\text{Ge} > \\text{Sn}$, EXCEPT **$\\text{Pb} > \\text{Sn}$** because lanthanide contraction ($4f^{14}$ poor shielding) increases $Z_{\\text{eff}}$ on $\\text{Pb}$'s valence electrons.",
    trapNote:
      "Group-14 trap at the bottom: **Pb > Sn**!",
  },
  {
    id: "ioc-ch1-18",
    chapter: "Ch 1: Periodicity in Properties",
    topic: "Ionisation Enthalpy",
    pageRef: "Page 2",
    title: "Group 15 vs Group 16 Ionisation Enthalpy Flips",
    difficulty: "Trap",
    question:
      "Comparing $\\text{IE}_1$ across Group 15 and Group 16 period-by-period, which set is **100% CORRECT**?",
    trendSummary:
      "$\\text{N} > \\text{O},\\quad \\text{P} > \\text{S},\\quad \\text{As} > \\text{Se} \\quad | \\quad \\text{Sb} < \\text{Te},\\quad \\text{Bi} < \\text{Po}$",
    correctOption:
      "$\\text{N} > \\text{O},\\quad \\text{P} > \\text{S},\\quad \\text{As} > \\text{Se},\\quad \\text{Sb} < \\text{Te},\\quad \\text{Bi} < \\text{Po}$",
    distractors: [
      "$\\text{N} > \\text{O},\\quad \\text{P} > \\text{S},\\quad \\text{As} > \\text{Se},\\quad \\text{Sb} > \\text{Te},\\quad \\text{Bi} > \\text{Po}$",
      "$\\text{N} > \\text{O},\\quad \\text{P} > \\text{S},\\quad \\text{As} < \\text{Se},\\quad \\text{Sb} < \\text{Te},\\quad \\text{Bi} < \\text{Po}$",
      "$\\text{N} > \\text{O},\\quad \\text{P} < \\text{S},\\quad \\text{As} < \\text{Se},\\quad \\text{Sb} < \\text{Te},\\quad \\text{Bi} < \\text{Po}$",
    ],
    explanationNote:
      "In Periods 2, 3, and 4, half-filled $np^3$ makes Group 15 > Group 16 ($\\text{N}>\\text{O},\\ \\text{P}>\\text{S},\\ \\text{As}>\\text{Se}$). In Periods 5 and 6, larger size/screening weakens the $np^3$ advantage so normal left-to-right increase wins: **$\\text{Sb} < \\text{Te}$ and $\\text{Bi} < \\text{Po}$**!",
    trapNote:
      "Top 3 pairs: G-15 > G-16 ($\\text{N}>\\text{O},\\ \\text{P}>\\text{S},\\ \\text{As}>\\text{Se}$); Bottom 2 pairs flip: $\\text{Sb}<\\text{Te},\\ \\text{Bi}<\\text{Po}$!",
  },
  {
    id: "ioc-ch1-19",
    chapter: "Ch 1: Periodicity in Properties",
    topic: "Ionisation Enthalpy",
    pageRef: "Page 2",
    title: "Group 2 vs Group 13 Ionisation Enthalpy Flips",
    difficulty: "Trap",
    question:
      "Comparing $\\text{IE}_1$ of Group 2 vs Group 13 elements period-by-period, which set is **100% CORRECT**?",
    trendSummary:
      "$\\text{Be} > \\text{B},\\quad \\text{Mg} > \\text{Al},\\quad \\text{Ca} > \\text{Ga} \\quad | \\quad \\text{Sr} < \\text{In},\\quad \\text{Ba} < \\text{Tl}$",
    correctOption:
      "$\\text{Be} > \\text{B},\\quad \\text{Mg} > \\text{Al},\\quad \\text{Ca} > \\text{Ga},\\quad \\text{Sr} < \\text{In},\\quad \\text{Ba} < \\text{Tl}$",
    distractors: [
      "$\\text{Be} > \\text{B},\\quad \\text{Mg} > \\text{Al},\\quad \\text{Ca} > \\text{Ga},\\quad \\text{Sr} > \\text{In},\\quad \\text{Ba} > \\text{Tl}$",
      "$\\text{Be} > \\text{B},\\quad \\text{Mg} > \\text{Al},\\quad \\text{Ca} < \\text{Ga},\\quad \\text{Sr} < \\text{In},\\quad \\text{Ba} < \\text{Tl}$",
      "$\\text{Be} > \\text{B},\\quad \\text{Mg} < \\text{Al},\\quad \\text{Ca} < \\text{Ga},\\quad \\text{Sr} < \\text{In},\\quad \\text{Ba} < \\text{Tl}$",
    ],
    explanationNote:
      "For the first 3 periods, filled $ns^2$ beats $np^1$ ($\\text{Be}>\\text{B},\\ \\text{Mg}>\\text{Al},\\ \\text{Ca}>\\text{Ga}$). In Periods 5 and 6, $4d/4f$ contractions pull Group 13 up so **$\\text{Sr} < \\text{In}$ and $\\text{Ba} < \\text{Tl}$**!",
    trapNote:
      "Top 3 pairs: G-2 > G-13 ($\\text{Be}>\\text{B},\\ \\text{Mg}>\\text{Al},\\ \\text{Ca}>\\text{Ga}$); Bottom 2 pairs flip: $\\text{Sr}<\\text{In},\\ \\text{Ba}<\\text{Tl}$!",
  },
  {
    id: "ioc-ch1-20",
    chapter: "Ch 1: Periodicity in Properties",
    topic: "Ionisation Enthalpy",
    pageRef: "Page 2 & 3",
    title: "Successive IE Jump & Oxidation State Stability Rule",
    difficulty: "JEE PYQ",
    question:
      "Based on successive ionisation enthalpies, which rule correctly predicts **valence electrons** and **oxidation state stability**?",
    trendSummary:
      "$\\Delta\\text{IE} > 16\\text{ eV} \\implies \\text{Lower OS stable} \\quad | \\quad \\Delta\\text{IE} < 11\\text{ eV} \\implies \\text{Higher OS stable}$",
    correctOption:
      "Large jump between $\\text{IE}_n$ and $\\text{IE}_{n+1} \\implies n$ valence $e^-$; $\\Delta\\text{IE} > 16\\text{ eV} \\implies$ lower OS more stable; $\\Delta\\text{IE} < 11\\text{ eV} \\implies$ higher OS more stable.",
    distractors: [
      "Large jump between $\\text{IE}_n$ and $\\text{IE}_{n+1} \\implies (n+1)$ valence $e^-$; $\\Delta\\text{IE} > 16\\text{ eV} \\implies$ higher OS more stable; $\\Delta\\text{IE} < 11\\text{ eV} \\implies$ lower OS more stable.",
      "Large jump between $\\text{IE}_n$ and $\\text{IE}_{n+1} \\implies n$ valence $e^-$; $\\Delta\\text{IE} > 16\\text{ eV} \\implies$ higher OS more stable; $\\Delta\\text{IE} < 11\\text{ eV} \\implies$ lower OS more stable.",
      "Large jump between $\\text{IE}_n$ and $\\text{IE}_{n+1} \\implies n$ valence $e^-$; $\\Delta\\text{IE} > 11\\text{ eV} \\implies$ lower OS more stable; $\\Delta\\text{IE} < 16\\text{ eV} \\implies$ higher OS more stable.",
    ],
    explanationNote:
      "A huge jump between $\\text{IE}_n$ and $\\text{IE}_{n+1}$ means the $(n+1)^{\\text{th}}$ electron comes from an inner noble-gas core, so valence $e^- = n$. If the gap between two consecutive IEs is $> 16\\text{ eV}$, removing the next electron costs too much energy $\\implies$ **lower OS is more stable**; if $< 11\\text{ eV}$, lattice/hydration energy easily compensates $\\implies$ **higher OS is more stable**.",
    trapNote:
      "$>16\\text{ eV} \\implies$ lower OS stable; $<11\\text{ eV} \\implies$ higher OS stable.",
  },

  // ═══════════════════════════════════════════════════════════════
  // 4. ELECTRON GAIN ENTHALPY / EA (Page 3)
  // ═══════════════════════════════════════════════════════════════
  {
    id: "ioc-ch1-21",
    chapter: "Ch 1: Periodicity in Properties",
    topic: "Electron Gain Enthalpy",
    pageRef: "Page 3",
    title: "Elements with Positive (Endothermic) ΔegH",
    difficulty: "JEE PYQ",
    question:
      "Most elements have a negative $\\Delta_{eg}H$ (positive EA). Which set lists ALL three classes/elements that have **positive (endothermic) $\\Delta_{eg}H$**?",
    trendSummary:
      "$+\\text{ve } \\Delta_{eg}H: \\text{Noble gases},\\quad \\text{Group-2 (Be, Mg...)},\\quad \\text{Nitrogen (}2p^3\\text{)}$",
    correctOption:
      "Noble gases ($ns^2np^6$), Group-2 elements ($\\text{Be, Mg...}$, $ns^2$), and Nitrogen ($2p^3$)",
    distractors: [
      "Noble gases, Group-1 elements ($\\text{Li, Na...}$), and Oxygen ($2p^4$)",
      "Noble gases, Group-2 elements ($\\text{Be, Mg...}$), and Phosphorus ($3p^3$)",
      "Group-2 elements ($\\text{Be, Mg...}$), Boron ($2p^1$), and Nitrogen ($2p^3$)",
    ],
    explanationNote:
      "Noble gases (filled octet), Group-2 ($ns^2$ filled), and **Nitrogen** (compact half-filled $2p^3$ with high $e^-$–$e^-$ repulsion) resist gaining an electron ($\\Delta_{eg}H > 0$). Note that Phosphorus ($3p^3$) has a larger $3p$ orbital and DOES have a negative $\\Delta_{eg}H$!",
    trapNote:
      "Positive $\\Delta_{eg}H$ = Noble gases + Group-2 + **Nitrogen** (NOT Phosphorus!).",
  },
  {
    id: "ioc-ch1-22",
    chapter: "Ch 1: Periodicity in Properties",
    topic: "Electron Gain Enthalpy",
    pageRef: "Page 3",
    title: "2nd Period Electron Affinity Order",
    difficulty: "Trap",
    question:
      "Which is the correct **increasing** order of Electron Affinity (EA, most endothermic to most exothermic) for 2nd-period elements?",
    trendSummary:
      "$\\text{Ne} < \\text{Be} < \\text{N} < \\text{B} < \\text{Li} < \\text{C} < \\text{O} < \\text{F}$",
    correctOption:
      "$\\text{Ne} < \\text{Be} < \\text{N} < \\text{B} < \\text{Li} < \\text{C} < \\text{O} < \\text{F}$",
    distractors: [
      "$\\text{Ne} < \\text{Be} < \\text{B} < \\text{N} < \\text{Li} < \\text{C} < \\text{O} < \\text{F}$",
      "$\\text{Ne} < \\text{Be} < \\text{N} < \\text{Li} < \\text{B} < \\text{C} < \\text{O} < \\text{F}$",
      "$\\text{Be} < \\text{Ne} < \\text{N} < \\text{B} < \\text{Li} < \\text{C} < \\text{O} < \\text{F}$",
    ],
    explanationNote:
      "Check the two major EA swaps in Period 2: (1) **$\\text{Li} > \\text{B}$** because $\\text{Li}$ ($2s^1 \\to 2s^2$) completes a penetrating $2s$ subshell; (2) **$\\text{C} > \\text{N}$** (and $\\text{N} < \\text{B}$) because $\\text{N}$ has half-filled $2p^3$ ($\\Delta_{eg}H > 0$). Also $\\text{Ne} < \\text{Be} < \\text{N}$ at the endothermic end!",
    trapNote:
      "2nd Period EA: $\\text{Ne} < \\text{Be} < \\text{N} < \\text{B} < \\text{Li} < \\text{C} < \\text{O} < \\text{F}$ ($\\text{Li} > \\text{B}$ and $\\text{C} > \\text{N}$!).",
  },
  {
    id: "ioc-ch1-23",
    chapter: "Ch 1: Periodicity in Properties",
    topic: "Electron Gain Enthalpy",
    pageRef: "Page 3",
    title: "3rd Period Electron Affinity Order",
    difficulty: "Trap",
    question:
      "Which is the correct **increasing** order of Electron Affinity (EA) for 3rd-period elements?",
    trendSummary:
      "$\\text{Ar} < \\text{Mg} < \\text{Al} < \\text{Na} < \\text{P} < \\text{Si} < \\text{S} < \\text{Cl}$",
    correctOption:
      "$\\text{Ar} < \\text{Mg} < \\text{Al} < \\text{Na} < \\text{P} < \\text{Si} < \\text{S} < \\text{Cl}$",
    distractors: [
      "$\\text{Ar} < \\text{Mg} < \\text{Na} < \\text{Al} < \\text{P} < \\text{Si} < \\text{S} < \\text{Cl}$",
      "$\\text{Ar} < \\text{Mg} < \\text{Al} < \\text{Na} < \\text{Si} < \\text{P} < \\text{S} < \\text{Cl}$",
      "$\\text{Ar} < \\text{Mg} < \\text{P} < \\text{Al} < \\text{Na} < \\text{Si} < \\text{S} < \\text{Cl}$",
    ],
    explanationNote:
      "Just like Period 2: **$\\text{Na} > \\text{Al}$** ($3s^1 \\to 3s^2$ vs $3p^1 \\to 3p^2$) and **$\\text{Si} > \\text{P}$** (half-filled $3p^3$ resists extra $e^-$). Notice $\\text{P}$ is still above $\\text{Na, Al, Mg, Ar}$ (unlike $\\text{N}$ in Period 2!).",
    trapNote:
      "3rd Period EA: $\\text{Ar} < \\text{Mg} < \\text{Al} < \\text{Na} < \\text{P} < \\text{Si} < \\text{S} < \\text{Cl}$ ($\\text{Si} > \\text{P}$ and $\\text{Na} > \\text{Al}$).",
  },
  {
    id: "ioc-ch1-24",
    chapter: "Ch 1: Periodicity in Properties",
    topic: "Electron Gain Enthalpy",
    pageRef: "Page 3",
    title: "Group-16 Electron Affinity Order (Oxygen Trap!)",
    difficulty: "JEE PYQ",
    question:
      "What is the correct **decreasing** order of Electron Affinity (magnitude of negative $\\Delta_{eg}H$) in Group 16?",
    trendSummary:
      "$\\text{G-16 EA: } \\text{S} > \\text{Se} > \\text{Te} > \\text{Po} > \\text{O}$",
    correctOption:
      "$\\text{S} > \\text{Se} > \\text{Te} > \\text{Po} > \\text{O}$",
    distractors: [
      "$\\text{S} > \\text{O} > \\text{Se} > \\text{Te} > \\text{Po}$",
      "$\\text{O} > \\text{S} > \\text{Se} > \\text{Te} > \\text{Po}$",
      "$\\text{S} > \\text{Se} > \\text{O} > \\text{Te} > \\text{Po}$",
    ],
    explanationNote:
      "Because Oxygen's $2p$ subshell is extremely compact, incoming electron repulsion drops $\\text{O}$ all the way to **LAST** in Group 16: **$\\text{S} > \\text{Se} > \\text{Te} > \\text{Po} > \\text{O}$**!",
    trapNote:
      "In Group 16 EA, **Oxygen is LAST** ($\\text{S} > \\text{Se} > \\text{Te} > \\text{Po} > \\text{O}$), unlike Group 17 where $\\text{F}$ is 2nd ($\\text{Cl} > \\text{F} > \\text{Br} > \\text{I}$)!",
  },
  {
    id: "ioc-ch1-25",
    chapter: "Ch 1: Periodicity in Properties",
    topic: "Electron Gain Enthalpy",
    pageRef: "Page 3",
    title: "Group-17 EA & 3rd vs 2nd Period p-Block EA",
    difficulty: "Tricky",
    question:
      "Which statement about Group 17 and 2nd-vs-3rd period $p$-block Electron Affinities is **100% CORRECT**?",
    trendSummary:
      "$\\text{Cl} > \\text{F} > \\text{Br} > \\text{I} \\quad | \\quad \\text{Al}>\\text{B},\\ \\text{Si}>\\text{C},\\ \\text{P}>\\text{N},\\ \\text{S}>\\text{O},\\ \\text{Cl}>\\text{F}$",
    correctOption:
      "Group-17 EA is $\\text{Cl} > \\text{F} > \\text{Br} > \\text{I}$, and EVERY 3rd-period $p$-block element has higher EA than its 2nd-period partner ($\\text{Al}>\\text{B},\\ \\text{Si}>\\text{C},\\ \\text{P}>\\text{N},\\ \\text{S}>\\text{O},\\ \\text{Cl}>\\text{F}$).",
    distractors: [
      "Group-17 EA is $\\text{F} > \\text{Cl} > \\text{Br} > \\text{I}$, while 3rd-period $p$-block elements beat 2nd-period only in Groups 16 and 17.",
      "Group-17 EA is $\\text{Cl} > \\text{Br} > \\text{F} > \\text{I}$, and $\\text{B} > \\text{Al}$ because Boron is smaller.",
      "Group-17 EA is $\\text{Cl} > \\text{F} > \\text{Br} > \\text{I}$, while $\\text{C} > \\text{Si}$ and $\\text{N} > \\text{P}$ due to higher $Z_{\\text{eff}}$.",
    ],
    explanationNote:
      "All five 3rd-period $p$-block elements ($\\text{Al, Si, P, S, Cl}$) have larger, less crowded $3p$ orbitals than their 2nd-period counterparts ($\\text{B, C, N, O, F}$), giving ALL five a higher EA: $\\text{Al}>\\text{B},\\ \\text{Si}>\\text{C},\\ \\text{P}>\\text{N},\\ \\text{S}>\\text{O},\\ \\text{Cl}>\\text{F}$.",
    trapNote:
      "ALL 5 $p$-block pairs: 3rd period $> $ 2nd period in EA ($\\text{Cl}>\\text{F}$ is highest overall!).",
  },
  {
    id: "ioc-ch1-26",
    chapter: "Ch 1: Periodicity in Properties",
    topic: "Electron Gain Enthalpy",
    pageRef: "Page 3",
    title: "F, Cl, O, S: EA Order vs IE Order",
    difficulty: "JEE PYQ",
    question:
      "For the four elements $\\text{F},\\ \\text{Cl},\\ \\text{O},\\ \\text{S}$, what are the exact decreasing orders of (i) **Electron Affinity (EA)** and (ii) **Ionisation Enthalpy (IE)** respectively?",
    trendSummary:
      "$\\text{EA: } \\text{Cl} > \\text{F} > \\text{S} > \\text{O} \\quad | \\quad \\text{IE: } \\text{F} > \\text{O} > \\text{Cl} > \\text{S}$",
    correctOption:
      "(i) EA: $\\text{Cl} > \\text{F} > \\text{S} > \\text{O}$, and (ii) IE: $\\text{F} > \\text{O} > \\text{Cl} > \\text{S}$",
    distractors: [
      "(i) EA: $\\text{Cl} > \\text{F} > \\text{O} > \\text{S}$, and (ii) IE: $\\text{F} > \\text{Cl} > \\text{O} > \\text{S}$",
      "(i) EA: $\\text{F} > \\text{Cl} > \\text{S} > \\text{O}$, and (ii) IE: $\\text{F} > \\text{O} > \\text{Cl} > \\text{S}$",
      "(i) EA: $\\text{Cl} > \\text{S} > \\text{F} > \\text{O}$, and (ii) IE: $\\text{F} > \\text{Cl} > \\text{O} > \\text{S}$",
    ],
    explanationNote:
      "Classic side-by-side comparison on Page 3! For **EA**: $\\text{Cl} > \\text{F} > \\text{S} > \\text{O}$ (both 3rd-period elements beat their 2nd-period partners, and halogens beat chalcogens). For **IE**: $\\text{F} > \\text{O} > \\text{Cl} > \\text{S}$ ($2p$ elements hold electrons tighter than $3p$, and within each period halogen $> $ chalcogen!).",
    trapNote:
      "EA: **Cl > F > S > O**; IE: **F > O > Cl > S**!",
  },

  // ═══════════════════════════════════════════════════════════════
  // 5. ELECTRONEGATIVITY & BONDING (Page 3 & 4)
  // ═══════════════════════════════════════════════════════════════
  {
    id: "ioc-ch1-27",
    chapter: "Ch 1: Periodicity in Properties",
    topic: "Electronegativity & Bonding",
    pageRef: "Page 3",
    title: "Top 4 EN Elements & N vs Cl Subtlety",
    difficulty: "Trap",
    question:
      "Which statement correctly captures the top electronegative elements and the comparison between Nitrogen ($\\text{N}$) and Chlorine ($\\text{Cl}$)?",
    trendSummary:
      "$\\text{F} > \\text{O} > \\text{N} > \\text{C} \\quad | \\quad \\text{N} \\approx \\text{Cl (Theoretical, } 3.0\\text{)},\\quad \\text{N} > \\text{Cl (Experimental)}$",
    correctOption:
      "$\\text{F} (4.0) > \\text{O} (3.5) > \\text{N} \\approx \\text{Cl} (3.0\\text{ theoretical})$, while experimentally $\\text{N} > \\text{Cl}$ ($\\text{N}=3.04,\\ \\text{Cl}=3.16$ vs Pauling/Allred note: $\\text{N} > \\text{Cl}$ in notes).",
    distractors: [
      "$\\text{F} (4.0) > \\text{O} (3.5) > \\text{Cl} > \\text{N}$ experimentally, while $\\text{N} > \\text{Cl}$ theoretically.",
      "$\\text{Cl} (4.0) > \\text{F} (3.5) > \\text{O} (3.0) > \\text{N} (2.5)$ because $\\text{Cl}$ has the highest electron affinity.",
      "$\\text{F} > \\text{O} > \\text{C} > \\text{N}$ because $\\text{C}$ has more valence orbitals than $\\text{N}$.",
    ],
    explanationNote:
      "Notes highlight: most EN sequence $\\text{F} > \\text{O} > \\text{N} > \\text{C}$ (with $\\text{F}=4.0,\\ \\text{O}=3.5,\\ \\text{N}=3.0,\\ \\text{Cl}=3.0$). Specifically, **$\\text{N} \\approx \\text{Cl}$ theoretically** and **$\\text{N} > \\text{Cl}$ experimentally** (also $\\text{EN} \\propto +\\text{ve OS} \\propto \\%\\,s$-character).",
    trapNote:
      "From your sheet: $\\text{N} \\approx \\text{Cl}$ (Theoretical), $\\text{N} > \\text{Cl}$ (Experimental)!",
  },
  {
    id: "ioc-ch1-28",
    chapter: "Ch 1: Periodicity in Properties",
    topic: "Electronegativity & Bonding",
    pageRef: "Page 3",
    title: "Group-13 Electronegativity Order (vs IE Trap!)",
    difficulty: "Trap",
    question:
      "What is the correct **decreasing** order of **Electronegativity (EN)** in Group 13?",
    trendSummary:
      "$\\text{G-13 EN: } \\text{B} > \\text{Tl} > \\text{In} > \\text{Ga} > \\text{Al}$",
    correctOption:
      "$\\text{B} > \\text{Tl} > \\text{In} > \\text{Ga} > \\text{Al}$",
    distractors: [
      "$\\text{B} > \\text{Tl} > \\text{Ga} > \\text{Al} > \\text{In}$",
      "$\\text{B} > \\text{Al} > \\text{Ga} > \\text{In} > \\text{Tl}$",
      "$\\text{B} > \\text{Ga} > \\text{In} > \\text{Tl} > \\text{Al}$",
    ],
    explanationNote:
      "Do NOT mix up Group-13 **IE** and **EN**! In EN, after Boron drops sharply to Aluminium ($2.0 \\to 1.5$), EN increases steadily down the group due to $d$- and $f$-contractions: $\\text{B}(2.0) > \\text{Tl} > \\text{In} > \\text{Ga}(1.6) > \\text{Al}(1.5)$! (Whereas IE is $\\text{B} > \\text{Tl} > \\text{Ga} > \\text{Al} > \\text{In}$!)",
    trapNote:
      "G-13 **EN**: $\\text{B} > \\text{Tl} > \\text{In} > \\text{Ga} > \\text{Al}$ (V-shape from Al to Tl) vs G-13 **IE**: $\\text{B} > \\text{Tl} > \\text{Ga} > \\text{Al} > \\text{In}$ (W-shape)!",
  },
  {
    id: "ioc-ch1-29",
    chapter: "Ch 1: Periodicity in Properties",
    topic: "Electronegativity & Bonding",
    pageRef: "Page 3",
    title: "Group-14 EN Order & Pauling Scale Values",
    difficulty: "Tricky",
    question:
      "Which Group-14 EN trend and Pauling EN value set matches your notes?",
    trendSummary:
      "$\\text{C} > \\text{Pb} > \\text{Si} \\approx \\text{Ge} \\approx \\text{Sn} \\quad | \\quad \\text{C,S,I} = 2.5,\\ \\text{N,Cl} = 3.0,\\ \\text{Br} = 2.8$",
    correctOption:
      "$\\text{C} > \\text{Pb} > \\text{Si} \\approx \\text{Ge} \\approx \\text{Sn}$, with $\\text{C}=\\text{S}=\\text{I}=2.5$ and $\\text{Br}=2.8$",
    distractors: [
      "$\\text{C} > \\text{Si} > \\text{Ge} > \\text{Sn} > \\text{Pb}$, with $\\text{C}=\\text{S}=\\text{I}=2.5$ and $\\text{Br}=2.8$",
      "$\\text{C} > \\text{Pb} > \\text{Sn} > \\text{Ge} > \\text{Si}$, with $\\text{C}=2.5,\\ \\text{S}=2.8,\\ \\text{I}=2.2$",
      "$\\text{C} > \\text{Si} \\approx \\text{Ge} \\approx \\text{Sn} > \\text{Pb}$, with $\\text{P}=2.2,\\ \\text{As}=2.4,\\ \\text{Br}=2.8$",
    ],
    explanationNote:
      "In Group 14, EN follows **$\\text{C} > \\text{Pb} > \\text{Si} \\approx \\text{Ge} \\approx \\text{Sn}$** ($2.5,\\ >1.8,\\ \\approx 1.8$). Key Pauling values to lock in: $\\text{Al}=1.5,\\ \\text{Ga}=1.6,\\ \\text{Si}=\\text{Ge}=1.8,\\ \\text{B}=\\text{As}=2.0,\\ \\text{Te}=2.1,\\ \\text{P}=\\text{At}=2.2,\\ \\text{Se}=2.4,\\ \\text{C}=\\text{S}=\\text{I}=2.5,\\ \\text{Br}=2.8,\\ \\text{N}=\\text{Cl}=3.0,\\ \\text{O}=3.5,\\ \\text{F}=4.0$.",
    trapNote:
      "$\text{C} = \\text{S} = \\text{I} = 2.5$ and $\\text{Si} \\approx \\text{Ge} \\approx \\text{Sn} \\approx 1.8$!",
  },
  {
    id: "ioc-ch1-30",
    chapter: "Ch 1: Periodicity in Properties",
    topic: "Electronegativity & Bonding",
    pageRef: "Page 4",
    title: "Polar vs Non-Polar Bond Between Two Identical Atoms",
    difficulty: "Trap",
    question:
      "Can a covalent bond between **two atoms of the SAME element** (Case 1, e.g. $\\text{C–C}$ in propyne $\\text{CH}_3\\text{-C}\\equiv\\text{CH}$) be **polar**?",
    trendSummary:
      "$\\text{Same atom + Same hybridisation} \\to \\text{Non-polar} \\quad | \\quad \\text{Same atom + Diff hybridisation} \\to \\text{Polar}$",
    correctOption:
      "Yes — if the two atoms have different hybridisations (different $\\%\\,s$-character $\\implies$ different EN), the bond is polar.",
    distractors: [
      "No — any bond between two identical atoms always has $\\Delta\\text{EN} = 0$ and is strictly non-polar.",
      "Yes — only when the bond order is 2 or 3, regardless of hybridisation.",
      "No — different hybridisation changes bond length only, never bond polarity.",
    ],
    explanationNote:
      "Since $\\text{EN} \\propto \\%\\,s$-character, an $sp$ carbon ($50\\%\\ s$, $\\text{EN} \\approx 3.25$) is much more electronegative than an $sp^3$ carbon ($25\\%\\ s$, $\\text{EN} \\approx 2.5$). Thus, two same atoms with **same hybridisation** form a **non-polar** bond, while **different hybridisation** forms a **polar** bond!",
    trapNote:
      "Case 1 (same atoms): Same hybridisation = Non-polar; Different hybridisation = Polar!",
  },
  {
    id: "ioc-ch1-31",
    chapter: "Ch 1: Periodicity in Properties",
    topic: "Electronegativity & Bonding",
    pageRef: "Page 4",
    title: "Diagonal Relationship Pairs & Root Causes",
    difficulty: "Tricky",
    question:
      "Which diagonal pairs show anomalous similarity between Period 2 and Period 3, and what are the three reasons listed?",
    trendSummary:
      "$\\text{Li} \\leftrightarrow \\text{Mg},\\quad \\text{Be} \\leftrightarrow \\text{Al},\\quad \\text{B} \\leftrightarrow \\text{Si} \\quad (\\text{Size, EN, } q/r\\text{ ratio})$",
    correctOption:
      "$\\text{Li–Mg},\\ \\text{Be–Al},\\ \\text{B–Si}$; due to similar size, similar EN, and similar charge/radius ratio.",
    distractors: [
      "$\\text{Li–Mg},\\ \\text{Be–Al},\\ \\text{C–P}$; due to same valence electrons, same $n$, and same IE.",
      "$\\text{Li–Na},\\ \\text{Be–Mg},\\ \\text{B–Al}$; due to similar size, similar EN, and similar charge/radius ratio.",
      "$\\text{Li–Mg},\\ \\text{Be–Al},\\ \\text{B–Si}$; due to identical atomic mass, $d$-orbital availability, and similar EA.",
    ],
    explanationNote:
      "Diagonal pairs are **$\\text{Li} \\leftrightarrow \\text{Mg}$, $\\text{Be} \\leftrightarrow \\text{Al}$, $\\text{B} \\leftrightarrow \\text{Si}$** because moving right increases EN/decreases size while moving down decreases EN/increases size — cancelling out to give **similar size, similar EN, and similar charge/radius ratio**.",
    trapNote:
      "Pairs: $(\\text{Li, Mg}),\\ (\\text{Be, Al}),\\ (\\text{B, Si})$. Reasons: Size, EN, Charge/Radius ratio.",
  },

  // ═══════════════════════════════════════════════════════════════
  // 6. OXIDES, HYDROXIDES & REACTIVITY (Page 4)
  // ═══════════════════════════════════════════════════════════════
  {
    id: "ioc-ch1-32",
    chapter: "Ch 1: Periodicity in Properties",
    topic: "Oxides, Hydroxides & Reactivity",
    pageRef: "Page 4",
    title: "Hydroxide (A–O–H) Acidic vs Basic Cutoff",
    difficulty: "Tricky",
    question:
      "For a hydroxide $A\\text{-O-H}$, what Pauling electronegativity threshold for atom $A$ determines whether $A\\text{OH}$ acts as **acidic** vs **basic**?",
    trendSummary:
      "$(\\text{EN})_A > 2.1 \\implies \\text{Acidic} \\quad | \\quad (\\text{EN})_A < 2.1 \\implies \\text{Basic}$",
    correctOption:
      "If $(\\text{EN})_A > 2.1 \\implies$ Acidic; if $(\\text{EN})_A < 2.1 \\implies$ Basic",
    distractors: [
      "If $(\\text{EN})_A > 2.1 \\implies$ Basic; if $(\\text{EN})_A < 2.1 \\implies$ Acidic",
      "If $(\\text{EN})_A > 3.0 \\implies$ Acidic; if $(\\text{EN})_A < 3.0 \\implies$ Basic",
      "If $(\\text{EN})_A > 1.5 \\implies$ Acidic; if $(\\text{EN})_A < 1.5 \\implies$ Basic",
    ],
    explanationNote:
      "Since $\\text{EN}(\\text{H}) = 2.1$, when $\\text{EN}_A > 2.1$, the $\\text{O–H}$ bond is weaker/more polar than $A\\text{–O}$ so $\\text{H}^+$ is released (**Acidic**). When $\\text{EN}_A < 2.1$, $A\\text{–O}$ cleaves easily to release $\\text{OH}^-$ (**Basic**).",
    trapNote:
      "Threshold is $\\text{EN}(\\text{H}) = 2.1$: $>2.1$ Acidic, $<2.1$ Basic!",
  },
  {
    id: "ioc-ch1-33",
    chapter: "Ch 1: Periodicity in Properties",
    topic: "Oxides, Hydroxides & Reactivity",
    pageRef: "Page 4",
    title: "Chemical Reactivity of Alkali Metals vs Halogens",
    difficulty: "Tricky",
    question:
      "Which pair correctly gives the chemical reactivity order of **Group-1 alkali metals** and **Group-17 halogens**?",
    trendSummary:
      "$\\text{G-1: } \\text{Li} < \\text{Na} < \\text{K} < \\text{Rb} < \\text{Cs} \\quad | \\quad \\text{G-17: } \\text{F} > \\text{Cl} > \\text{Br} > \\text{I} > \\text{At}$",
    correctOption:
      "Alkali metals: $\\text{Li} < \\text{Na} < \\text{K} < \\text{Rb} < \\text{Cs}$; Halogens: $\\text{F} > \\text{Cl} > \\text{Br} > \\text{I} > \\text{At}$",
    distractors: [
      "Alkali metals: $\\text{Li} > \\text{Na} > \\text{K} > \\text{Rb} > \\text{Cs}$; Halogens: $\\text{F} > \\text{Cl} > \\text{Br} > \\text{I} > \\text{At}$",
      "Alkali metals: $\\text{Li} < \\text{Na} < \\text{K} < \\text{Rb} < \\text{Cs}$; Halogens: $\\text{Cl} > \\text{F} > \\text{Br} > \\text{I} > \\text{At}$",
      "Alkali metals: $\\text{Li} < \\text{Na} < \\text{K} < \\text{Rb} < \\text{Cs}$; Halogens: $\\text{At} > \\text{I} > \\text{Br} > \\text{Cl} > \\text{F}$",
    ],
    explanationNote:
      "Down a group, metallic character increases (IE drops), so alkali metal reactivity increases $\\text{Li} < \\text{Na} < \\text{K} < \\text{Rb} < \\text{Cs}$. For halogens, non-metallic reactivity follows EN ($\\propto \\text{EN}$), decreasing down the group: $\\text{F} > \\text{Cl} > \\text{Br} > \\text{I} > \\text{At}$.",
    trapNote:
      "Alkali reactivity $\\uparrow$ down group; Halogen reactivity $\\downarrow$ down group ($\\propto \\text{EN}$, so $\\text{F} > \\text{Cl}$!).",
  },
  {
    id: "ioc-ch1-34",
    chapter: "Ch 1: Periodicity in Properties",
    topic: "Oxides, Hydroxides & Reactivity",
    pageRef: "Page 4",
    title: "Neutral Oxides Set",
    difficulty: "JEE PYQ",
    question:
      "Which set contains **ONLY neutral oxides**?",
    trendSummary:
      "$\\text{Neutral Oxides: } \\text{CO},\\quad \\text{NO},\\quad \\text{N}_2\\text{O}$",
    correctOption:
      "$\\text{CO},\\ \\text{NO},\\ \\text{N}_2\\text{O}$",
    distractors: [
      "$\\text{CO},\\ \\text{NO}_2,\\ \\text{N}_2\\text{O}$",
      "$\\text{CO}_2,\\ \\text{NO},\\ \\text{N}_2\\text{O}$",
      "$\\text{CO},\\ \\text{NO},\\ \\text{N}_2\\text{O}_5$",
    ],
    explanationNote:
      "The three classic neutral oxides are **$\\text{CO}$, $\\text{NO}$, and $\\text{N}_2\\text{O}$**. Higher nitrogen oxides ($\\text{NO}_2, \\text{N}_2\\text{O}_3, \\text{N}_2\\text{O}_5$) and $\\text{CO}_2$ are acidic!",
    trapNote:
      "Only 3 neutral oxides to memorize: **CO, NO, N2O**.",
  },
  {
    id: "ioc-ch1-35",
    chapter: "Ch 1: Periodicity in Properties",
    topic: "Oxides, Hydroxides & Reactivity",
    pageRef: "Page 4",
    title: "Amphoteric Oxides List & Oxidation-State Specifics",
    difficulty: "JEE PYQ",
    question:
      "Which list contains **ONLY amphoteric oxides / amphoteric-oxide-forming elements**?",
    trendSummary:
      "$\\text{All oxides amphoteric: } \\text{Zn, Be, Al, Ga, Sn, Pb} \\quad | \\quad \\text{Specific: } \\text{As}_2\\text{O}_3,\\ \\text{Sb}_2\\text{O}_3,\\ \\text{Cr}_2\\text{O}_3,\\ \\text{V}_2\\text{O}_5$",
    correctOption:
      "$\\text{ZnO},\\ \\text{BeO},\\ \\text{Al}_2\\text{O}_3,\\ \\text{Ga}_2\\text{O}_3,\\ \\text{SnO}_2,\\ \\text{PbO}_2,\\ \\text{As}_2\\text{O}_3,\\ \\text{Sb}_2\\text{O}_3,\\ \\text{Cr}_2\\text{O}_3,\\ \\text{V}_2\\text{O}_5$",
    distractors: [
      "$\\text{ZnO},\\ \\text{MgO},\\ \\text{Al}_2\\text{O}_3,\\ \\text{Cr}_2\\text{O}_3,\\ \\text{SnO}_2$",
      "$\\text{BeO},\\ \\text{B}_2\\text{O}_3,\\ \\text{Al}_2\\text{O}_3,\\ \\text{PbO},\\ \\text{V}_2\\text{O}_5$",
      "$\\text{ZnO},\\ \\text{BeO},\\ \\text{Al}_2\\text{O}_3,\\ \\text{As}_2\\text{O}_5,\\ \\text{CrO}_3$",
    ],
    explanationNote:
      "All oxides of **$\\text{Zn, Be, Al, Ga, Sn, Pb}$** are amphoteric, along with specific oxidation-state oxides **$\\text{As}_2\\text{O}_3,\\ \\text{Sb}_2\\text{O}_3,\\ \\text{Cr}_2\\text{O}_3 (+3),\\ \\text{V}_2\\text{O}_5 (+5)$**. Traps: $\\text{MgO}$ is basic, $\\text{B}_2\\text{O}_3, \\text{As}_2\\text{O}_5, \\text{CrO}_3$ are acidic!",
    trapNote:
      "Mnemonic: **Zn Be Al Ga Sn Pb** (all) + **As2O3, Sb2O3, Cr2O3 (+3), V2O5 (+5)**!",
  },
  {
    id: "ioc-ch1-36",
    chapter: "Ch 1: Periodicity in Properties",
    topic: "Oxides, Hydroxides & Reactivity",
    pageRef: "Page 4",
    title: "d-Block Metal Oxides by Oxidation State",
    difficulty: "Trap",
    question:
      "For $d$-block transition metal oxides in general, how does oxide nature depend on the metal's oxidation state (excluding exceptions like $\\text{Cr}_2\\text{O}_3, \\text{V}_2\\text{O}_5$)?",
    trendSummary:
      "$+1,+2,+3 \\to \\text{Basic} \\quad | \\quad +4 \\to \\text{Amphoteric} \\quad | \\quad +5,+6,+7 \\to \\text{Acidic}$",
    correctOption:
      "$+1,+2,+3 \\implies$ Basic; $+4 \\implies$ Amphoteric; $+5,+6,+7 \\implies$ Acidic",
    distractors: [
      "$+1,+2 \\implies$ Basic; $+3,+4 \\implies$ Amphoteric; $+5,+6,+7 \\implies$ Acidic",
      "$+1,+2,+3 \\implies$ Basic; $+4,+5 \\implies$ Amphoteric; $+6,+7 \\implies$ Acidic",
      "$+1,+2,+3,+4 \\implies$ Basic; $+5 \\implies$ Amphoteric; $+6,+7 \\implies$ Acidic",
    ],
    explanationNote:
      "Acidic nature of oxides $\\propto$ non-metallic character $\\propto +\\text{ve}$ oxidation state of the element. In $d$-block metals: **$+1,+2,+3 \\to$ Basic**, **$+4 \\to$ Amphoteric**, and **$+5,+6,+7 \\to$ Acidic** (with specific amphoteric exceptions $\\text{Cr}_2\\text{O}_3 (+3)$ and $\\text{V}_2\\text{O}_5 (+5)$ noted separately!).",
    trapNote:
      "$d$-block OS rule: $+1,+2,+3$ Basic | $+4$ Amphoteric | $+5,+6,+7$ Acidic (watch $+3$ vs $+4$!).",
  },
];

export const INORGANIC_SAMPLE_QUESTIONS: InorganicQuestionItem[] = [
  ...RAW_INORGANIC_QUESTIONS.map((item, idx) => ({
    ...item,
    starred: false,
    timesSeen: 0,
    timesCorrect: 0,
    correctStreak: 0,
    mistakeCount: 0,
    inMistakeVault: false,
    createdAt: BASE_TIME + idx,
    isDefaultSample: true,
  })),
  ...CH2_DF_BLOCK_QUESTIONS,
];
