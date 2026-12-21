"use client";

import React, { useEffect, useState } from "react";
import { Calculator, X } from "lucide-react";
import { MathFormula, RichMathText } from "@/components/MathFormula";

interface ConstantsDrawerProps {
  open: boolean;
  onClose: () => void;
}

type DrawerTab = "constants" | "logs" | "conversions";

const CONSTANTS_LIST: Array<{ name: string; value: string; note: string }> = [
  {
    name: "Universal Gas Constant $R$",
    value: "8.314\\;\\text{J mol}^{-1}\\text{K}^{-1} \\approx \\frac{25}{3}",
    note: "$0.0821\\;\\text{L}\\cdot\\text{atm mol}^{-1}\\text{K}^{-1} \\approx \\frac{1}{12}$ | $0.08314\\;\\text{L}\\cdot\\text{bar}$ | $1.987 \\approx 2\\;\\text{cal}$",
  },
  {
    name: "Faraday Constant $F$",
    value: "96500\\;\\text{C mol}^{-1}\\;(e^-)",
    note: "Exact: $96487\\;\\text{C mol}^{-1}$; charge on 1 mole of electrons.",
  },
  {
    name: "Nernst Factor ($298\\;\\text{K}$)",
    value: "\\frac{2.303 RT}{F} = 0.0591\\;\\text{V} \\approx 0.059\\;\\text{V}",
    note: "Also $\\frac{RT}{F} \\approx 0.0257\\;\\text{V}$ at $298\\;\\text{K}$.",
  },
  {
    name: "Planck Constant $\\times$ Speed $hc$",
    value: "hc \\approx 1240\\;\\text{eV}\\cdot\\text{nm} = 12400\\;\\text{eV}\\cdot\\text{\\AA}",
    note: "$h = 6.626\\times 10^{-34}\\;\\text{J}\\cdot\\text{s}$, $c = 3\\times 10^{8}\\;\\text{m/s}$, $h/2\\pi \\approx 1.055\\times 10^{-34}$",
  },
  {
    name: "Rydberg & Bohr Atom ($\\text{H}$)",
    value: "R_H = 1.097\\times 10^{7}\\;\\text{m}^{-1},\\quad \\frac{1}{R_H} \\approx 911.6\\;\\text{\\AA}",
    note: "$a_0 = 0.529\\;\\text{\\AA}$, $E_1 = -13.6\\;\\text{eV/atom}$, $v_1 = 2.18\\times 10^{6}\\;\\text{m/s}$",
  },
  {
    name: "Avogadro & Boltzmann",
    value: "N_A = 6.022\\times 10^{23}\\;\\text{mol}^{-1},\\quad k_B = 1.38\\times 10^{-23}\\;\\text{J K}^{-1}",
    note: "$R = N_A \\cdot k_B$; $1\\;\\text{amu} \\approx 1.66\\times 10^{-24}\\;\\text{g} \\approx 931.5\\;\\text{MeV}$",
  },
  {
    name: "Ionic Product $K_w$ ($25^\\circ\\text{C}$)",
    value: "K_w = 10^{-14}\\;(\\text{p}K_w = 14)",
    note: "Endothermic auto-ionization: $K_w$ increases with temperature ($\\text{pH}_{\\text{neutral}} < 7$ when $T > 25^\\circ\\text{C}$).",
  },
  {
    name: "Electron Charge & Mass",
    value: "e = 1.6\\times 10^{-19}\\;\\text{C},\\quad m_e = 9.1\\times 10^{-31}\\;\\text{kg}",
    note: "$\\frac{1}{4\\pi\\varepsilon_0} = 9\\times 10^{9}\\;\\text{N m}^2\\text{C}^{-2}$, $\\varepsilon_0 = 8.854\\times 10^{-12}\\;\\text{C}^2\\text{N}^{-1}\\text{m}^{-2}$",
  },
];

const LOGS_AND_ROOTS: Array<{ expr: string; val: string }> = [
  { expr: "\\log_{10} 2", val: "0.3010" },
  { expr: "\\log_{10} 3", val: "0.4771" },
  { expr: "\\log_{10} 5", val: "0.6990" },
  { expr: "\\log_{10} 7", val: "0.8451" },
  { expr: "\\log_{10} 11", val: "1.0414" },
  { expr: "\\ln 2 = 2.303\\log 2", val: "0.693" },
  { expr: "\\ln 3", val: "1.0986" },
  { expr: "\\ln 10", val: "2.3026" },
  { expr: "\\sqrt{2}", val: "1.414" },
  { expr: "\\sqrt{3}", val: "1.732" },
  { expr: "\\sqrt{5}", val: "2.236" },
  { expr: "\\sqrt{10}", val: "3.162" },
];

