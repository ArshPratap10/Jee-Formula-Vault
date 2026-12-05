import type { InorganicQuestionItem } from "@/lib/types";

const CHAPTER = "Ch 2: d and f Block Elements";

export const INORGANIC_CH2_TOPICS: string[] = [
  "3d Series: Oxidation States & Physical Trends",
  "Catalysts & Standard Reduction Potentials",
  "Permanganate & Manganate Chemistry",
  "Chromate, Dichromate & Copper Chemistry",
  "Lanthanoids: Config, Redox & Uses",
  "Actinoids: Config & Oxidation States",
];

type RawInorganicQuestion = Omit<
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

const BASE_TIME = 1712000000000;

const RAW_CH2_QUESTIONS: RawInorganicQuestion[] = [
  // =========================================================================
  // 1. 3d Series: Oxidation States & Physical Trends
  // =========================================================================
  {
    id: "ioc-ch2-01",
    chapter: CHAPTER,
    topic: "3d Series: Oxidation States & Physical Trends",
    pageRef: "Slide 1, 4 (PYQ 2019)",
    title: "Fixed vs Variable Oxidation States in 3d Series",
    question:
      "In the $3d$ transition series ($\\text{Sc}$ to $\\text{Zn}$), which pair contains ONLY elements that do NOT show variable oxidation states in their compounds?",
    trendSummary:
      "$\\text{Sc}$ shows only $+3$ ($3d^0$) and $\\text{Zn}$ shows only $+2$ ($3d^{10}$); most common OS in $3d$ series $= +2$.",
    correctOption: "$\\text{Sc}$ ($+3$ only) and $\\text{Zn}$ ($+2$ only)",
    distractors: [
      "$\\text{Sc}$ ($+3$ only) and $\\text{Cu}$ ($+2$ only)",
      "$\\text{Ti}$ ($+4$ only) and $\\text{Zn}$ ($+2$ only)",
      "$\\text{Mn}$ ($+7$ only) and $\\text{Zn}$ ($+2$ only)",
    ],
    explanationNote:
      "Losing all $4s$ and $3d$ electrons gives $\\text{Sc}^{3+}$ ($[\\text{Ar}]3d^0$), while losing only $4s^2$ leaves a filled $3d^{10}$ core in $\\text{Zn}^{2+}$. All intermediate $3d$ elements ($\text{Ti}$ through $\text{Cu}$) show variable oxidation states.",
    trapNote:
      "Do not confuse $\\text{Cu}$ ($+1$ and $+2$) with $\\text{Zn}$ ($+2$ only), or assume $\\text{Sc}$ shows $+2$/$+4$.",
    difficulty: "JEE PYQ",
  },
  {
    id: "ioc-ch2-02",
    chapter: CHAPTER,
    topic: "3d Series: Oxidation States & Physical Trends",
    pageRef: "Slide 1, 2 (PYQ 2023)",
    title: "Highest Oxidation States Across d-Block",
    question:
      "Identify the **highest oxidation state** shown in the $3d$ series, and the **highest oxidation state** shown in the entire $d$-block (with examples), respectively:",
    trendSummary:
      "$3d$ max $= +7$ ($\\text{Mn}$ in $\\text{Mn}_2\\text{O}_7$); $d$-block max $= +8$ ($\\text{Ru}, \\text{Os}$ in $\\text{RuO}_4, \\text{OsO}_4$).",
    correctOption: "$+7$ ($\text{Mn}_2\\text{O}_7$) and $+8$ ($\\text{RuO}_4$, $\\text{OsO}_4$)",
    distractors: [
      "$+6$ ($\\text{K}_2\\text{Cr}_2\\text{O}_7$) and $+7$ ($\\text{Mn}_2\\text{O}_7$)",
      "$+7$ ($\\text{MnO}_4^-$) and $+8$ ($\\text{FeO}_4$, $\\text{OsO}_4$)",
      "$+8$ ($\\text{FeO}_4^{2-}$) and $+8$ ($\\text{RuO}_4$, $\\text{WO}_3$)",
    ],
    explanationNote:
      "In the $3d$ series, manganese reaches $+7$ ($\text{Mn}_2\\text{O}_7$, $\\text{KMnO}_4$). Across the entire $d$-block, ruthenium and osmium ($4d$ and $5d$ Group 8) reach $+8$ in the volatile tetroxides $\\text{RuO}_4$ and $\\text{OsO}_4$.",
    trapNote:
      "Iron reaches at most $+6$ in ferrate ($\\text{FeO}_4^{2-}$), NOT $+8$; only $\\text{Ru}$ and $\\text{Os}$ form $+8$ tetroxides.",
    difficulty: "JEE PYQ",
  },
  {
    id: "ioc-ch2-03",
    chapter: CHAPTER,
    topic: "3d Series: Oxidation States & Physical Trends",
    pageRef: "Slide 2, 3 (PYQ 2023)",
    title: "Group 6 (+6) Stability & Oxidizing Power",
    question:
      "Among Group 6 trioxides $\\text{CrO}_3$, $\\text{MoO}_3$, and $\\text{WO}_3$, which statement regarding stability of the $+6$ state and oxidizing character is **correct**?",
    trendSummary:
      "Stability of higher OS increases down a $d$-block group: $\\text{Cr}^{+6} < \\text{Mo}^{+6} < \\text{W}^{+6}$; hence $\\text{MoO}_3$ and $\\text{WO}_3$ are NOT oxidizing agents.",
    correctOption:
      "Stability increases as $\\text{CrO}_3 < \\text{MoO}_3 < \\text{WO}_3$; only $\\text{CrO}_3$ acts as an oxidizing agent, while $\\text{MoO}_3$ and $\\text{WO}_3$ do not",
    distractors: [
      "Stability decreases as $\\text{CrO}_3 > \\text{MoO}_3 > \\text{WO}_3$; hence $\\text{WO}_3$ is the strongest oxidizing agent",
      "Stability increases as $\\text{CrO}_3 < \\text{MoO}_3 < \\text{WO}_3$; hence $\\text{WO}_3$ is a stronger oxidizing agent than $\\text{CrO}_3$",
      "All three ($\\text{CrO}_3, \\text{MoO}_3, \\text{WO}_3$) readily reduce from $+6$ to $+3$ and act as strong oxidizing agents",
    ],
    explanationNote:
      "Unlike $p$-block (inert pair effect), in $d$-block elements higher oxidation states become **more stable** down a group. Because $\\text{Cr}(\\text{VI})$ is relatively unstable, $\\text{CrO}_3$ and $\\text{CrO}_4^{2-}$ readily reduce to $\\text{Cr}^{3+}$ (strong oxidizers), whereas $\\text{MoO}_3$ and $\\text{WO}_3$ are stable and not oxidizing.",
    trapNote:
      "Remember the exact opposite of $p$-block inert pair effect: in $d$-block, $+6$ stability increases down Group 6 ($\\text{Cr}^{+6}$ oxidizes; $\\text{Mo}^{+6}, \\text{W}^{+6}$ stay put).",
    difficulty: "JEE PYQ",
  },
  {
    id: "ioc-ch2-04",
    chapter: CHAPTER,
    topic: "3d Series: Oxidation States & Physical Trends",
    pageRef: "Slide 5, 6 (PYQ 2019)",
    title: "Melting Point vs Enthalpy of Atomization Maxima in 3d",
    question:
      "In the $3d$ series, which element has the **highest melting point**, which has the **highest enthalpy of atomization**, and which has the **lowest enthalpy of atomization**, respectively?",
    trendSummary:
      "Max MP $= \\text{Cr}$ ($3d^5 4s^1$, $6$ unpaired $e^-$); Max $\\Delta H_{\\text{atom}} = \\text{V}$; Low MP/HOA dips at $\\text{Mn}$ and $\\text{Zn}$ (lowest HOA $= \\text{Zn}$).",
    correctOption: "$\\text{Cr}$ (max MP), $\\text{V}$ (max $\\Delta H_{\\text{atom}}$), $\\text{Zn}$ (min $\\Delta H_{\\text{atom}}$)",
    distractors: [
      "$\\text{V}$ (max MP), $\\text{Cr}$ (max $\\Delta H_{\\text{atom}}$), $\\text{Zn}$ (min $\\Delta H_{\\text{atom}}$)",
      "$\\text{Cr}$ (max MP), $\\text{Cr}$ (max $\\Delta H_{\\text{atom}}$), $\\text{Mn}$ (min $\\Delta H_{\\text{atom}}$)",
      "$\\text{Fe}$ (max MP), $\\text{V}$ (max $\\Delta H_{\\text{atom}}$), $\\text{Cu}$ (min $\\Delta H_{\\text{atom}}$)",
    ],
    explanationNote:
      "More unpaired $d$/$s$ electrons strengthen metallic bonding: $\\text{Cr}$ ($3d^5 4s^1$) has the maximum $6$ unpaired $e^-$ and the highest melting point in $3d$, while down Group 6 MP rises further ($\text{Cr} < \\text{Mo} < \\text{W}$). However, the experimental peak of enthalpy of atomization in $3d$ belongs to **Vanadium ($\text{V}$)** ($515\\text{ kJ/mol}$), while $\\text{Mn}$ and $\\text{Zn}$ dip strongly and **$\\text{Zn}$** ($3d^{10}4s^2$, zero unpaired $e^-$) has the lowest.",
    trapNote:
      "Classic JEE confusion: highest MP in $3d$ is $\\text{Cr}$, NOT $\\text{V}$; highest enthalpy of atomization in $3d$ is $\\text{V}$, NOT $\\text{Cr}$.",
    difficulty: "JEE PYQ",
  },
  {
    id: "ioc-ch2-05",
    chapter: CHAPTER,
    topic: "3d Series: Oxidation States & Physical Trends",
    pageRef: "Slide 7, 8 (PYQ 2019)",
    title: "Properties of Interstitial Compounds",
    question:
      "Which statement about **interstitial compounds** (e.g., $\\text{TiC}, \\text{Mn}_4\\text{N}, \\text{Fe}_3\\text{H}, \\text{VH}_{0.56}, \\text{TiH}_{1.7}$) is **INCORRECT**?",
    trendSummary:
      "Small $\\text{H/C/N/B}$ trapped in metal voids $\\implies$ higher MP than pure metal ($\\text{Ti} < \\text{TiC}$), very hard, retain metallic conductivity, chemically **inert**.",
    correctOption: "They are more chemically reactive than the parent transition metals",
    distractors: [
      "They have higher melting points than those of the pure parent metals",
      "They are very hard, with some metal borides approaching diamond in hardness",
      "They retain metallic conductivity despite being non-stoichiometric",
    ],
    explanationNote:
      "Interstitial compounds form when tiny non-metal atoms ($\text{H}, \\text{C}, \\text{N}, \\text{B}$) occupy interstitial voids of the transition metal crystal lattice without strict stoichiometry or ionic/covalent electron transfer. They become harder, higher-melting, remain metallically conducting, and are **chemically inert**.",
    trapNote:
      "Students often guess conductivity drops or MP decreases; in fact BOTH metallic conductivity stays AND MP increases, while chemical reactivity drops (inert).",
    difficulty: "JEE PYQ",
  },

  // =========================================================================
  // 2. Catalysts & Standard Reduction Potentials
  // =========================================================================
  {
    id: "ioc-ch2-06",
    chapter: CHAPTER,
    topic: "Catalysts & Standard Reduction Potentials",
    pageRef: "Slide 9, 10, 11 (PYQ 2019)",
    title: "Industrial Transition Metal Catalysts",
    question:
      "Which catalyst-to-process pairing from the $d$-block catalyst chart is **completely accurate**?",
    trendSummary:
      "$\\text{V}_2\\text{O}_5$ (Contact $\\text{H}_2\\text{SO}_4$), $\\text{TiCl}_4/\\text{AlR}_3$ (Ziegler-Natta polyethene), $\\text{PdCl}_2$ (Wacker $\\text{C}_2\\text{H}_4 \\to \\text{CH}_3\\text{CHO}$), $\\text{Fe}$ (Haber $\\text{NH}_3$), $\\text{Al}_2\\text{O}_3+\\text{Cr}_2\\text{O}_3$ ($n$-heptane $\\to$ toluene).",
    correctOption:
      "$\\text{TiCl}_4 + \\text{AlMe}_3$: Polyethylene; $\\text{V}_2\\text{O}_5$: Contact $\\text{H}_2\\text{SO}_4$; $\\text{PdCl}_2$: Wacker ethanal; $\\text{Fe}$ oxide: Haber $\\text{NH}_3$",
    distractors: [
      "$\\text{TiCl}_4 + \\text{AlMe}_3$: Contact $\\text{H}_2\\text{SO}_4$; $\\text{V}_2\\text{O}_5$: Polyethylene; $\\text{PdCl}_2$: Haber $\\text{NH}_3$; $\\text{Fe}$ oxide: Wacker ethanal",
      "$\\text{TiCl}_4 + \\text{AlMe}_3$: Polyethylene; $\\text{V}_2\\text{O}_5$: Aromatization; $\\text{PdCl}_2$: Contact $\\text{H}_2\\text{SO}_4$; $\\text{Cr}_2\\text{O}_3$: $\\text{KClO}_3 \\to \\text{O}_2$",
      "$\\text{TiCl}_4 + \\text{AlMe}_3$: Wacker ethanal; $\\text{V}_2\\text{O}_5$: Contact $\\text{H}_2\\text{SO}_4$; $\\text{MnO}_2$: Haber $\\text{NH}_3$; $\\text{PdCl}_2$: Polyethylene",
    ],
    explanationNote:
      "Key catalysts from NCERT/slides: $\\text{TiCl}_4 + \\text{Et}_3\\text{Al}$ (or $\\text{AlMe}_3$, Ziegler-Natta) polymerizes ethene to polythene; $\\text{V}_2\\text{O}_5$ oxidizes $\\text{SO}_2 \\to \\text{SO}_3$ (Contact process); $\\text{PdCl}_2$ converts ethene to ethanal (Wacker process); $\\text{Fe}$ / iron oxide catalyzes $\\text{N}_2 + 3\\text{H}_2 \\to 2\\text{NH}_3$ (Haber); $\\text{Al}_2\\text{O}_3 + \\text{Cr}_2\\text{O}_3$ aromatizes $n$-heptane; $\\text{MnO}_2$ catalyzes $\\text{KClO}_3 \\xrightarrow{\\Delta} \\text{KCl} + \\text{O}_2$.",
    trapNote:
      "Slide 11 PYQ prints 'ethanol' as a typo for ethanal in Wacker process — remember $\\text{PdCl}_2$ oxidizes ethene to **ethanal** ($\\text{CH}_3\\text{CHO}$).",
    difficulty: "JEE PYQ",
  },
  {
    id: "ioc-ch2-07",
    chapter: CHAPTER,
    topic: "Catalysts & Standard Reduction Potentials",
    pageRef: "Slide 9",
    title: "Fe3+ Catalysis of Persulfate–Iodide Reaction",
    question:
      "In the $\\text{Fe}^{3+}$-catalyzed reaction $\\text{S}_2\\text{O}_8^{2-} + 2\\text{I}^- \\to 2\\text{SO}_4^{2-} + \\text{I}_2$, what is the correct two-step cyclic mechanism explaining why transition ions act as good catalysts?",
    trendSummary:
      "$2\\text{Fe}^{3+} + 2\\text{I}^- \\to 2\\text{Fe}^{2+} + \\text{I}_2$, then $2\\text{Fe}^{2+} + \\text{S}_2\\text{O}_8^{2-} \\to 2\\text{Fe}^{3+} + 2\\text{SO}_4^{2-}$.",
    correctOption:
      "$\\text{Fe}^{3+}$ first oxidizes $\\text{I}^-$ to $\\text{I}_2$ (forming $\\text{Fe}^{2+}$), and then $\\text{S}_2\\text{O}_8^{2-}$ oxidizes $\\text{Fe}^{2+}$ back to $\\text{Fe}^{3+}$",
    distractors: [
      "$\\text{Fe}^{3+}$ first reduces $\\text{S}_2\\text{O}_8^{2-}$ to $\\text{SO}_4^{2-}$ (forming $\\text{Fe}^{4+}$), and then $\\text{Fe}^{4+}$ oxidizes $\\text{I}^-$ to $\\text{I}_2$",
      "$\\text{Fe}^{3+}$ forms a permanent insoluble precipitate with $\\text{I}^-$ that shifts equilibrium toward $\\text{SO}_4^{2-}$",
      "$\\text{Fe}^{3+}$ lowers the $\\Delta H$ of reaction by oxidizing $\\text{S}_2\\text{O}_8^{2-}$ to $\\text{S}_2\\text{O}_6^{2-}$ before reducing back to $\\text{Fe}^{2+}$",
    ],
    explanationNote:
      "Because two negatively charged ions ($\text{S}_2\\text{O}_8^{2-}$ and $\\text{I}^-$) repel each other directly, positively charged $\\text{Fe}^{3+}$ bridges the redox via variable oxidation states ($+3 \\leftrightarrow +2$): first $\\text{Fe}^{3+} \\to \\text{Fe}^{2+}$ while oxidizing $2\\text{I}^- \\to \\text{I}_2$, then $\\text{S}_2\\text{O}_8^{2-}$ regenerates $\\text{Fe}^{3+}$ while forming $2\\text{SO}_4^{2-}$.",
    trapNote:
      "Notice $\\text{Fe}^{3+}$ cycles between $+3$ and $+2$, NEVER $+4$ in aqueous iodide catalysis.",
    difficulty: "Tricky",
  },
  {
    id: "ioc-ch2-08",
    chapter: CHAPTER,
    topic: "Catalysts & Standard Reduction Potentials",
    pageRef: "Slide 12",
    title: "Positive E°(M2+/M) Anomaly in 3d Series",
    question:
      "Which is the **ONLY** $3d$ element with a **positive** standard reduction potential $E^\\circ_{\\text{M}^{2+}/\\text{M}}$, and what is its value and consequence with dilute non-oxidizing acids?",
    trendSummary:
      "$E^\\circ_{\\text{Cu}^{2+}/\\text{Cu}} = +0.34\\text{ V}$ (all others $\\text{Ti}$ to $\\text{Zn}$ are negative: e.g. $\\text{Mn} -1.18$, $\\text{Zn} -0.76$, $\\text{Ni} -0.25$); hence $\\text{Cu} + \\text{H}^+ \\not\\to \\text{H}_2\\uparrow$.",
    correctOption:
      "$\\text{Cu}$ ($+0.34\\text{ V}$); it cannot liberate $\\text{H}_2$ gas from dilute acids",
    distractors: [
      "$\\text{Cu}$ ($+0.34\\text{ V}$); it vigorously liberates $\\text{H}_2$ gas from dilute $\\text{HCl}$",
      "$\\text{Ni}$ ($+0.25\\text{ V}$); it cannot liberate $\\text{H}_2$ gas from dilute acids",
      "$\\text{Zn}$ ($+0.76\\text{ V}$); it cannot liberate $\\text{H}_2$ gas from dilute acids",
    ],
    explanationNote:
      "Across the $3d$ series, $E^\\circ_{\\text{M}^{2+}/\\text{M}}$ values are: $\\text{Ti }(-1.63)$, $\\text{V }(-1.18)$, $\\text{Cr }(-0.91)$, $\\text{Mn }(-1.18)$, $\\text{Fe }(-0.44)$, $\\text{Co }(-0.28)$, $\\text{Ni }(-0.25)$, **$\\text{Cu }(+0.34\\text{ V})$**, $\\text{Zn }(-0.76)$. High $\\Delta_{\\text{atom}}H$ and $\\text{IE}_1+\\text{IE}_2$ of $\\text{Cu}$ are not balanced by $\\Delta_{\\text{hyd}}H$, leaving $E^\\circ > 0$ so $\\text{Cu}$ does not displace $\\text{H}_2$ from dilute acids.",
    trapNote:
      "Signs on reduction potentials! $\\text{Ni}^{2+}/\\text{Ni}$ is $-0.25\\text{ V}$ and $\\text{Zn}^{2+}/\\text{Zn}$ is $-0.76\\text{ V}$ (negative), whereas $+0.76\\text{ V}$ is the **oxidation** potential of $\\text{Zn}$.",
    difficulty: "JEE PYQ",
  },
  {
    id: "ioc-ch2-09",
    chapter: CHAPTER,
    topic: "Catalysts & Standard Reduction Potentials",
    pageRef: "Slide 13, 14 (JEE Main 2017)",
    title: "M2+ Ions with Dilute Acids via E°(M3+/M2+)",
    question:
      "Which divalent $3d$ aqueous ion does **NOT** liberate $\\text{H}_2$ gas with dilute acids because its $E^\\circ_{\\text{M}^{3+}/\\text{M}^{2+}}$ is strongly **positive**?",
    trendSummary:
      "$E^\\circ_{\\text{M}^{3+}/\\text{M}^{2+}}$: $\\text{Cr } (-0.41)$, $\\text{Ti } (-0.37)$, $\\text{V } (-0.26)$ liberate $\\text{H}_2$; $\\text{Fe } (+0.77)$, $\\text{Mn } (+1.57)$, $\\text{Co } (+1.97)$ do NOT.",
    correctOption: "$\\text{Mn}^{2+}$ ($E^\\circ_{\\text{Mn}^{3+}/\\text{Mn}^{2+}} = +1.57\\text{ V}$)",
    distractors: [
      "$\\text{Cr}^{2+}$ ($E^\\circ_{\\text{Cr}^{3+}/\\text{Cr}^{2+}} = -0.41\\text{ V}$)",
      "$\\text{V}^{2+}$ ($E^\\circ_{\\text{V}^{3+}/\\text{V}^{2+}} = -0.26\\text{ V}$)",
      "$\\text{Ti}^{2+}$ ($E^\\circ_{\\text{Ti}^{3+}/\\text{Ti}^{2+}} = -0.37\\text{ V}$)",
    ],
    explanationNote:
      "Because $\\text{Mn}^{2+}$ has a stable half-filled $3d^5$ shell, oxidizing $\\text{Mn}^{2+} \\to \\text{Mn}^{3+}$ ($3d^4$) is highly unfavorable ($E^\\circ_{\\text{Mn}^{3+}/\\text{Mn}^{2+}} = +1.57\\text{ V}$), so $\\text{Mn}^{2+}$ cannot reduce $\\text{H}^+$ to $\\text{H}_2$. In contrast, $\\text{Ti}^{2+}, \\text{V}^{2+}, \\text{Cr}^{2+}$ all have negative $E^\\circ_{\\text{M}^{3+}/\\text{M}^{2+}}$ and are strong reducing agents that liberate $\\text{H}_2$.",
    trapNote:
      "Careful! Metallic $\\text{Mn}$ ($E^\\circ_{\\text{Mn}^{2+}/\\text{Mn}} = -1.18\\text{ V}$) DOES liberate $\\text{H}_2$ in acid, whereas aqueous $\\text{Mn}^{2+}$ ion ($+1.57\\text{ V}$) does NOT!",
    difficulty: "JEE PYQ",
  },
  {
    id: "ioc-ch2-10",
    chapter: CHAPTER,
    topic: "Catalysts & Standard Reduction Potentials",
    pageRef: "Slide 13, 15 (JEE Adv 2015)",
    title: "Cr2+ vs Mn3+ (Both d4, Opposite Redox Behaviour)",
    question:
      "Both $\\text{Cr}^{2+}$ and $\\text{Mn}^{3+}$ have a $3d^4$ configuration, yet $\\text{Cr}^{2+}$ is reducing while $\\text{Mn}^{3+}$ is oxidizing. Which explanation is **completely accurate**?",
    trendSummary:
      "$\\text{Cr}^{2+} (3d^4) \\to \\text{Cr}^{3+} (3d^3 = t_{2g}^3 e_g^0, \\text{CFSE} = -1.2\\Delta_o)$; $\\text{Mn}^{3+} (3d^4) \\to \\text{Mn}^{2+} (3d^5\\text{ half-filled})$.",
    correctOption:
      "$\\text{Cr}^{2+}$ oxidizes to $\\text{Cr}^{3+}$ gaining a half-filled $t_{2g}^3$ ($d^3$) aqua configuration, while $\\text{Mn}^{3+}$ reduces to $\\text{Mn}^{2+}$ gaining a half-filled $d^5$ shell",
    distractors: [
      "$\\text{Cr}^{2+}$ reduces to $\\text{Cr}^+$ ($d^5$) while $\\text{Mn}^{3+}$ oxidizes to $\\text{Mn}^{4+}$ ($d^3$)",
      "$\\text{Cr}^{2+}$ oxidizes to $\\text{Cr}^{3+}$ gaining a half-filled $d^5$ shell, while $\\text{Mn}^{3+}$ reduces to $\\text{Mn}^{2+}$ gaining $t_{2g}^3$",
      "Both $\\text{Cr}^{2+}$ and $\\text{Mn}^{3+}$ act as reducing agents in water because $t_{2g}^3$ is more stable than $d^5$",
    ],
    explanationNote:
      "In octahedral $[\\text{Cr}(\\text{H}_2\\text{O})_6]^{3+}$, the $d^3$ ion achieves a symmetric half-filled $t_{2g}^3 e_g^0$ configuration ($\text{CFSE} = -1.2\\Delta_o$), driving $\\text{Cr}^{2+} \\to \\text{Cr}^{3+}$. For manganese, reduction of $\\text{Mn}^{3+}$ ($d^4$) to $\\text{Mn}^{2+}$ yields the extra-stable half-filled $3d^5$ configuration.",
    trapNote:
      "Classic JEE Advanced 2015 trap: statement (D) falsely claims $\\text{Cr}^{2+} \\to \\text{Cr}^{3+}$ attains $d^5$; it actually attains **$d^3$ ($t_{2g}^3$)**!",
    difficulty: "JEE PYQ",
  },

  // =========================================================================
  // 3. Permanganate & Manganate Chemistry
  // =========================================================================
  {
    id: "ioc-ch2-11",
    chapter: CHAPTER,
    topic: "Permanganate & Manganate Chemistry",
    pageRef: "Slide 16 (PYQ 2020)",
    title: "MnO4(2-) vs MnO4(-) Colour, Magnetism & Bonding",
    question:
      "Compare manganate ($\\text{MnO}_4^{2-}$) and permanganate ($\\text{MnO}_4^-$) ions. Which statement is **INCORRECT**?",
    trendSummary:
      "$\\text{MnO}_4^{2-}$: green, $\\text{Mn}^{+6}$ ($3d^1$), paramagnetic, tetrahedral ($d\\pi\\text{–}p\\pi$). $\\text{MnO}_4^-$: purple, $\\text{Mn}^{+7}$ ($3d^0$), diamagnetic, tetrahedral ($d\\pi\\text{–}p\\pi$).",
    correctOption: "Both manganate and permanganate ions are paramagnetic",
    distractors: [
      "Both manganate and permanganate ions have tetrahedral geometry with $\\pi$-bonding via $d\\pi\\text{–}p\\pi$ overlap",
      "Manganate ion ($\text{MnO}_4^{2-}$) is dark green and paramagnetic ($3d^1$, $1$ unpaired $e^-$)",
      "Permanganate ion ($\text{MnO}_4^-$) is intense purple and diamagnetic ($3d^0$, $0$ unpaired $e^-$)",
    ],
    explanationNote:
      "In $\\text{MnO}_4^{2-}$, $\\text{Mn}$ is in $+6$ ($3d^1$), making it green and **paramagnetic**. In $\\text{MnO}_4^-$, $\\text{Mn}$ is in $+7$ ($3d^0$), making it **diamagnetic** (colour arises from ligand-to-metal charge transfer, NOT $d\\text{–}d$ transition). Both are tetrahedral with $p\\pi\\text{–}d\\pi$ bonding.",
    trapNote:
      "Because $\\text{MnO}_4^-$ is deeply purple, students mistakenly think it has unpaired $d$ electrons and is paramagnetic — it is $3d^0$ and **diamagnetic**!",
    difficulty: "JEE PYQ",
  },
  {
    id: "ioc-ch2-12",
    chapter: CHAPTER,
    topic: "Permanganate & Manganate Chemistry",
    pageRef: "Slide 17",
    title: "Preparation & Thermal Decomposition of KMnO4",
    question:
      "Starting from pyrolusite ($\\text{MnO}_2$) fused with $\\text{KOH}$ and $\\text{O}_2$ (or $\\text{KNO}_3$) to form $\\text{K}_2\\text{MnO}_4$, which set correctly completes (i) acidic disproportionation of $\\text{K}_2\\text{MnO}_4$, (ii) lab oxidation of $\\text{Mn}^{2+}$ by peroxodisulfate, and (iii) heating solid $\\text{KMnO}_4$?",
    trendSummary:
      "$\\text{K}_2\\text{MnO}_4 \\xrightarrow{\\text{H}^+} \\text{KMnO}_4 + \\text{MnO}_2$; $\\text{Mn}^{2+} + \\text{S}_2\\text{O}_8^{2-} \\to \\text{MnO}_4^- + \\text{SO}_4^{2-}$; $\\text{KMnO}_4 \\xrightarrow{\\Delta} \\text{K}_2\\text{MnO}_4 + \\text{MnO}_2 + \\text{O}_2$.",
    correctOption:
      "(i) $\\text{KMnO}_4 + \\text{MnO}_2$, (ii) $\\text{MnO}_4^- + \\text{SO}_4^{2-}$, (iii) $\\text{K}_2\\text{MnO}_4 + \\text{MnO}_2 + \\text{O}_2$",
    distractors: [
      "(i) $\\text{KMnO}_4 + \\text{Mn}^{2+}$, (ii) $\\text{MnO}_2 + \\text{SO}_4^{2-}$, (iii) $\\text{K}_2\\text{MnO}_4 + \\text{MnO} + \\text{O}_2$",
      "(i) $\\text{KMnO}_4 + \\text{O}_2$, (ii) $\\text{MnO}_4^{2-} + \\text{SO}_3^{2-}$, (iii) $\\text{Mn}_2\\text{O}_7 + \\text{K}_2\\text{O} + \\text{O}_2$",
      "(i) $\\text{KMnO}_4 + \\text{MnO}_2$, (ii) $\\text{MnO}_4^- + \\text{S}_4\\text{O}_6^{2-}$, (iii) $\\text{KMnO}_2 + \\text{MnO}_2 + \\text{O}_2$",
    ],
    explanationNote:
      "Commercial prep fuses $\\text{MnO}_2$ with $\\text{KOH}/\\text{O}_2 \\to \\text{K}_2\\text{MnO}_4$, followed by either electrolytic oxidation in alkaline medium ($\\to \\text{KMnO}_4$ alone) or disproportionation in neutral/acidic solution ($3\\text{MnO}_4^{2-} + 4\\text{H}^+ \\to 2\\text{MnO}_4^- + \\text{MnO}_2 + 2\\text{H}_2\\text{O}$). Peroxodisulfate ($\\text{S}_2\\text{O}_8^{2-}$) oxidizes $\\text{Mn}^{2+} \\to \\text{MnO}_4^-$ while reducing to $\\text{SO}_4^{2-}$. Heating $\\text{KMnO}_4$ ($513\\text{ K}$) gives $\\text{K}_2\\text{MnO}_4 + \\text{MnO}_2 + \\text{O}_2$.",
    trapNote:
      "Watch the difference between electrolytic oxidation in alkaline solution (clean conversion $\\text{K}_2\\text{MnO}_4 \\to \\text{KMnO}_4$) vs acidic/neutral disproportionation ($\\text{KMnO}_4 + \\text{MnO}_2$).",
    difficulty: "Tricky",
  },
  {
    id: "ioc-ch2-13",
    chapter: CHAPTER,
    topic: "Permanganate & Manganate Chemistry",
    pageRef: "Slide 18, 19, 20",
    title: "KMnO4 Oxidising Products & Iodide Medium Trap",
    question:
      "$\\text{KMnO}_4$ oxidizes $\\text{I}^-$ in **acidic** medium and in **neutral/faintly alkaline** medium, respectively, to:",
    trendSummary:
      "`ANB = 2, 4, 6` ($\\text{MnO}_4^-$ gives $\\text{Mn}^{2+}$ in acid, $\\text{MnO}_2$ in neutral, $\\text{MnO}_4^{2-}$ in strong base); $\\text{I}^- \\to \\text{I}_2$ (acid) vs $\\text{IO}_3^-$ (neutral/faintly alkaline).",
    correctOption: "$\\text{I}_2$ and $\\text{IO}_3^-$",
    distractors: [
      "$\\text{IO}_3^-$ and $\\text{I}_2$",
      "$\\text{IO}_3^-$ and $\\text{IO}_3^-$",
      "$\\text{I}_2$ and $\\text{IO}_4^-$",
    ],
    explanationNote:
      "With acidic $\\text{KMnO}_4$ ($\text{MnO}_4^- \\to \\text{Mn}^{2+}$), $\\text{I}^-$ stops at molecular iodine ($\\text{I}_2$). In neutral or faintly alkaline solution ($\text{MnO}_4^- \\to \\text{MnO}_2$), $\\text{I}^-$ is oxidized all the way to iodate ($\\text{IO}_3^-$), and thiosulfate ($\\text{S}_2\\text{O}_3^{2-}$) is oxidized to sulfate ($\\text{SO}_4^{2-}$).",
    trapNote:
      "Reversed order trap! Acidic gives $\\text{I}_2$ (not $\\text{IO}_3^-$), while neutral/faintly alkaline gives iodate $\\text{IO}_3^-$ (not periodate $\\text{IO}_4^-$).",
    difficulty: "JEE PYQ",
  },
  {
    id: "ioc-ch2-14",
    chapter: CHAPTER,
    topic: "Permanganate & Manganate Chemistry",
    pageRef: "Slide 18, 19",
    title: "Oxidation Products of Acidic KMnO4 & Neutral MnO4(-)",
    question:
      "Which set of oxidation products is **completely correct** for $\\text{KMnO}_4/\\text{H}^+$ acting on $\\text{C}_2\\text{O}_4^{2-}$, $\\text{NO}_2^-$, $\\text{H}_2\\text{S}$, and neutral/faintly alkaline $\\text{MnO}_4^-$ acting on $\\text{S}_2\\text{O}_3^{2-}$?",
    trendSummary:
      "$\\text{C}_2\\text{O}_4^{2-} \\to \\text{CO}_2$, $\\text{NO}_2^- \\to \\text{NO}_3^-$, $\\text{H}_2\\text{S} \\to \\text{S}$, $\\text{Fe}^{2+} \\to \\text{Fe}^{3+}$, $\\text{SO}_3^{2-}/\\text{H}_2\\text{SO}_3 \\to \\text{SO}_4^{2-}$, neutral $\\text{S}_2\\text{O}_3^{2-} \\to \\text{SO}_4^{2-}$.",
    correctOption:
      "$\\text{CO}_2$, $\\text{NO}_3^-$, $\\text{S}$, and $\\text{SO}_4^{2-}$ respectively",
    distractors: [
      "$\\text{CO}_3^{2-}$, $\\text{NO}_3^-$, $\\text{SO}_2$, and $\\text{S}_4\\text{O}_6^{2-}$ respectively",
      "$\\text{CO}_2$, $\\text{NO}$, $\\text{S}$, and $\\text{S}_4\\text{O}_6^{2-}$ respectively",
      "$\\text{CO}_2$, $\\text{NO}_3^-$, $\\text{SO}_4^{2-}$, and $\\text{SO}_3^{2-}$ respectively",
    ],
    explanationNote:
      "In acidic medium, $\\text{MnO}_4^-$ oxidizes oxalate ($\text{C}^{+3}$) $\\to \\text{CO}_2\\uparrow$, nitrite ($\text{N}^{+3}$) $\\to \\text{NO}_3^-$ ($+5$), sulfide ($\text{H}_2\\text{S}$) $\\to$ elemental $\\text{S}$ (not $\\text{SO}_4^{2-}$), and sulfite/$\\text{H}_2\\text{SO}_3$ $\\to \\text{SO}_4^{2-}$. In neutral/faintly basic medium, permanganate oxidizes thiosulfate ($\text{S}_2\\text{O}_3^{2-}$) all the way to $\\text{SO}_4^{2-}$ (unlike mild $\\text{I}_2$, which stops at $\\text{S}_4\\text{O}_6^{2-}$).",
    trapNote:
      "Watch $\\text{S}_2\\text{O}_3^{2-}$: iodine gives $\\text{S}_4\\text{O}_6^{2-}$, whereas neutral $\\text{MnO}_4^-$ pushes sulfur all the way to $+6$ ($\text{SO}_4^{2-}$)! And $\\text{H}_2\\text{S}$ gives elemental $\\text{S}$.",
    difficulty: "Trap",
  },
  {
    id: "ioc-ch2-15",
    chapter: CHAPTER,
    topic: "Permanganate & Manganate Chemistry",
    pageRef: "Slide 19 (PYQ)",
    title: "Ferrate Stability & Amphoteric Nature of V2O5",
    question:
      "Consider ferrate ion ($\\text{FeO}_4^{2-}$) and vanadium pentoxide ($\\text{V}_2\\text{O}_5$). Which statement is **correct**?",
    trendSummary:
      "$\\text{FeO}_4^{2-}$ ($\\text{Fe}^{+6}$) forms in alkaline media but decomposes to $\\text{Fe}_2\\text{O}_3 + \\text{O}_2\\uparrow$; $\\text{V}_2\\text{O}_5$ is amphoteric (mainly acidic), giving $\\text{VO}_4^{3-}$ and $\\text{VO}_2^+$ salts.",
    correctOption:
      "$\\text{FeO}_4^{2-}$ ($\\text{Fe}^{+6}$) forms in alkaline media and decomposes to $\\text{Fe}_2\\text{O}_3 + \\text{O}_2$; $\\text{V}_2\\text{O}_5$ is amphoteric (mainly acidic), giving both $\\text{VO}_4^{3-}$ and $\\text{VO}_2^+$ salts",
    distractors: [
      "$\\text{FeO}_4^{2-}$ ($\\text{Fe}^{+8}$) is stable in strongly acidic media; $\\text{V}_2\\text{O}_5$ is purely basic and gives only $\\text{VO}^{2+}$ salts",
      "$\\text{FeO}_4^{2-}$ ($\\text{Fe}^{+6}$) forms in alkaline media and decomposes to $\\text{FeO} + \\text{O}_2$; $\\text{V}_2\\text{O}_5$ is strictly acidic and cannot form cationic salts",
      "$\\text{FeO}_4^{2-}$ ($\\text{Fe}^{+6}$) is stable in acid just like $\\text{MnO}_4^-$; $\\text{V}_2\\text{O}_5$ gives $\\text{VO}_3^{2-}$ and $\\text{V}^{3+}$ salts",
    ],
    explanationNote:
      "$\\text{FeO}_4^{2-}$, $\\text{MnO}_4^{2-}$, and $\\text{CrO}_4^{2-}$ are basic-medium oxyanions; ferrate ($\\text{Fe}^{+6}$) is unstable and readily decomposes: $\\text{FeO}_4^{2-} \\to \\text{Fe}_2\\text{O}_3 + \\text{O}_2\\uparrow$. $\\text{V}_2\\text{O}_5$ is amphoteric (though mainly acidic), reacting with base to yield vanadate ($\\text{VO}_4^{3-}$) and with acid to yield $\\text{VO}_2^+$ salts.",
    trapNote:
      "NCERT PYQ point: $\\text{V}_2\\text{O}_5$ is amphoteric (not purely acidic) and produces $\\text{VO}_2^+$ (NOT $\\text{VO}^{2+}$) in acid alongside $\\text{VO}_4^{3-}$ in base.",
    difficulty: "JEE PYQ",
  },

  // =========================================================================
  // 4. Chromate, Dichromate & Copper Chemistry
  // =========================================================================
  {
    id: "ioc-ch2-16",
    chapter: CHAPTER,
    topic: "Chromate, Dichromate & Copper Chemistry",
    pageRef: "Slide 21, 22 (JEE Mains 2024)",
    title: "pH-Dependent Equilibria of Chromate & Manganate",
    question:
      "Which statement accurately describes the pH shifts for the equilibria $\\text{Cr}_2\\text{O}_7^{2-} \\rightleftharpoons 2\\text{CrO}_4^{2-}$ and $\\text{MnO}_4^- \\rightleftharpoons \\text{MnO}_4^{2-}$?",
    trendSummary:
      "$\\text{CrO}_4^{2-} \\xrightarrow{\\text{H}^+} \\text{Cr}_2\\text{O}_7^{2-} \\xrightarrow{\\text{OH}^-} \\text{CrO}_4^{2-}$; $\\text{MnO}_4^- \\xrightarrow{\\text{OH}^-} \\text{MnO}_4^{2-} \\xrightarrow{\\text{H}^+} \\text{MnO}_4^- + \\text{MnO}_2$.",
    correctOption:
      "$\\text{Cr}_2\\text{O}_7^{2-} \\rightleftharpoons 2\\text{CrO}_4^{2-}$ shifts right in basic medium, whereas $\\text{MnO}_4^{2-}$ is stabilized in basic medium and disproportionates in acidic medium",
    distractors: [
      "$\\text{Cr}_2\\text{O}_7^{2-} \\rightleftharpoons 2\\text{CrO}_4^{2-}$ shifts right in acidic medium, whereas $\\text{MnO}_4^{2-}$ shifts cleanly back to $\\text{MnO}_4^-$ in strong base",
      "Both $\\text{Cr}_2\\text{O}_7^{2-}$ and $\\text{MnO}_4^{2-}$ are exclusively stabilized in acidic medium and convert to $\\text{CrO}_4^{2-}$ / $\\text{MnO}_4^-$ in base",
      "$\\text{Cr}_2\\text{O}_7^{2-} \\rightleftharpoons 2\\text{CrO}_4^{2-}$ shifts right in neutral medium, while acidifying $\\text{MnO}_4^{2-}$ reduces it entirely to $\\text{Mn}^{2+}$",
    ],
    explanationNote:
      "$2\\text{CrO}_4^{2-}$ (yellow) $+ 2\\text{H}^+ \\rightleftharpoons \\text{Cr}_2\\text{O}_7^{2-}$ (orange) $+ \\text{H}_2\\text{O}$, so adding $\\text{OH}^-$ removes $\\text{H}^+$ and shifts right toward $\\text{CrO}_4^{2-}$. Note there is no oxidation state change ($+6$) in chromate/dichromate, unlike $\\text{MnO}_4^{2-}$ ($+6$) which disproportionates in acid to $\\text{MnO}_4^-$ ($+7$) and $\\text{MnO}_2$ ($+4$).",
    trapNote:
      "Remember 'Acid converts chromate to dichromate; Base brings back chromate' — and $\\text{MnO}_4^-$ ($+7$) reduces to $\\text{MnO}_4^{2-}$ ($+6$) in strong alkali.",
    difficulty: "JEE PYQ",
  },
  {
    id: "ioc-ch2-17",
    chapter: CHAPTER,
    topic: "Chromate, Dichromate & Copper Chemistry",
    pageRef: "Slide 23 (JEE Mains 2021)",
    title: "Structure of Dichromate Ion (Cr2O7^2-)",
    question:
      "In the structure of the dichromate ion ($\\text{Cr}_2\\text{O}_7^{2-}$), the bridging $\\text{Cr}-\\text{O}-\\text{Cr}$ linkage is best described as:",
    trendSummary:
      "Two tetrahedral $\\text{CrO}_4$ units sharing one corner oxygen with a **non-linear, symmetrical $\\text{Cr}-\\text{O}-\\text{Cr}$ bond** ($\\angle \\text{Cr}-\\text{O}-\\text{Cr} = 126^\\circ$).",
    correctOption: "Non-linear symmetrical $\\text{Cr}-\\text{O}-\\text{Cr}$ bond ($126^\\circ$)",
    distractors: [
      "Linear symmetrical $\\text{Cr}-\\text{O}-\\text{Cr}$ bond ($180^\\circ$)",
      "Non-linear unsymmetrical $\\text{Cr}-\\text{O}-\\text{Cr}$ bond ($126^\\circ$)",
      "Linear unsymmetrical $\\text{Cr}-\\text{O}-\\text{Cr}$ bond ($180^\\circ$)",
    ],
    explanationNote:
      "Each $\\text{Cr}$ is tetrahedrally coordinated ($T_d$). Two tetrahedra share one oxygen vertex at $\\angle \\text{Cr}-\\text{O}-\\text{Cr} = 126^\\circ$ (hence **non-linear**), and both bridging $\\text{Cr}-\\text{O}$ bond lengths are equal ($179\\text{ pm}$, hence **symmetrical**), while the six terminal $\\text{Cr}-\\text{O}$ bonds are equivalent and shorter ($163\\text{ pm}$).",
    trapNote:
      "Don't confuse the bridging angle ($126^\\circ$, non-linear) with bond symmetry (both halves are identical $\\implies$ symmetrical).",
    difficulty: "JEE PYQ",
  },
  {
    id: "ioc-ch2-18",
    chapter: CHAPTER,
    topic: "Chromate, Dichromate & Copper Chemistry",
    pageRef: "Slide 24",
    title: "Preparation of K2Cr2O7 from Chromite Ore",
    question:
      "In the industrial preparation of $\\text{K}_2\\text{Cr}_2\\text{O}_7$ from chromite ore ($\\text{FeCr}_2\\text{O}_4 \\equiv \\text{FeO}\\cdot\\text{Cr}_2\\text{O}_3$), which sequence of intermediates and reagents is **correct**?",
    trendSummary:
      "$\\text{FeCr}_2\\text{O}_4 + \\text{Na}_2\\text{CO}_3 + \\text{O}_2 \\to \\text{Na}_2\\text{CrO}_4 + \\text{Fe}_2\\text{O}_3 + \\text{CO}_2\\uparrow$; $\\xrightarrow{\\text{H}_2\\text{SO}_4} \\text{Na}_2\\text{Cr}_2\\text{O}_7 \\xrightarrow{\\text{KCl}} \\text{K}_2\\text{Cr}_2\\text{O}_7\\text{ (orange)} + \\text{NaCl}$.",
    correctOption:
      "$\\text{Na}_2\\text{CO}_3 + \\text{O}_2$ gives $\\text{Na}_2\\text{CrO}_4 + \\text{Fe}_2\\text{O}_3 + \\text{CO}_2\\uparrow$; acidification gives $\\text{Na}_2\\text{Cr}_2\\text{O}_7$; $\\text{KCl}$ precipitates orange $\\text{K}_2\\text{Cr}_2\\text{O}_7$",
    distractors: [
      "$\\text{K}_2\\text{CO}_3 + \\text{O}_2$ gives $\\text{K}_2\\text{CrO}_4 + \\text{FeO} + \\text{CO}_2\\uparrow$; acidification gives $\\text{K}_2\\text{Cr}_2\\text{O}_7$ directly",
      "$\\text{Na}_2\\text{CO}_3 + \\text{O}_2$ gives $\\text{Na}_2\\text{Cr}_2\\text{O}_7 + \\text{Fe}_3\\text{O}_4 + \\text{CO}_2\\uparrow$; $\\text{KOH}$ gives orange $\\text{K}_2\\text{Cr}_2\\text{O}_7$",
      "$\\text{NaOH} + \\text{N}_2$ gives $\\text{Na}_2\\text{CrO}_4 + \\text{Fe}_2\\text{O}_3$; acidification gives $\\text{Na}_2\\text{Cr}_2\\text{O}_7$; $\\text{KNO}_3$ precipitates yellow $\\text{K}_2\\text{Cr}_2\\text{O}_7$",
    ],
    explanationNote:
      "Fusion of $\\text{FeCr}_2\\text{O}_4$ with $\\text{Na}_2\\text{CO}_3$ in free air ($\\text{O}_2$) oxidizes both $\\text{Fe}^{2+} \\to \\text{Fe}_2\\text{O}_3$ and $\\text{Cr}^{3+} \\to \\text{Na}_2\\text{CrO}_4$ (yellow solution). Acidifying with $\\text{H}_2\\text{SO}_4$ converts $\\text{Na}_2\\text{CrO}_4 \\to \\text{Na}_2\\text{Cr}_2\\text{O}_7$, and treating with $\\text{KCl}$ crystallizes the less-soluble orange $\\text{K}_2\\text{Cr}_2\\text{O}_7$.",
    trapNote:
      "$\\text{K}_2\\text{Cr}_2\\text{O}_7$ cannot be crystallized cleanly by direct $\\text{K}_2\\text{CO}_3$ fusion in one pot; $\\text{Na}_2\\text{CO}_3 \\to \\text{Na}_2\\text{CrO}_4 \\to \\text{Na}_2\\text{Cr}_2\\text{O}_7 \\xrightarrow{\\text{KCl}} \\text{K}_2\\text{Cr}_2\\text{O}_7$ exploits lower solubility of $\\text{K}_2\\text{Cr}_2\\text{O}_7$ vs $\\text{Na}_2\\text{Cr}_2\\text{O}_7$.",
    difficulty: "Tricky",
  },
  {
    id: "ioc-ch2-19",
    chapter: CHAPTER,
    topic: "Chromate, Dichromate & Copper Chemistry",
    pageRef: "Slide 25, 26 (PYQ 2023)",
    title: "K2Cr2O7/H+ Oxidations & CrO5 in Amyl Alcohol",
    question:
      "When $\\text{K}_2\\text{CrO}_4$ reacts with $\\text{H}_2\\text{O}_2$ in acidic solution and is extracted into **amyl alcohol** ($\\text{C}_5\\text{H}_{11}\\text{OH}$), what is the resulting species, its **colour**, and the **oxidation state** of $\\text{Cr}$?",
    trendSummary:
      "$\\text{CrO}_5$ (butterfly structure: one $=\\text{O}$ and two peroxo $-\\text{O}-\\text{O}-$ bridges), **deep blue**, $\\text{Cr}$ OS $= +6$; $\\text{K}_2\\text{Cr}_2\\text{O}_7/\\text{H}^+$ ($+6$, orange) reduces to $\\text{Cr}^{3+}$ (green) oxidizing $\\text{H}_2\\text{S}\\to\\text{S}, \\text{Sn}^{2+}\\to\\text{Sn}^{4+}, \\text{Fe}^{2+}\\to\\text{Fe}^{3+}, \\text{I}^-\\to\\text{I}_2$.",
    correctOption: "$\\text{CrO}_5$, **Blue**, oxidation state $+6$",
    distractors: [
      "$\\text{CrO}_5$, **Green**, oxidation state $+10$",
      "$\\text{Cr}_2\\text{O}_5$, **Orange-Red**, oxidation state $+5$",
      "$\\text{CrO}_5$, **Yellow**, oxidation state $+6$",
    ],
    explanationNote:
      "$\\text{CrO}_5$ has a butterfly structure with one oxo ($=\\text{O}$, $-2$) and four peroxide oxygens (two $-\\text{O}-\\text{O}-$ linkages, $-1$ each), giving $\\text{Cr}$ its maximum oxidation state of $+6$ (never $+10$). It dissolves in amyl alcohol or ether to give a deep **blue** colour.",
    trapNote:
      "Never compute $\\text{Cr}$ in $\\text{CrO}_5$ as $5 \\times 2 = +10$: two $-\\text{O}-\\text{O}-$ peroxo bonds keep $\\text{Cr}$ at $+6$, and $\\text{Cr}^{3+}$ is green whereas $\\text{CrO}_5$ is **blue**.",
    difficulty: "JEE PYQ",
  },
  {
    id: "ioc-ch2-20",
    chapter: CHAPTER,
    topic: "Chromate, Dichromate & Copper Chemistry",
    pageRef: "Slide 27 (JEE Mains 2024)",
    title: "Oxidizing Power Order & Spin-Only Magnetic Moment",
    question:
      "Among $\\text{VO}_2^+$, $\\text{MnO}_4^-$, and $\\text{Cr}_2\\text{O}_7^{2-}$, what is the correct increasing order of **oxidizing power**, and what is the spin-only magnetic moment ($\\text{BM}$) of the species with the least oxidizing ability?",
    trendSummary:
      "$\\text{VO}_2^+ (\\text{V}^{+5}) < \\text{Cr}_2\\text{O}_7^{2-} (\\text{Cr}^{+6}) < \\text{MnO}_4^- (\\text{Mn}^{+7})$; least oxidizing $\\text{VO}_2^+$ has $d^0 \\implies \\mu = 0\\text{ BM}$.",
    correctOption:
      "$\\text{VO}_2^+ < \\text{Cr}_2\\text{O}_7^{2-} < \\text{MnO}_4^-$; least oxidizing $\\text{VO}_2^+$ has $\\mu = 0\\text{ BM}$",
    distractors: [
      "$\\text{Cr}_2\\text{O}_7^{2-} < \\text{VO}_2^+ < \\text{MnO}_4^-$; least oxidizing $\\text{Cr}_2\\text{O}_7^{2-}$ has $\\mu = 0\\text{ BM}$",
      "$\\text{VO}_2^+ < \\text{MnO}_4^- < \\text{Cr}_2\\text{O}_7^{2-}$; least oxidizing $\\text{VO}_2^+$ has $\\mu = 1.73\\text{ BM}$",
      "$\\text{VO}_2^+ < \\text{Cr}_2\\text{O}_7^{2-} < \\text{MnO}_4^-$; least oxidizing $\\text{VO}_2^+$ has $\\mu = 3.87\\text{ BM}$",
    ],
    explanationNote:
      "Oxidizing power increases with highest positive oxidation state of the $3d$ metal: $\\text{VO}_2^+$ ($\\text{V}^{+5}$) $< \\text{Cr}_2\\text{O}_7^{2-}$ ($\\text{Cr}^{+6}$) $< \\text{MnO}_4^-$ ($\\text{Mn}^{+7}$). Since $\\text{V}^{5+}$ ($Z=23$) has $3d^0 4s^0$ ($0$ unpaired electrons), its spin-only magnetic moment is $\\sqrt{0(0+2)} = 0\\text{ BM}$.",
    trapNote:
      "Don't mistake $\\text{VO}_2^+$ ($\\text{V}^{+5}$, $d^0$) for vanadyl $\\text{VO}^{2+}$ ($\\text{V}^{+4}$, $d^1$, $\\mu = 1.73\\text{ BM}$).",
    difficulty: "JEE PYQ",
  },
  {
    id: "ioc-ch2-21",
    chapter: CHAPTER,
    topic: "Chromate, Dichromate & Copper Chemistry",
    pageRef: "Slide 28, 30 (PYQ 2021)",
    title: "Non-Existence of CuI2 & Reaction of Cu2+ with KI",
    question:
      "Why are $\\text{CuF}_2$, $\\text{CuCl}_2$, and $\\text{CuBr}_2$ known while $\\text{CuI}_2$ does **not** exist, and what copper product is formed when a $\\text{Cu}^{2+}$ salt reacts with $\\text{KI}$?",
    trendSummary:
      "$\\text{Cu}^{2+}$ oxidizes $\\text{I}^- \\to \\text{I}_2$, precipitating $\\text{Cu}_2\\text{I}_2$ ($\\text{Cu}^+$); parallel to $\\text{Pb}^{4+}+2\\text{I}^- \\to \\text{Pb}^{2+}+\\text{I}_2$ and $\\text{Fe}^{3+}+2\\text{I}^- \\to \\text{Fe}^{2+}+\\text{I}_2$.",
    correctOption:
      "$\\text{Cu}^{2+}$ oxidizes $\\text{I}^-$ to $\\text{I}_2$ and reduces to $\\text{Cu}^+$, precipitating $\\text{Cu}_2\\text{I}_2$ (+ $\\text{I}_2$)",
    distractors: [
      "$\\text{Cu}^{2+}$ oxidizes $\\text{I}^-$ to $\\text{IO}_3^-$, precipitating $\\text{CuI}_2$ temporarily before decomposing to $\\text{Cu}$",
      "$\\text{I}^-$ is too small to pack around $\\text{Cu}^{2+}$, forming soluble $\\text{Cu}_2\\text{I}_3$ without redox",
      "$\\text{Cu}^{2+}$ disproportionates with $\\text{I}^-$ to give $\\text{Cu}^0$ and $\\text{Cu}(\\text{I}_3)_2$",
    ],
    explanationNote:
      "$\text{I}^-$ is a strong reducing agent and $\\text{Cu}^{2+}$ oxidizes it ($2\\text{Cu}^{2+} + 4\\text{I}^- \\to \\text{Cu}_2\\text{I}_2\\downarrow + \\text{I}_2$), just as $\\text{Pb}^{4+}$ and $\\text{Fe}^{3+}$ oxidize $\\text{I}^-$ to $\\text{I}_2$ so $\\text{PbI}_4$ and $\\text{FeI}_3$ also fail to exist.",
    trapNote:
      "Notice the JEE Main 2021 PYQ specifically uses the dimeric formula **$\\text{Cu}_2\\text{I}_2$** (distinguishing it from $\\text{Cu}_2\\text{I}_3$ and $\\text{Cu}(\\text{I}_3)_2$).",
    difficulty: "JEE PYQ",
  },
  {
    id: "ioc-ch2-22",
    chapter: CHAPTER,
    topic: "Chromate, Dichromate & Copper Chemistry",
    pageRef: "Slide 28, 29 (PYQ 2023)",
    title: "Cu2+(aq) Stability, Hydration Enthalpy & Cu+ Disproportionation",
    question:
      "**Assertion (A):** $\\text{Cu}^{2+}$ in water is more stable than $\\text{Cu}^+$ (which undergoes $2\\text{Cu}^+ \\to \\text{Cu} + \\text{Cu}^{2+}$). **Reason (R):** The enthalpy of hydration for $\\text{Cu}^{2+}$ is much *less* (smaller in magnitude) than that of $\\text{Cu}^+$. Choose the correct evaluation:",
    trendSummary:
      "$2\\text{Cu}^+ \\to \\text{Cu} + \\text{Cu}^{2+}$; $\\Delta H_{\\text{hyd}}$ of $\\text{Cu}^{2+}$ is **much more negative (higher magnitude)** than $\\text{Cu}^+$, compensating for high $\\text{IE}_2$ of $\\text{Cu}$.",
    correctOption: "(A) is correct, but (R) is not correct",
    distractors: [
      "Both (A) and (R) are correct, and (R) is the correct explanation of (A)",
      "Both (A) and (R) are correct, but (R) is not the correct explanation of (A)",
      "(A) is not correct, but (R) is correct",
    ],
    explanationNote:
      "In aqueous solution $\\text{Cu}^+$ disproportionates ($2\\text{Cu}^+ \\to \\text{Cu} + \\text{Cu}^{2+}$) because $\\text{Cu}^{2+}_{(\\text{aq})}$ is more stable than $\\text{Cu}^+_{(\\text{aq})}$. The reason is that $\\Delta H_{\\text{hyd}}$ of $\\text{Cu}^{2+}$ is **much more negative (greater in magnitude)** than that of $\\text{Cu}^+$, overcompensating for the high $\\text{IE}_2$ of $\\text{Cu}$ — so (R) saying 'much less' is false!",
    trapNote:
      "Wait carefully on Assertion-Reason wording: 'much less than' vs 'much more negative than'. In JEE Main 2023, saying hydration enthalpy is 'much less' makes (R) **false**!",
    difficulty: "JEE PYQ",
  },

  // =========================================================================
  // 5. Lanthanoids: Config, Redox & Uses
  // =========================================================================
  {
    id: "ioc-ch2-23",
    chapter: CHAPTER,
    topic: "Lanthanoids: Config, Redox & Uses",
    pageRef: "Slide 31",
    title: "5d1 Exceptions in Lanthanoid Ground Configurations",
    question:
      "Which set lists **ALL** $4f$-series lanthanoids ($Z = 58$ to $71$, excluding $\\text{La}$ itself) whose neutral ground-state configuration contains a **$5d^1$ electron**?",
    trendSummary:
      "$\\text{La}(57): 5d^1 6s^2$; among $58\\text{–}71$: **1st $\\text{Ce}$ ($4f^1 5d^1 6s^2$)**, **7th $\\text{Gd}$ ($4f^7 5d^1 6s^2$)**, **14th $\\text{Lu}$ ($4f^{14} 5d^1 6s^2$)**.",
    correctOption: "$\\text{Ce}$ ($58$), $\\text{Gd}$ ($64$), and $\\text{Lu}$ ($71$)",
    distractors: [
      "$\\text{Ce}$ ($58$), $\\text{Eu}$ ($63$), and $\\text{Yb}$ ($70$)",
      "$\\text{Pr}$ ($59$), $\\text{Gd}$ ($64$), and $\\text{Lu}$ ($71$)",
      "$\\text{Ce}$ ($58$), $\\text{Tb}$ ($65$), and $\\text{Lu}$ ($71$)",
    ],
    explanationNote:
      "Remember positions **1, 7, 14** in the $4f$ row ($\text{Ce}, \\text{Gd}, \\text{Lu}$): $\\text{Ce}(58) = [\\text{Xe}]4f^1 5d^1 6s^2$, $\\text{Gd}(64) = [\\text{Xe}]4f^7 5d^1 6s^2$ (keeps half-filled $4f^7$), and $\\text{Lu}(71) = [\\text{Xe}]4f^{14} 5d^1 6s^2$. Meanwhile $\\text{Pr}(59)$ jumps to $4f^3 6s^2$, $\\text{Eu}(63)$ is $4f^7 6s^2$, $\\text{Tb}(65)$ is $4f^9 6s^2$, and $\\text{Yb}(70)$ is $4f^{14} 6s^2$.",
    trapNote:
      "Students very often think $\\text{Eu}$ or $\\text{Tb}$ has $5d^1$, or that $\\text{Ce}$ is $4f^2 6s^2$. Only **$\\text{Ce}, \\text{Gd}, \\text{Lu}$** (plus $\\text{La}$) carry $5d^1$!",
    difficulty: "Tricky",
  },
  {
    id: "ioc-ch2-24",
    chapter: CHAPTER,
    topic: "Lanthanoids: Config, Redox & Uses",
    pageRef: "Slide 31, 32, 33 (PYQ 2024)",
    title: "Lanthanoid Redox Agents (+2 Reducing vs +4 Oxidising)",
    question:
      "Which lanthanoid ions act as strong **reducing agents** (to attain $+3$) and which act as strong **oxidising agents** (to attain $+3$), respectively, and which oxides show $+4$ state ($\text{MO}_2$)?",
    trendSummary:
      "Reducing agents: $\\text{Eu}^{2+}, \\text{Yb}^{2+}$ ($\\to +3$); Oxidising agents: $\\text{Ce}^{4+}, \\text{Tb}^{4+}$ ($\\to +3$); $+4$ in oxides ($\text{MO}_2$): $\\text{Pr}, \\text{Nd}, \\text{Tb}, \\text{Dy}$ (and $\\text{Ce}$).",
    correctOption:
      "Reducing: $\\text{Eu}^{2+}, \\text{Yb}^{2+}$; Oxidising: $\\text{Ce}^{4+}, \\text{Tb}^{4+}$; $+4$ oxides ($\text{MO}_2$): $\\text{Pr}, \\text{Nd}, \\text{Tb}, \\text{Dy}$ (+ $\\text{Ce}$)",
    distractors: [
      "Reducing: $\\text{Ce}^{4+}, \\text{Tb}^{4+}$; Oxidising: $\\text{Eu}^{2+}, \\text{Yb}^{2+}$; $+4$ oxides: $\\text{La}, \\text{Eu}, \\text{Gd}, \\text{Lu}$",
      "Reducing: $\\text{Gd}^{3+}, \\text{Lu}^{2+}$; Oxidising: $\\text{Eu}^{2+}, \\text{Ce}^{4+}$; $+4$ oxides: $\\text{Pm}, \\text{Sm}, \\text{Eu}, \\text{Yb}$",
      "Reducing: $\\text{Eu}^{2+}, \\text{Ce}^{4+}$; Oxidising: $\\text{Yb}^{2+}, \\text{Tb}^{4+}$; $+4$ oxides: $\\text{Pr}, \\text{Eu}, \\text{Gd}, \\text{Tm}$",
    ],
    explanationNote:
      "Because $+3$ is the universally most stable lanthanoid state, $+2$ ions ($\text{Eu}^{2+}$ $4f^7$, $\\text{Yb}^{2+}$ $4f^{14}$) readily lose an electron to become $+3$ (**reducing agents**), while $+4$ ions ($\text{Ce}^{4+}$ $4f^0$, $\\text{Tb}^{4+}$ $4f^7$) gain an electron to become $+3$ (**oxidising agents**). Notice $\\text{Gd}^{3+}$ is already at $+3$ ($4f^7$). In solid oxides ($\text{MO}_2$), $\\text{Pr}, \\text{Nd}, \\text{Tb}, \\text{Dy}$ (along with $\\text{Ce}$) exhibit the $+4$ oxidation state.",
    trapNote:
      "Even though $\\text{Eu}^{2+}$ ($f^7$), $\\text{Yb}^{2+}$ ($f^{14}$), $\\text{Ce}^{4+}$ ($f^0$), and $\\text{Tb}^{4+}$ ($f^7$) have noble-gas / half / full $f$-shells, all four revert toward **$+3$** in aqueous redox reactions!",
    difficulty: "JEE PYQ",
  },
  {
    id: "ioc-ch2-25",
    chapter: CHAPTER,
    topic: "Lanthanoids: Config, Redox & Uses",
    pageRef: "Slide 32, 34 (JEE Mains 2022)",
    title: "f-Orbital Filling, Magnetism & Colour in Lanthanoid Ions",
    question:
      "Given atomic numbers $\\text{Sm}=62, \\text{Eu}=63, \\text{Tb}=65, \\text{Dy}=66, \\text{Tm}=69, \\text{Yb}=70$, which pair of lanthanoid ions has **half-filled** ($4f^7$) and **completely filled** ($4f^{14}$) $f$-orbitals respectively, and what are the magnetic/colour properties of $f^0$ / $f^{14}$ vs $f^1\\text{–}f^{13}$?",
    trendSummary:
      "$\\text{Tb}^{4+}$ ($65-4\\text{ via }6s^2 4f^9\\to 4f^7$) and $\\text{Yb}^{2+}$ ($70-2\\to 4f^{14}$); $f^0$ ($\\text{La}^{3+}, \\text{Ce}^{4+}$) & $f^{14}$ ($\\text{Yb}^{2+}, \\text{Lu}^{3+}$) are diamagnetic & colourless.",
    correctOption:
      "$\\text{Tb}^{4+}$ ($4f^7$) and $\\text{Yb}^{2+}$ ($4f^{14}$); $f^0$ & $f^{14}$ are diamagnetic and colourless, while $f^1\\text{–}f^{13}$ are paramagnetic",
    distractors: [
      "$\\text{Eu}^{2+}$ ($4f^7$) and $\\text{Tm}^{2+}$ ($4f^{14}$); $f^0$ & $f^{14}$ are paramagnetic and colourless, while $f^7$ is diamagnetic",
      "$\\text{Sm}^{2+}$ ($4f^7$) and $\\text{Tm}^{3+}$ ($4f^{14}$); $f^0$ is diamagnetic but $f^{14}$ is paramagnetic due to $5d$ mixing",
      "$\\text{Dy}^{3+}$ ($4f^7$) and $\\text{Yb}^{3+}$ ($4f^{14}$); only $f^0$ is colourless while $f^{14}$ is coloured",
    ],
    explanationNote:
      "$\\text{Tb}(65) = [\\text{Xe}]4f^9 6s^2 \\implies \\text{Tb}^{4+} = [\\text{Xe}]4f^7$ (half-filled, paramagnetic); $\\text{Yb}(70) = [\\text{Xe}]4f^{14} 6s^2 \\implies \\text{Yb}^{2+} = [\\text{Xe}]4f^{14}$ (completely filled, diamagnetic & colourless). Meanwhile $\\text{Tm}^{2+}$ is $4f^{13}$, $\\text{Tm}^{3+}$ is $4f^{12}$, $\\text{Yb}^{3+}$ is $4f^{13}$, and $\\text{Dy}^{3+}$ is $4f^9$. Like $d^0/d^{10}$, both $f^0$ ($\text{La}^{3+}, \\text{Ce}^{4+}$) and $f^{14}$ ($\text{Lu}^{3+}, \\text{Yb}^{2+}$) are **diamagnetic and colourless**.",
    trapNote:
      "Always remove the $6s^2$ (and any $5d^1$) electrons **first** before counting remaining $4f$ electrons!",
    difficulty: "JEE PYQ",
  },
  {
    id: "ioc-ch2-26",
    chapter: CHAPTER,
    topic: "Lanthanoids: Config, Redox & Uses",
    pageRef: "Slide 35, 36 (PYQ)",
    title: "Mischmetall & Industrial Uses of Lanthanoids",
    question:
      "What is the composition of **Mischmetall**, and which matching pairs for lanthanoid uses are **all correct**?",
    trendSummary:
      "Mischmetall $= \\sim 95\\%\\text{ Ln} + \\sim 5\\%\\text{ Fe} +$ traces of $\\text{S}, \\text{C}, \\text{Ca}, \\text{Al}$; $\\text{Mg}$-based mischmetall alloy $\\to$ bullets/shell/lighter flint; mixed Ln oxides $\\to$ petroleum cracking; individual Ln oxides $\\to$ TV screen phosphors.",
    correctOption:
      "$\\sim 95\\%$ lanthanoid + $\\sim 5\\%$ iron (+ traces of $\\text{S},\\text{C},\\text{Ca},\\text{Al}$); $\\text{Mg}$ alloy $\\to$ bullets/flint; mixed Ln oxides $\\to$ petroleum cracking; individual Ln oxides $\\to$ TV phosphors",
    distractors: [
      "$\\sim 75\\%$ lanthanoid + $\\sim 25\\%$ magnesium; $\\text{Mg}$ alloy $\\to$ petroleum cracking; mixed Ln oxides $\\to$ TV phosphors; individual Ln oxides $\\to$ bullets",
      "$\\sim 95\\%$ iron + $\\sim 5\\%$ lanthanoid (+ traces of $\\text{S},\\text{C},\\text{Ca},\\text{Al}$); $\\text{Mg}$ alloy $\\to$ X-ray screens; mixed Ln oxides $\\to$ iron alloy",
      "$\\sim 95\\%$ lanthanoid + $\\sim 5\\%$ copper; $\\text{Mg}$ alloy $\\to$ bullets/flint; mixed Ln oxides $\\to$ X-ray screens; individual Ln oxides $\\to$ ammonia synthesis",
    ],
    explanationNote:
      "Mischmetall consists of $\\sim 95\\%$ lanthanoid metal and $\\sim 5\\%$ iron with traces of $\\text{S}, \\text{C}, \\text{Ca}, \\text{Al}$. Adding it to $\\text{Mg}$-based alloy produces bullets, shell, and lighter flint. Mixed lanthanoid oxides catalyze petroleum cracking, while individual lanthanoid oxides serve as phosphors in television screens and fluorescing surfaces (and pure lanthanoids go into alloy steels).",
    trapNote:
      "Distinguish **mixed** Ln oxides (petroleum cracking catalyst) from **individual** Ln oxides (TV screen phosphors) — and remember the distractor 'In X-ray screen' on Slide 36 is unused!",
    difficulty: "JEE PYQ",
  },

  // =========================================================================
  // 6. Actinoids: Config & Oxidation States
  // =========================================================================
  {
    id: "ioc-ch2-27",
    chapter: CHAPTER,
    topic: "Actinoids: Config & Oxidation States",
    pageRef: "Slide 37",
    title: "Why Actinoids Are Harder to Study & Ground Configs",
    question:
      "What are the **two main reasons** actinoid chemistry is much more complicated than lanthanoid chemistry, and which actinoids ($Z = 89\\text{–}103$) carry **$6d$ electrons** in their neutral ground state?",
    trendSummary:
      "(i) Wide range of OS + (ii) radioactivity (esp. $Z > 92$); $\\text{Th}(90)$ has **$5f^0 6d^2 7s^2$**, while $\\text{Ac, Pa, U, Np, Cm, Lr}$ have **$6d^1$**.",
    correctOption:
      "Wide range of oxidation states & radioactivity ($Z>92$); $\\text{Th}$ has $6d^2 7s^2$ (zero $5f$), while $\\text{Ac}, \\text{Pa}, \\text{U}, \\text{Np}, \\text{Cm}, \\text{Lr}$ each have $6d^1$",
    distractors: [
      "Low enthalpy of atomization & paramagnetism; $\\text{Th}$ has $5f^1 6d^1 7s^2$, while $\\text{Pu}, \\text{Am}, \\text{Bk}$ have $6d^1$",
      "Wide range of oxidation states & insolubility; only $\\text{Ac}, \\text{Cm}, \\text{Lr}$ have $6d^1$ and $\\text{Th}$ has $5f^2 7s^2$",
      "Radioactivity & fixed $+3$ state; $\\text{Cm}$ has $5f^8 7s^2$ and $\\text{Th}$ has $6d^2 7s^2$",
    ],
    explanationNote:
      "Actinoid chemistry is complicated by (1) a wide range of oxidation states (due to comparable energies of $5f, 6d, 7s$) and (2) radioactivity, especially for transuranium elements ($Z > 92\\text{ U}$). In ground configs: $\\text{Th}(90)$ uniquely puts both outer valence electrons in $6d$ ($5f^0 6d^2 7s^2$); $\\text{Pa}(5f^2), \\text{U}(5f^3), \\text{Np}(5f^4), \\text{Cm}(5f^7), \\text{Lr}(5f^{14})$ plus $\\text{Ac}(5f^0)$ have $6d^1 7s^2$; whereas $\\text{Pu}(5f^6), \\text{Am}(5f^7), \\text{Bk}(5f^9)$ lack $6d$ electrons.",
    trapNote:
      "Never write $\\text{Th}(90)$ as $5f^1 6d^1 7s^2$ or $5f^2 7s^2$: Thorium has **zero** $5f$ electrons ($[\\text{Rn}]6d^2 7s^2$)! And $\\text{Cm}(96)$ mirrors $\\text{Gd}$ with $5f^7 6d^1 7s^2$.",
    difficulty: "Tricky",
  },
  {
    id: "ioc-ch2-28",
    chapter: CHAPTER,
    topic: "Actinoids: Config & Oxidation States",
    pageRef: "Slide 38, 39 (PYQ 2019)",
    title: "Highest Oxidation States of Uranium & Plutonium",
    question:
      "According to the actinoid oxidation state table, what are the **highest possible oxidation states** shown by **Uranium ($\\text{U}$)** and **Plutonium ($\\text{Pu}$)**, respectively?",
    trendSummary:
      "$\\text{Ac}(+3), \\text{Th}(+4), \\text{Pa}(+5), \\mathbf{\\text{U}(+6)}, \\mathbf{\\text{Np}(+7)}, \\mathbf{\\text{Pu}(+7)}, \\text{Am}(+6), \\text{Cm}(+4), \\text{Bk}(+4)$.",
    correctOption: "$+6$ and $+7$",
    distractors: ["$+6$ and $+4$", "$+7$ and $+6$", "$+4$ and $+6$"],
    explanationNote:
      "The maximum oxidation state rises by $+1$ per element from $\\text{Ac}$ ($+3$) to $\\text{Th}$ ($+4$) to $\\text{Pa}$ ($+5$) to $\\text{U}$ (**$+6$**), peaks at **$+7$** for both $\\text{Np}$ and **$\\text{Pu}$**, then falls back through $\\text{Am}$ ($+6$), $\\text{Cm}/\\text{Bk}$ ($+4$), and $+3$ thereafter.",
    trapNote:
      "Swapped-order trap: $\\text{U}$ tops out at $+6$, whereas $\\text{Np}$ and $\\text{Pu}$ reach $+7$ (so '7 and 6' is the exact reverse trap).",
    difficulty: "JEE PYQ",
  },
  {
    id: "ioc-ch2-29",
    chapter: CHAPTER,
    topic: "Actinoids: Config & Oxidation States",
    pageRef: "Slide 38, 40 (PYQ 2019)",
    title: "Maximum Number of Oxidation States in Actinoids",
    question:
      "Which pair of actinoids shows the **maximum number of possible oxidation states** ($+3, +4, +5, +6, +7$), and which actinoid in the table notably **does NOT show $+3$**?",
    trendSummary:
      "$\\text{Np}$ and $\\text{Pu}$ each show all five OS ($+3, +4, +5, +6, +7$); common OS is $+3$ across actinoids except **$\\text{Th}$** (only $+4$).",
    correctOption:
      "$\\text{Neptunium (Np)}$ and $\\text{Plutonium (Pu)}$ ($5$ states); $\\text{Thorium (Th)}$ lacks $+3$",
    distractors: [
      "$\\text{Uranium (U)}$ and $\\text{Neptunium (Np)}$ ($5$ states); $\\text{Actinium (Ac)}$ lacks $+3$",
      "$\\text{Berkelium (Bk)}$ and $\\text{Californium (Cf)}$ ($5$ states); $\\text{Thorium (Th)}$ lacks $+3$",
      "$\\text{Nobelium (No)}$ and $\\text{Lawrencium (Lr)}$ ($5$ states); $\\text{Protactinium (Pa)}$ lacks $+3$",
    ],
    explanationNote:
      "$\\text{Np}$ ($93$) and $\\text{Pu}$ ($94$) exhibit every oxidation state from $+3$ up to $+7$ ($+3, +4, +5, +6, +7$). Even though $+3$ is the common oxidation state across actinoids ($\text{Ac}, \\text{Pa}\\text{–}\\text{Lr}$), $\\text{Th}$ ($90$) exhibits $+4$ only.",
    trapNote:
      "Don't pick $\\text{U}$ ($+3$ to $+6$, only 4 states) over $\\text{Np}$ and $\\text{Pu}$ ($+3$ to $+7$, all 5 states).",
    difficulty: "JEE PYQ",
  },
  {
    id: "ioc-ch2-30",
    chapter: CHAPTER,
    topic: "3d Series: Oxidation States & Physical Trends",
    pageRef: "Slide 5, 6 (Group 6 MP & Atomization)",
    title: "Group 6 Melting Point Trend & Manganese/Zinc Dip",
    question:
      "Why do $\\text{Mn}$ ($Z=25$) and $\\text{Zn}$ ($Z=30$) show abnormally **low melting points and low enthalpies of atomization** in the $3d$ series, and how does melting point change down Group 6 ($\\text{Cr}, \\text{Mo}, \\text{W}$)?",
    trendSummary:
      "$\\text{Mn}$ ($3d^5 4s^2$) holds $d^5$ electrons tightly (weak metallic bonding) & $\\text{Zn}$ ($3d^{10} 4s^2$) has $0$ unpaired $e^-$; Group 6 MP increases $\\text{Cr} < \\text{Mo} < \\text{W}$.",
    correctOption:
      "Both $\\text{Mn}$ ($3d^5$ stable subshell) and $\\text{Zn}$ ($3d^{10}$, $0$ unpaired $e^-$) have weak interatomic metallic bonding; Group 6 MP increases as $\\text{Cr} < \\text{Mo} < \\text{W}$",
    distractors: [
      "$\\text{Mn}$ and $\\text{Zn}$ have high atomic radii reducing lattice energy; Group 6 MP decreases as $\\text{Cr} > \\text{Mo} > \\text{W}$",
      "Both $\\text{Mn}$ ($3d^5$) and $\\text{Zn}$ ($3d^{10}$) have maximum unpaired electrons causing crystal repulsion; Group 6 MP increases $\\text{Cr} < \\text{Mo} < \\text{W}$",
      "Only $\\text{Zn}$ has weak metallic bonding while $\\text{Mn}$ actually peaks above $\\text{Cr}$; Group 6 MP peaks at $\\text{Mo}$",
    ],
    explanationNote:
      "Enthalpy of atomization and melting point rise with the number of valence electrons available for metallic bonding, peaking at $\\text{V}/\\text{Cr}$. At $\\text{Mn}$ ($3d^5 4s^2$), the symmetric half-filled $3d^5$ subshell localizes electrons so metallic bonding dips; at $\\text{Zn}$ ($3d^{10} 4s^2$), $3d$ is completely filled and participates weakly. Down Group 6, stronger $4d/5d$ overlap makes $\\text{Cr} < \\text{Mo} < \\text{W}$ in melting point.",
    trapNote:
      "Always pair $\\text{Mn}$ AND $\\text{Zn}$ as the two $3d$ anomalies with unusually low MP and enthalpy of atomization!",
    difficulty: "Trap",
  },
];

export const CH2_DF_BLOCK_QUESTIONS: InorganicQuestionItem[] = RAW_CH2_QUESTIONS.map(
  (q, index) => ({
    ...q,
    starred: false,
    timesSeen: 0,
    timesCorrect: 0,
    correctStreak: 0,
    mistakeCount: 0,
    inMistakeVault: false,
    createdAt: BASE_TIME + 100000 + index * 1000,
    isDefaultSample: true,
  }),
);
