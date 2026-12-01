import rawEdunitiFormulas from "@/lib/edunitiFormulas.json";
import type { FormulaItem } from "@/lib/types";

export const SAMPLE_SEED_VERSION = "eduniti-complete-v2";

export const CHAPTER_ORDER: string[] = [
  "Units, Errors & Vectors",
  "Kinematics",
  "Laws of Motion & Friction",
  "Work, Energy & Power",
  "Circular Motion",
  "Center of Mass & Collision",
  "Rotational Motion",
  "Gravitation",
  "Properties of Solids",
  "Fluid Mechanics",
  "Simple Harmonic Motion",
  "Thermal Properties & Heat Transfer",
  "KTG & Thermodynamics",
  "Wave Motion & Sound",
  "Electrostatics",
  "Capacitors",
  "Current Electricity",
  "Moving Charges & Magnetism",
  "Magnetism & Matter",
  "Electromagnetic Induction",
  "Alternating Current",
  "Ray Optics",
  "Wave Optics & EM Waves",
  "Semiconductors",
  "Communication Systems",
  "Modern Physics",
];

export const SAMPLE_FORMULAS: FormulaItem[] =
  rawEdunitiFormulas as unknown as FormulaItem[];