const CONVERSIONS_LIST: Array<{ from: string; to: string }> = [
  { from: "1\\;\\text{L}\\cdot\\text{atm}", to: "101.3\\;\\text{J} \\approx 24.2\\;\\text{cal}" },
  { from: "1\\;\\text{L}\\cdot\\text{bar}", to: "100\\;\\text{J}" },
  { from: "1\\;\\text{cal}", to: "4.184\\;\\text{J} \\approx 4.2\\;\\text{J}" },
  { from: "1\\;\\text{atm}", to: "1.01325\\;\\text{bar} = 760\\;\\text{torr/mmHg} = 1.013\\times 10^5\\;\\text{Pa}" },
  { from: "1\\;\\text{eV/atom}", to: "96.485\\;\\text{kJ mol}^{-1} \\approx 23.06\\;\\text{kcal mol}^{-1}" },
  { from: "\\text{STP (IUPAC)}", to: "273.15\\;\\text{K},\\;1\\;\\text{bar} \\Rightarrow V_m = 22.7\\;\\text{L mol}^{-1}" },
  { from: "\\text{NTP / Old STP}", to: "273.15\\;\\text{K},\\;1\\;\\text{atm} \\Rightarrow V_m = 22.4\\;\\text{L mol}^{-1}" },
  { from: "1\\;\\text{\\AA} = 10^{-10}\\;\\text{m}", to: "1\\;\\text{nm} = 10\\;\\text{\\AA} = 1000\\;\\text{pm}" },
];

export function ConstantsDrawer({ open, onClose }: ConstantsDrawerProps) {
  const [tab, setTab] = useState<DrawerTab>("constants");

  useEffect(() => {
    if (!open) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="JEE Physical Constants and Logs"
    >
      <div
        className="flex h-full w-full max-w-md flex-col border-l border-white/[0.1] bg-[#0f0f12] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-white/[0.08] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-amber-400/35 bg-amber-400/10 text-[#e2a93b]">
              <Calculator className="h-4 w-4" />
            </div>
            <div>
              <h2 className="font-[family-name:var(--font-serif)] text-lg font-medium text-[#f4f4f0]">
                Exam Constants &amp; Logs
              </h2>
              <p className="text-[11px] text-zinc-500">
                Quick JEE Main reference sheet &bull; Esc to close
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close constants drawer"
            className="rounded-lg border border-white/[0.08] bg-[#16161a] p-1.5 text-zinc-400 transition-colors hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex gap-1 border-b border-white/[0.08] px-5 py-2.5">
          {(
            [
              { id: "constants", label: "Constants" },
              { id: "logs", label: "Logs & Roots" },
              { id: "conversions", label: "Units & STP" },
            ] as Array<{ id: DrawerTab; label: string }>
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                tab === t.id
                  ? "bg-[#f4f1ea] font-semibold text-[#09090b]"
                  : "text-zinc-400 hover:bg-white/[0.05] hover:text-zinc-100"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {tab === "constants" && (
            <div className="space-y-3">
              {CONSTANTS_LIST.map((item) => (
                <div
                  key={item.name}
                  className="rounded-xl border border-white/[0.08] bg-[#141418] p-3.5"
                >
                  <div className="text-xs font-medium text-zinc-300">
                    <RichMathText text={item.name} />
                  </div>
                  <div className="mt-1.5 overflow-x-auto text-sm text-[#e2a93b]">
                    <MathFormula latex={item.value} />
                  </div>
                  <div className="mt-1.5 text-[11px] leading-relaxed text-zinc-400">
                    <RichMathText text={item.note} />
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === "logs" && (
            <div className="grid grid-cols-2 gap-2.5">
              {LOGS_AND_ROOTS.map((row) => (
                <div
                  key={row.expr}
                  className="flex items-center justify-between rounded-xl border border-white/[0.08] bg-[#141418] px-3.5 py-2.5"
                >
                  <span className="text-xs text-zinc-300">
                    <MathFormula latex={row.expr} />
                  </span>
                  <span className="font-[family-name:var(--font-jetbrains)] text-xs font-semibold text-[#e2a93b] tabular-nums">
                    {row.val}
                  </span>
                </div>
              ))}
            </div>
          )}

          {tab === "conversions" && (
            <div className="space-y-2.5">
              {CONVERSIONS_LIST.map((item) => (
                <div
                  key={item.from}
                  className="rounded-xl border border-white/[0.08] bg-[#141418] px-3.5 py-3"
                >
                  <div className="text-xs text-zinc-400">
                    <MathFormula latex={item.from} />
                  </div>
                  <div className="mt-1 overflow-x-auto text-sm text-emerald-300">
                    <MathFormula latex={item.to} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
