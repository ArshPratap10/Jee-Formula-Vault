import rawPchemFormulas from "@/lib/pchemFormulas.json";
import type { FormulaItem } from "@/lib/types";

export const PHYSICAL_CHEM_SEED_VERSION = "pchem-v4-complete";

export interface PhysicalChemChapterMeta {
  chapter: string;
  classLevel: "11th" | "12th";
  subtitle: string;
}

export const PHYSICAL_CHEM_CHAPTERS: PhysicalChemChapterMeta[] = [
  {
    chapter: "Atomic Structure",
    classLevel: "11th",
    subtitle: "Bohr model, quantum numbers, de Broglie, Heisenberg & photoelectric graphs",
  },
  {
    chapter: "Mole Concept",
    classLevel: "11th",
    subtitle: "Stoichiometry, limiting reagent, concentration terms, equivalence & eudiometry",
  },
  {
    chapter: "Chemical Thermodynamics",
    classLevel: "11th",
    subtitle: "First & Second law, P-V/V-T work, enthalpy, entropy, Gibbs & Hess's law",
  },
  {
    chapter: "Chemical Equilibrium",
    classLevel: "11th",
    subtitle: "Kp/Kc relations, degree of dissociation, ln K vs 1/T & Le Chatelier shifts",
  },
  {
    chapter: "Ionic Equilibrium",
    classLevel: "11th",
    subtitle: "pH, salt hydrolysis, Henderson buffer, indicators & solubility product Ksp",
  },
  {
    chapter: "Electrochemistry",
    classLevel: "12th",
    subtitle: "Nernst equation, ΔG° vs E°cell, conductance, Kohlrausch graph & Faraday laws",
  },
  {
    chapter: "Solutions",
    classLevel: "12th",
    subtitle: "Raoult's law P-x graphs, azeotropes, colligative properties & van't Hoff i",
  },
  {
    chapter: "Chemical Kinetics",
    classLevel: "12th",
    subtitle: "0/1st/nth order rate & t1/2, Arrhenius ln k vs 1/T & parallel/sequential paths",
  },
];

export const PHYSICAL_CHEM_CHAPTER_ORDER: string[] = PHYSICAL_CHEM_CHAPTERS.map(
  (c) => c.chapter
);

export const PHYSICAL_CHEM_FORMULAS: FormulaItem[] =
  rawPchemFormulas as unknown as FormulaItem[];
