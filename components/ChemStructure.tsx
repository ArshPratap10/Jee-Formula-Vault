"use client";

import React from "react";

interface ChemStructureProps {
  id: string;
  compact?: boolean;
  className?: string;
}

const STROKE = "#e4e4e7";
const ACCENT = "#e2a93b";
const TEXT = "#f4f4f0";
const MUTED = "#a1a1aa";
const PLUS = "#fbbf24";
const HETERO_O = "#38bdf8";
const HETERO_N = "#c084fc";
const HETERO_HAL = "#34d399";

/** Renders chemical strings like CH3, NO2, OCH3 with clean SVG tspan subscripts */
function ChemLabel({
  x,
  y,
  label,
  color = TEXT,
  anchor = "middle",
  fontSize = 11,
}: {
  x: number;
  y: number;
  label: string;
  color?: string;
  anchor?: "start" | "middle" | "end";
  fontSize?: number;
}) {
  const tokens = label.split(/(\d+)/g).filter(Boolean);
  return (
    <text
      x={x}
      y={y}
      fill={color}
      fontSize={fontSize}
      fontWeight="600"
      fontFamily="ui-sans-serif, system-ui, -apple-system, sans-serif"
      textAnchor={anchor}
      dominantBaseline="central"
    >
      {tokens.map((tok, i) =>
        /^\d+$/.test(tok) && i > 0 ? (
          <tspan key={i} dy="3" fontSize={fontSize * 0.74}>
            {tok}
          </tspan>
        ) : (
          <tspan key={i} dy={i > 0 && /^\d+$/.test(tokens[i - 1]) ? "-3" : "0"}>
            {tok}
          </tspan>
        )
      )}
    </text>
  );
}

/** Regular polygon vertices starting at startAngleDeg (default -90 = top) */
function getPolygonVertices(
  cx: number,
  cy: number,
  sides: number,
  r: number,
  startAngleDeg = -90
): Array<[number, number]> {
  const pts: Array<[number, number]> = [];
  for (let i = 0; i < sides; i++) {
    const rad = ((startAngleDeg + i * (360 / sides)) * Math.PI) / 180;
    pts.push([cx + r * Math.cos(rad), cy + r * Math.sin(rad)]);
  }
  return pts;
}

function PolygonRing({
  cx,
  cy,
  sides,
  r = 24,
  startAngleDeg = -90,
  aromaticCircle = false,
  doubleBonds,
  stroke = STROKE,
}: {
  cx: number;
  cy: number;
  sides: number;
  r?: number;
  startAngleDeg?: number;
  aromaticCircle?: boolean;
  doubleBonds?: Array<[number, number]>;
  stroke?: string;
}) {
  const pts = getPolygonVertices(cx, cy, sides, r, startAngleDeg);
  return (
    <g>
      <polygon
        points={pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ")}
        fill="none"
        stroke={stroke}
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      {aromaticCircle && (
        <circle
          cx={cx}
          cy={cy}
          r={r * 0.54}
          fill="none"
          stroke={stroke}
          strokeWidth="1.35"
          opacity="0.88"
        />
      )}
      {doubleBonds?.map(([a, b], idx) => {
        const [x1, y1] = pts[a];
        const [x2, y2] = pts[b];
        const mx1 = x1 + (cx - x1) * 0.22;
        const my1 = y1 + (cy - y1) * 0.22;
        const mx2 = x2 + (cx - x2) * 0.22;
        const my2 = y2 + (cy - y2) * 0.22;
        return (
          <line
            key={idx}
            x1={mx1.toFixed(1)}
            y1={my1.toFixed(1)}
            x2={mx2.toFixed(1)}
            y2={my2.toFixed(1)}
            stroke={ACCENT}
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        );
      })}
    </g>
  );
}

/** Draws a substituent bond outward from (x1,y1) at angleDeg with guaranteed label clearance */
function OutBond({
  x1,
  y1,
  angleDeg,
  len = 22,
  label,
  color = TEXT,
  doubleBond = false,
  bondStroke = STROKE,
}: {
  x1: number;
  y1: number;
  angleDeg: number;
  len?: number;
  label?: string;
  color?: string;
  doubleBond?: boolean;
  bondStroke?: string;
}) {
  const rad = (angleDeg * Math.PI) / 180;
  const ux = Math.cos(rad);
  const uy = Math.sin(rad);

  const lineEndDist = label ? len - 4 : len;
  const x2 = x1 + ux * lineEndDist;
  const y2 = y1 + uy * lineEndDist;

  const labelDist = len + (Math.abs(ux) > 0.35 ? 5 : 4);
  const lx = x1 + ux * labelDist;
  const ly = y1 + uy * labelDist;

  let anchor: "start" | "middle" | "end" = "middle";
  if (ux > 0.3) anchor = "start";
  else if (ux < -0.3) anchor = "end";

  const nx = -uy * 2.1;
  const ny = ux * 2.1;

  return (
    <g>
      {doubleBond ? (
        <>
          <line
            x1={(x1 + nx).toFixed(1)}
            y1={(y1 + ny).toFixed(1)}
            x2={(x2 + nx).toFixed(1)}
            y2={(y2 + ny).toFixed(1)}
            stroke={ACCENT}
            strokeWidth="1.65"
            strokeLinecap="round"
          />
          <line
            x1={(x1 - nx).toFixed(1)}
            y1={(y1 - ny).toFixed(1)}
            x2={(x2 - nx).toFixed(1)}
            y2={(y2 - ny).toFixed(1)}
            stroke={ACCENT}
            strokeWidth="1.65"
            strokeLinecap="round"
          />
        </>
      ) : (
        <line
          x1={x1.toFixed(1)}
          y1={y1.toFixed(1)}
          x2={x2.toFixed(1)}
          y2={y2.toFixed(1)}
          stroke={bondStroke}
          strokeWidth="1.75"
          strokeLinecap="round"
        />
      )}
      {label && (
        <ChemLabel
          x={lx}
          y={ly}
          label={label}
          color={color}
          anchor={anchor}
        />
      )}
    </g>
  );
}

function Wedge({
  x1,
  y1,
  x2,
  y2,
}: {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const nx = (-dy / len) * 3.8;
  const ny = (dx / len) * 3.8;
  const d = `M ${x1} ${y1} L ${(x2 + nx).toFixed(1)} ${(y2 + ny).toFixed(
    1
  )} L ${(x2 - nx).toFixed(1)} ${(y2 - ny).toFixed(1)} Z`;
  return <path d={d} fill={ACCENT} />;
}

function Dash({
  x1,
  y1,
  x2,
  y2,
}: {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}) {
  const steps = 5;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  return (
    <g>
      {Array.from({ length: steps }).map((_, i) => {
        const t = (i + 1) / steps;
        const px = x1 + dx * t;
        const py = y1 + dy * t;
        const w = 1.2 + t * 2.5;
        return (
          <line
            key={i}
            x1={(px - nx * w).toFixed(1)}
            y1={(py - ny * w).toFixed(1)}
            x2={(px + nx * w).toFixed(1)}
            y2={(py + ny * w).toFixed(1)}
            stroke={STROKE}
            strokeWidth="1.4"
          />
        );
      })}
    </g>
  );
}

function PlusBadge({ cx, cy }: { cx: number; cy: number }) {
  return (
    <g>
      <circle cx={cx} cy={cy} r="6.5" fill="none" stroke={PLUS} strokeWidth="1.25" />
      <text
        x={cx}
        y={cy + 0.5}
        fill={PLUS}
        fontSize="10"
        fontWeight="700"
        textAnchor="middle"
        dominantBaseline="central"
      >
        +
      </text>
    </g>
  );
}

function FischerTwoCenter({
  top,
  bottom,
  l1,
  r1,
  l2,
  r2,
  l1Color = TEXT,
  r1Color = TEXT,
  l2Color = TEXT,
  r2Color = TEXT,
  caption,
}: {
  top: string;
  bottom: string;
  l1: string;
  r1: string;
  l2: string;
  r2: string;
  l1Color?: string;
  r1Color?: string;
  l2Color?: string;
  r2Color?: string;
  caption?: string;
}) {
  return (
    <svg viewBox="0 0 185 122" className="h-full w-full">
      <ChemLabel x={82} y={16} label={top} color={TEXT} anchor="middle" />
      <line x1="82" y1="26" x2="82" y2="94" stroke={STROKE} strokeWidth="1.8" />
      <line x1="50" y1="45" x2="114" y2="45" stroke={STROKE} strokeWidth="1.8" />
      <line x1="50" y1="75" x2="114" y2="75" stroke={STROKE} strokeWidth="1.8" />
      <ChemLabel x={44} y={45} label={l1} color={l1Color} anchor="end" />
      <ChemLabel x={120} y={45} label={r1} color={r1Color} anchor="start" />
      <ChemLabel x={44} y={75} label={l2} color={l2Color} anchor="end" />
      <ChemLabel x={120} y={75} label={r2} color={r2Color} anchor="start" />
      <ChemLabel x={82} y={106} label={bottom} color={TEXT} anchor="middle" />
      {caption && (
        <text
          x="160"
          y="60"
          fill={MUTED}
          fontSize="10"
          textAnchor="middle"
          dominantBaseline="central"
        >
          {caption}
        </text>
      )}
    </svg>
  );
}

function renderStructureSvg(id: string): React.ReactNode {
  switch (id) {
    // ── Slide 1: Ph-Cl + aq. AgNO3 ──
    case "q-ph-cl-agno3":
      return (
        <svg viewBox="0 0 245 100" className="h-full w-full">
          <PolygonRing cx={46} cy={52} sides={6} r={23} aromaticCircle />
          <OutBond x1={66} y1={41} angleDeg={-25} len={19} label="Cl" color={HETERO_HAL} />
          <text x="114" y="52" fill={MUTED} fontSize="11" fontWeight="600" textAnchor="middle" dominantBaseline="central">
            + aq. AgNO₃
          </text>
          <line x1="158" y1="52" x2="196" y2="52" stroke={STROKE} strokeWidth="1.7" />
          <line x1="172" y1="44" x2="182" y2="60" stroke="#fb7185" strokeWidth="2" />
          <line x1="182" y1="44" x2="172" y2="60" stroke="#fb7185" strokeWidth="2" />
          <text x="220" y="52" fill="#fb7185" fontSize="10.5" fontWeight="600" textAnchor="middle" dominantBaseline="central">
            AgCl↓
          </text>
        </svg>
      );

    // ── Slide 1: Ring expansion of 1-hydroxy-1-(CH2+)cyclohexane ──
    case "q-ring-exp-oh-ch2plus": {
      const pts = getPolygonVertices(76, 62, 6, 24);
      const [vx, vy] = pts[0];
      return (
        <svg viewBox="0 0 190 104" className="h-full w-full">
          <PolygonRing cx={76} cy={62} sides={6} r={24} />
          <OutBond x1={vx} y1={vy} angleDeg={-135} len={21} label="OH" color={HETERO_O} />
          <OutBond x1={vx} y1={vy} angleDeg={-35} len={23} label="CH2" color={TEXT} />
          <PlusBadge cx={125} cy={17} />
        </svg>
      );
    }

    case "opt-cycloheptanone": {
      const pts = getPolygonVertices(80, 58, 7, 24);
      const [vx, vy] = pts[0];
      return (
        <svg viewBox="0 0 160 100" className="h-full w-full">
          <PolygonRing cx={80} cy={58} sides={7} r={24} />
          <OutBond x1={vx} y1={vy} angleDeg={-90} len={20} label="O" color={HETERO_O} doubleBond />
        </svg>
      );
    }

    case "opt-2methylcyclohexanone": {
      const pts = getPolygonVertices(72, 58, 6, 24);
      return (
        <svg viewBox="0 0 160 100" className="h-full w-full">
          <PolygonRing cx={72} cy={58} sides={6} r={24} />
          <OutBond x1={pts[0][0]} y1={pts[0][1]} angleDeg={-90} len={19} label="O" color={HETERO_O} doubleBond />
          <OutBond x1={pts[1][0]} y1={pts[1][1]} angleDeg={-25} len={20} label="CH3" color={TEXT} />
        </svg>
      );
    }

    case "opt-cyclohexane-ch2oh": {
      const pts = getPolygonVertices(70, 62, 6, 24);
      const [vx, vy] = pts[0];
      return (
        <svg viewBox="0 0 175 102" className="h-full w-full">
          <PolygonRing cx={70} cy={62} sides={6} r={24} />
          <OutBond x1={vx} y1={vy} angleDeg={-135} len={20} label="OH" color={HETERO_O} />
          <OutBond x1={vx} y1={vy} angleDeg={-35} len={22} label="CH2OH" color={HETERO_O} />
        </svg>
      );
    }

    case "opt-cycloheptenol": {
      const pts = getPolygonVertices(80, 58, 7, 24);
      return (
        <svg viewBox="0 0 160 100" className="h-full w-full">
          <PolygonRing cx={80} cy={58} sides={7} r={24} doubleBonds={[[0, 1]]} />
          <OutBond x1={pts[0][0]} y1={pts[0][1]} angleDeg={-110} len={19} label="OH" color={HETERO_O} />
        </svg>
      );
    }

    // ── Slide 2: Prochiral carbocation + OH- ──
    case "q-prochiral-cplus":
      return (
        <svg viewBox="0 0 220 98" className="h-full w-full">
          <polyline
            points="38,62 76,40 114,62 150,40 184,62"
            fill="none"
            stroke={STROKE}
            strokeWidth="1.9"
            strokeLinejoin="round"
          />
          <OutBond x1={76} y1={40} angleDeg={-90} len={20} label="CH3" color={TEXT} />
          <PlusBadge cx={97} cy={26} />
          <ChemLabel x={30} y={64} label="H3C" color={MUTED} anchor="end" fontSize={9.5} />
          <ChemLabel x={190} y={64} label="CH3" color={MUTED} anchor="start" fontSize={9.5} />
        </svg>
      );

    case "opt-racemic-oh-pair":
      return (
        <svg viewBox="0 0 235 94" className="h-full w-full">
          <polyline points="20,58 48,42 76,58 100,42" fill="none" stroke={STROKE} strokeWidth="1.7" />
          <Wedge x1={48} y1={42} x2={48} y2={21} />
          <ChemLabel x={48} y={12} label="OH" color={HETERO_O} fontSize={10} />
          <text x="117" y="50" fill={ACCENT} fontSize="12" fontWeight="700" textAnchor="middle" dominantBaseline="central">
            +
          </text>
          <polyline points="134,58 162,42 190,58 214,42" fill="none" stroke={STROKE} strokeWidth="1.7" />
          <Dash x1={162} y1={42} x2={162} y2={21} />
          <ChemLabel x={162} y={12} label="OH" color={HETERO_O} fontSize={10} />
        </svg>
      );

    case "opt-single-wedge-oh":
      return (
        <svg viewBox="0 0 165 92" className="h-full w-full">
          <polyline points="28,58 62,40 98,58 132,40" fill="none" stroke={STROKE} strokeWidth="1.8" />
          <Wedge x1={62} y1={40} x2={62} y2={19} />
          <ChemLabel x={62} y={11} label="OH" color={HETERO_O} fontSize={10.5} />
        </svg>
      );

    case "opt-single-dash-oh":
      return (
        <svg viewBox="0 0 165 92" className="h-full w-full">
          <polyline points="28,58 62,40 98,58 132,40" fill="none" stroke={STROKE} strokeWidth="1.8" />
          <Dash x1={62} y1={40} x2={62} y2={19} />
          <ChemLabel x={62} y={11} label="OH" color={HETERO_O} fontSize={10.5} />
        </svg>
      );

    // ── Slide 2: Wurtz 2,3-dichlorobutane ──
    case "q-wurtz-23-dichlorobutane":
      return (
        <svg viewBox="0 0 210 102" className="h-full w-full">
          <polyline
            points="40,56 78,36 116,56 154,36"
            fill="none"
            stroke={STROKE}
            strokeWidth="1.9"
            strokeLinejoin="round"
          />
          <OutBond x1={78} y1={36} angleDeg={-90} len={20} label="Cl" color={HETERO_HAL} />
          <OutBond x1={116} y1={56} angleDeg={90} len={20} label="Cl" color={HETERO_HAL} />
          <ChemLabel x={32} y={58} label="CH3" color={MUTED} anchor="end" fontSize={9.5} />
          <ChemLabel x={162} y={36} label="CH3" color={MUTED} anchor="start" fontSize={9.5} />
        </svg>
      );

    // ── Slide 3: 2-bromocyclopentane-1-carboxylic acid ──
    case "q-sodalime-2-br-cp-cooh": {
      const pts = getPolygonVertices(70, 52, 5, 24, -90);
      return (
        <svg viewBox="0 0 195 104" className="h-full w-full">
          <PolygonRing cx={70} cy={52} sides={5} r={24} startAngleDeg={-90} />
          <OutBond x1={pts[1][0]} y1={pts[1][1]} angleDeg={-20} len={22} label="COOH" color={HETERO_O} />
          <OutBond x1={pts[2][0]} y1={pts[2][1]} angleDeg={35} len={22} label="Br" color={HETERO_HAL} />
        </svg>
      );
    }

    case "opt-cyclopentene":
      return (
        <svg viewBox="0 0 140 90" className="h-full w-full">
          <PolygonRing cx={70} cy={46} sides={5} r={24} doubleBonds={[[1, 2]]} />
        </svg>
      );

    case "opt-bromocyclopentane": {
      const pts = getPolygonVertices(60, 48, 5, 24, -90);
      return (
        <svg viewBox="0 0 155 90" className="h-full w-full">
          <PolygonRing cx={60} cy={48} sides={5} r={24} />
          <OutBond x1={pts[1][0]} y1={pts[1][1]} angleDeg={-15} len={22} label="Br" color={HETERO_HAL} />
        </svg>
      );
    }

    case "opt-cyclopentadiene":
      return (
        <svg viewBox="0 0 140 90" className="h-full w-full">
          <PolygonRing cx={70} cy={46} sides={5} r={24} doubleBonds={[[1, 2], [3, 4]]} />
        </svg>
      );

    // ── Slide 4: Lindlar / Cis-Trans 2-butene & Fischer CSE/TST ──
    case "q-2butyne":
      return (
        <svg viewBox="0 0 210 72" className="h-full w-full">
          <ChemLabel x={34} y={36} label="CH3" anchor="end" />
          <line x1="42" y1="36" x2="78" y2="36" stroke={STROKE} strokeWidth="1.8" />
          <text x="86" y="36" fill={TEXT} fontSize="11.5" fontWeight="600" textAnchor="middle" dominantBaseline="central">C</text>
          <line x1="94" y1="31" x2="122" y2="31" stroke={ACCENT} strokeWidth="1.7" />
          <line x1="94" y1="36" x2="122" y2="36" stroke={ACCENT} strokeWidth="1.7" />
          <line x1="94" y1="41" x2="122" y2="41" stroke={ACCENT} strokeWidth="1.7" />
          <text x="130" y="36" fill={TEXT} fontSize="11.5" fontWeight="600" textAnchor="middle" dominantBaseline="central">C</text>
          <line x1="138" y1="36" x2="170" y2="36" stroke={STROKE} strokeWidth="1.8" />
          <ChemLabel x={176} y={36} label="CH3" anchor="start" />
        </svg>
      );

    case "opt-cis-2butene":
      return (
        <svg viewBox="0 0 180 86" className="h-full w-full">
          <polyline points="34,56 62,34 118,34 146,56" fill="none" stroke={STROKE} strokeWidth="1.9" strokeLinejoin="round" />
          <line x1="65" y1="39" x2="115" y2="39" stroke={ACCENT} strokeWidth="1.8" />
          <ChemLabel x={28} y={62} label="CH3" anchor="end" fontSize={9.5} />
          <ChemLabel x={152} y={62} label="CH3" anchor="start" fontSize={9.5} />
        </svg>
      );

    case "opt-trans-2butene":
      return (
        <svg viewBox="0 0 180 86" className="h-full w-full">
          <polyline points="34,60 62,42 118,42 146,22" fill="none" stroke={STROKE} strokeWidth="1.9" strokeLinejoin="round" />
          <line x1="65" y1="47" x2="115" y2="47" stroke={ACCENT} strokeWidth="1.8" />
          <ChemLabel x={28} y={64} label="CH3" anchor="end" fontSize={9.5} />
          <ChemLabel x={152} y={20} label="CH3" anchor="start" fontSize={9.5} />
        </svg>
      );

    case "opt-butane":
      return (
        <svg viewBox="0 0 180 76" className="h-full w-full">
          <polyline points="34,48 64,28 102,48 134,28" fill="none" stroke={STROKE} strokeWidth="1.9" strokeLinejoin="round" />
          <ChemLabel x={28} y={50} label="CH3" anchor="end" fontSize={9.5} />
          <ChemLabel x={140} y={28} label="CH3" anchor="start" fontSize={9.5} />
        </svg>
      );

    case "opt-fischer-erythro-d2":
      return <FischerTwoCenter top="CH3" bottom="CH3" l1="H" r1="D" l2="H" r2="D" r1Color={HETERO_O} r2Color={HETERO_O} caption="(Meso)" />;
    case "opt-fischer-threo-d2-rac":
      return <FischerTwoCenter top="CH3" bottom="CH3" l1="D" r1="H" l2="H" r2="D" l1Color={HETERO_O} r2Color={HETERO_O} caption="(±)" />;
    case "opt-fischer-erythro-d2-rac":
      return <FischerTwoCenter top="CH3" bottom="CH3" l1="H" r1="D" l2="H" r2="D" r1Color={HETERO_O} r2Color={HETERO_O} caption="(±)" />;
    case "opt-fischer-threo-d2-meso":
      return <FischerTwoCenter top="CH3" bottom="CH3" l1="D" r1="H" l2="H" r2="D" l1Color={HETERO_O} r2Color={HETERO_O} caption="(Meso)" />;
    case "opt-fischer-threo-br2-rac":
      return <FischerTwoCenter top="CH3" bottom="CH3" l1="Br" r1="H" l2="H" r2="Br" l1Color={HETERO_HAL} r2Color={HETERO_HAL} caption="(±)" />;
    case "opt-fischer-erythro-br2-meso":
      return <FischerTwoCenter top="CH3" bottom="CH3" l1="H" r1="Br" l2="H" r2="Br" r1Color={HETERO_HAL} r2Color={HETERO_HAL} caption="(Meso)" />;
    case "opt-fischer-threo-br2-meso":
      return <FischerTwoCenter top="CH3" bottom="CH3" l1="Br" r1="H" l2="H" r2="Br" l1Color={HETERO_HAL} r2Color={HETERO_HAL} caption="(Meso)" />;
    case "opt-fischer-erythro-br2-rac":
      return <FischerTwoCenter top="CH3" bottom="CH3" l1="H" r1="Br" l2="H" r2="Br" r1Color={HETERO_HAL} r2Color={HETERO_HAL} caption="(±)" />;

    // ── Slide 5: Optically inactive hydrogenation product ──
    case "q-opt-inactive-alkene":
      return (
        <svg viewBox="0 0 235 104" className="h-full w-full">
          <polyline points="26,38 56,58 96,38 134,58 170,38" fill="none" stroke={STROKE} strokeWidth="1.8" />
          <line x1="56" y1="58" x2="56" y2="84" stroke={STROKE} strokeWidth="1.8" />
          <line x1="96" y1="38" x2="96" y2="16" stroke={STROKE} strokeWidth="1.8" />
          <ChemLabel x={96} y={9} label="CH3" fontSize={9.5} />
          <line x1="134" y1="58" x2="134" y2="82" stroke={STROKE} strokeWidth="1.8" />
          <ChemLabel x={134} y={92} label="CH3" fontSize={9.5} />
          <line x1="168" y1="40" x2="194" y2="26" stroke={ACCENT} strokeWidth="1.7" />
          <line x1="172" y1="45" x2="198" y2="31" stroke={ACCENT} strokeWidth="1.7" />
          <ChemLabel x={202} y={24} label="CH2" anchor="start" fontSize={9.5} />
        </svg>
      );

    // ── Slide 5: Birch Reduction Anisole & Benzoic acid ──
    case "q-birch-anisole": {
      const pts = getPolygonVertices(80, 60, 6, 24);
      return (
        <svg viewBox="0 0 160 100" className="h-full w-full">
          <PolygonRing cx={80} cy={60} sides={6} r={24} aromaticCircle />
          <OutBond x1={pts[0][0]} y1={pts[0][1]} angleDeg={-90} len={20} label="OCH3" color={HETERO_O} />
        </svg>
      );
    }

    case "opt-1meo-14-diene": {
      const pts = getPolygonVertices(80, 60, 6, 24);
      return (
        <svg viewBox="0 0 160 100" className="h-full w-full">
          <PolygonRing cx={80} cy={60} sides={6} r={24} doubleBonds={[[0, 1], [3, 4]]} />
          <OutBond x1={pts[0][0]} y1={pts[0][1]} angleDeg={-90} len={20} label="OCH3" color={HETERO_O} />
        </svg>
      );
    }

    case "opt-3meo-14-diene": {
      const pts = getPolygonVertices(80, 60, 6, 24);
      return (
        <svg viewBox="0 0 160 100" className="h-full w-full">
          <PolygonRing cx={80} cy={60} sides={6} r={24} doubleBonds={[[1, 2], [4, 5]]} />
          <OutBond x1={pts[0][0]} y1={pts[0][1]} angleDeg={-90} len={20} label="OCH3" color={HETERO_O} />
        </svg>
      );
    }

    case "opt-1meo-13-diene": {
      const pts = getPolygonVertices(80, 60, 6, 24);
      return (
        <svg viewBox="0 0 160 100" className="h-full w-full">
          <PolygonRing cx={80} cy={60} sides={6} r={24} doubleBonds={[[0, 1], [2, 3]]} />
          <OutBond x1={pts[0][0]} y1={pts[0][1]} angleDeg={-90} len={20} label="OCH3" color={HETERO_O} />
        </svg>
      );
    }

    case "opt-5meo-13-diene": {
      const pts = getPolygonVertices(80, 60, 6, 24);
      return (
        <svg viewBox="0 0 160 100" className="h-full w-full">
          <PolygonRing cx={80} cy={60} sides={6} r={24} doubleBonds={[[2, 3], [4, 5]]} />
          <OutBond x1={pts[0][0]} y1={pts[0][1]} angleDeg={-90} len={20} label="OCH3" color={HETERO_O} />
        </svg>
      );
    }

    case "q-birch-benzoic": {
      const pts = getPolygonVertices(80, 60, 6, 24);
      return (
        <svg viewBox="0 0 160 100" className="h-full w-full">
          <PolygonRing cx={80} cy={60} sides={6} r={24} aromaticCircle />
          <OutBond x1={pts[0][0]} y1={pts[0][1]} angleDeg={-90} len={20} label="COOH" color={HETERO_O} />
        </svg>
      );
    }

    case "opt-cooh-25-diene": {
      const pts = getPolygonVertices(80, 60, 6, 24);
      return (
        <svg viewBox="0 0 160 100" className="h-full w-full">
          <PolygonRing cx={80} cy={60} sides={6} r={24} doubleBonds={[[1, 2], [4, 5]]} />
          <OutBond x1={pts[0][0]} y1={pts[0][1]} angleDeg={-90} len={20} label="COOH" color={HETERO_O} />
        </svg>
      );
    }

    case "opt-cooh-14-diene": {
      const pts = getPolygonVertices(80, 60, 6, 24);
      return (
        <svg viewBox="0 0 160 100" className="h-full w-full">
          <PolygonRing cx={80} cy={60} sides={6} r={24} doubleBonds={[[0, 1], [3, 4]]} />
          <OutBond x1={pts[0][0]} y1={pts[0][1]} angleDeg={-90} len={20} label="COOH" color={HETERO_O} />
        </svg>
      );
    }

    case "opt-cooh-13-diene": {
      const pts = getPolygonVertices(80, 60, 6, 24);
      return (
        <svg viewBox="0 0 160 100" className="h-full w-full">
          <PolygonRing cx={80} cy={60} sides={6} r={24} doubleBonds={[[0, 1], [2, 3]]} />
          <OutBond x1={pts[0][0]} y1={pts[0][1]} angleDeg={-90} len={20} label="COOH" color={HETERO_O} />
        </svg>
      );
    }

    case "opt-cooh-24-diene": {
      const pts = getPolygonVertices(80, 60, 6, 24);
      return (
        <svg viewBox="0 0 160 100" className="h-full w-full">
          <PolygonRing cx={80} cy={60} sides={6} r={24} doubleBonds={[[1, 2], [3, 4]]} />
          <OutBond x1={pts[0][0]} y1={pts[0][1]} angleDeg={-90} len={20} label="COOH" color={HETERO_O} />
        </svg>
      );
    }

    // ── Slide 6: 2,3-dimethylbutane & chlorocyclobutane ──
    case "q-photohal-23dmb":
      return (
        <svg viewBox="0 0 195 88" className="h-full w-full">
          <polyline points="38,26 68,44 126,44 156,26" fill="none" stroke={STROKE} strokeWidth="1.9" />
          <line x1="38" y1="62" x2="68" y2="44" stroke={STROKE} strokeWidth="1.9" />
          <line x1="156" y1="62" x2="126" y2="44" stroke={STROKE} strokeWidth="1.9" />
          <ChemLabel x={32} y={24} label="CH3" anchor="end" fontSize={9.5} color={MUTED} />
          <ChemLabel x={32} y={64} label="CH3" anchor="end" fontSize={9.5} color={MUTED} />
          <ChemLabel x={162} y={24} label="CH3" anchor="start" fontSize={9.5} color={MUTED} />
          <ChemLabel x={162} y={64} label="CH3" anchor="start" fontSize={9.5} color={MUTED} />
        </svg>
      );

    case "q-photohal-cl-cyclobutane": {
      const pts = getPolygonVertices(64, 52, 4, 24, -45);
      return (
        <svg viewBox="0 0 155 96" className="h-full w-full">
          <PolygonRing cx={64} cy={52} sides={4} r={24} startAngleDeg={-45} />
          <OutBond x1={pts[0][0]} y1={pts[0][1]} angleDeg={-35} len={22} label="Cl" color={HETERO_HAL} />
        </svg>
      );
    }

    // ── Slide 8: 1,2-dimethylcyclohexene ──
    case "q-hyd-12dmch": {
      const pts = getPolygonVertices(68, 52, 6, 24);
      return (
        <svg viewBox="0 0 160 100" className="h-full w-full">
          <PolygonRing cx={68} cy={52} sides={6} r={24} doubleBonds={[[1, 2]]} />
          <OutBond x1={pts[1][0]} y1={pts[1][1]} angleDeg={-30} len={22} label="CH3" />
          <OutBond x1={pts[2][0]} y1={pts[2][1]} angleDeg={30} len={22} label="CH3" />
        </svg>
      );
    }

    // ── Slide 9: 1-methyl-1-vinylcyclopentane + products ──
    case "q-hyd-1me-1vinyl-cp": {
      const pts = getPolygonVertices(76, 62, 5, 24, -90);
      const [vx, vy] = pts[0];
      return (
        <svg viewBox="0 0 195 104" className="h-full w-full">
          <PolygonRing cx={76} cy={62} sides={5} r={24} startAngleDeg={-90} />
          <OutBond x1={vx} y1={vy} angleDeg={-135} len={21} label="CH3" />
          <OutBond x1={vx} y1={vy} angleDeg={-30} len={24} label="CH=CH2" color={ACCENT} />
        </svg>
      );
    }

    case "opt-12-dimethylcyclohexene": {
      const pts = getPolygonVertices(66, 52, 6, 23);
      return (
        <svg viewBox="0 0 160 98" className="h-full w-full">
          <PolygonRing cx={66} cy={52} sides={6} r={23} doubleBonds={[[1, 2]]} />
          <OutBond x1={pts[1][0]} y1={pts[1][1]} angleDeg={-30} len={20} label="CH3" />
          <OutBond x1={pts[2][0]} y1={pts[2][1]} angleDeg={30} len={20} label="CH3" />
        </svg>
      );
    }

    case "opt-1ethylcyclohexene": {
      const pts = getPolygonVertices(66, 54, 6, 23);
      return (
        <svg viewBox="0 0 160 98" className="h-full w-full">
          <PolygonRing cx={66} cy={54} sides={6} r={23} doubleBonds={[[1, 2]]} />
          <OutBond x1={pts[1][0]} y1={pts[1][1]} angleDeg={-30} len={20} label="C2H5" />
        </svg>
      );
    }

    case "opt-1me-cp-ethanol": {
      const pts = getPolygonVertices(64, 62, 5, 22, -90);
      return (
        <svg viewBox="0 0 190 104" className="h-full w-full">
          <PolygonRing cx={64} cy={62} sides={5} r={22} startAngleDeg={-90} />
          <OutBond x1={pts[0][0]} y1={pts[0][1]} angleDeg={-135} len={19} label="CH3" />
          <OutBond x1={pts[0][0]} y1={pts[0][1]} angleDeg={-30} len={22} label="CH(OH)CH3" color={HETERO_O} />
        </svg>
      );
    }

    case "opt-23-dimethylcyclohexene": {
      const pts = getPolygonVertices(66, 54, 6, 23);
      return (
        <svg viewBox="0 0 160 106" className="h-full w-full">
          <PolygonRing cx={66} cy={54} sides={6} r={23} doubleBonds={[[1, 2]]} />
          <OutBond x1={pts[2][0]} y1={pts[2][1]} angleDeg={25} len={20} label="CH3" />
          <OutBond x1={pts[3][0]} y1={pts[3][1]} angleDeg={90} len={18} label="CH3" />
        </svg>
      );
    }

    // ── Slide 10: 1-methyl-4-nitrocyclohexa-1,3-diene + 2HBr ──
    case "q-diene-me-no2": {
      const pts = getPolygonVertices(80, 58, 6, 24);
      return (
        <svg viewBox="0 0 160 116" className="h-full w-full">
          <PolygonRing cx={80} cy={58} sides={6} r={24} doubleBonds={[[0, 1], [2, 3]]} />
          <OutBond x1={pts[0][0]} y1={pts[0][1]} angleDeg={-90} len={19} label="CH3" />
          <OutBond x1={pts[3][0]} y1={pts[3][1]} angleDeg={90} len={19} label="NO2" color={HETERO_N} />
        </svg>
      );
    }

    case "opt-13-dibromo-1me-4no2": {
      const pts = getPolygonVertices(78, 58, 6, 24);
      return (
        <svg viewBox="0 0 170 116" className="h-full w-full">
          <PolygonRing cx={78} cy={58} sides={6} r={24} />
          <OutBond x1={pts[0][0]} y1={pts[0][1]} angleDeg={-130} len={19} label="CH3" />
          <OutBond x1={pts[0][0]} y1={pts[0][1]} angleDeg={-45} len={19} label="Br" color={HETERO_HAL} />
          <OutBond x1={pts[2][0]} y1={pts[2][1]} angleDeg={25} len={19} label="Br" color={HETERO_HAL} />
          <OutBond x1={pts[3][0]} y1={pts[3][1]} angleDeg={90} len={19} label="NO2" color={HETERO_N} />
        </svg>
      );
    }

    case "opt-14-dibromo-1me-4no2": {
      const pts = getPolygonVertices(78, 58, 6, 24);
      return (
        <svg viewBox="0 0 170 120" className="h-full w-full">
          <PolygonRing cx={78} cy={58} sides={6} r={24} />
          <OutBond x1={pts[0][0]} y1={pts[0][1]} angleDeg={-130} len={19} label="CH3" />
          <OutBond x1={pts[0][0]} y1={pts[0][1]} angleDeg={-45} len={19} label="Br" color={HETERO_HAL} />
          <OutBond x1={pts[3][0]} y1={pts[3][1]} angleDeg={135} len={20} label="Br" color={HETERO_HAL} />
          <OutBond x1={pts[3][0]} y1={pts[3][1]} angleDeg={45} len={20} label="NO2" color={HETERO_N} />
        </svg>
      );
    }

    case "opt-23-dibromo-1me-4no2": {
      const pts = getPolygonVertices(78, 58, 6, 24);
      return (
        <svg viewBox="0 0 170 116" className="h-full w-full">
          <PolygonRing cx={78} cy={58} sides={6} r={24} />
          <OutBond x1={pts[0][0]} y1={pts[0][1]} angleDeg={-90} len={19} label="CH3" />
          <OutBond x1={pts[1][0]} y1={pts[1][1]} angleDeg={-25} len={19} label="Br" color={HETERO_HAL} />
          <OutBond x1={pts[2][0]} y1={pts[2][1]} angleDeg={25} len={19} label="Br" color={HETERO_HAL} />
          <OutBond x1={pts[3][0]} y1={pts[3][1]} angleDeg={90} len={19} label="NO2" color={HETERO_N} />
        </svg>
      );
    }

    case "opt-24-dibromo-1me-4no2": {
      const pts = getPolygonVertices(78, 58, 6, 24);
      return (
        <svg viewBox="0 0 170 120" className="h-full w-full">
          <PolygonRing cx={78} cy={58} sides={6} r={24} />
          <OutBond x1={pts[0][0]} y1={pts[0][1]} angleDeg={-90} len={19} label="CH3" />
          <OutBond x1={pts[1][0]} y1={pts[1][1]} angleDeg={-25} len={19} label="Br" color={HETERO_HAL} />
          <OutBond x1={pts[3][0]} y1={pts[3][1]} angleDeg={135} len={20} label="Br" color={HETERO_HAL} />
          <OutBond x1={pts[3][0]} y1={pts[3][1]} angleDeg={45} len={20} label="NO2" color={HETERO_N} />
        </svg>
      );
    }

    // ── Slide 11/12/14: Cyclohexene & Stereochem Options ──
    case "q-cyclohexene":
      return (
        <svg viewBox="0 0 130 88" className="h-full w-full">
          <PolygonRing cx={65} cy={44} sides={6} r={24} doubleBonds={[[1, 2]]} />
        </svg>
      );

    case "opt-cyclohexane-syn-diol": {
      const pts = getPolygonVertices(60, 46, 6, 23);
      return (
        <svg viewBox="0 0 165 92" className="h-full w-full">
          <PolygonRing cx={60} cy={46} sides={6} r={23} />
          <Wedge x1={pts[1][0]} y1={pts[1][1]} x2={106} y2={24} />
          <ChemLabel x={112} y={24} label="OH" color={HETERO_O} anchor="start" />
          <Wedge x1={pts[2][0]} y1={pts[2][1]} x2={106} y2={68} />
          <ChemLabel x={112} y={68} label="OH" color={HETERO_O} anchor="start" />
        </svg>
      );
    }

    case "opt-cyclohexane-anti-diol": {
      const pts = getPolygonVertices(60, 46, 6, 23);
      return (
        <svg viewBox="0 0 165 92" className="h-full w-full">
          <PolygonRing cx={60} cy={46} sides={6} r={23} />
          <Wedge x1={pts[1][0]} y1={pts[1][1]} x2={106} y2={24} />
          <ChemLabel x={112} y={24} label="OH" color={HETERO_O} anchor="start" />
          <Dash x1={pts[2][0]} y1={pts[2][1]} x2={106} y2={68} />
          <ChemLabel x={112} y={68} label="OH" color={HETERO_O} anchor="start" />
        </svg>
      );
    }

    case "opt-cyclohexane-trans-dbr": {
      const pts = getPolygonVertices(60, 46, 6, 23);
      return (
        <svg viewBox="0 0 165 92" className="h-full w-full">
          <PolygonRing cx={60} cy={46} sides={6} r={23} />
          <Wedge x1={pts[1][0]} y1={pts[1][1]} x2={106} y2={24} />
          <ChemLabel x={112} y={24} label="Br" color={HETERO_HAL} anchor="start" />
          <Dash x1={pts[2][0]} y1={pts[2][1]} x2={106} y2={68} />
          <ChemLabel x={112} y={68} label="Br" color={HETERO_HAL} anchor="start" />
        </svg>
      );
    }

    case "opt-cyclohexane-cis-dbr": {
      const pts = getPolygonVertices(60, 46, 6, 23);
      return (
        <svg viewBox="0 0 165 92" className="h-full w-full">
          <PolygonRing cx={60} cy={46} sides={6} r={23} />
          <Wedge x1={pts[1][0]} y1={pts[1][1]} x2={106} y2={24} />
          <ChemLabel x={112} y={24} label="Br" color={HETERO_HAL} anchor="start" />
          <Wedge x1={pts[2][0]} y1={pts[2][1]} x2={106} y2={68} />
          <ChemLabel x={112} y={68} label="Br" color={HETERO_HAL} anchor="start" />
        </svg>
      );
    }

    // ── Slide 14: C6H8 Ozonolysis Options ──
    case "opt-14-cyclohexadiene":
      return (
        <svg viewBox="0 0 130 88" className="h-full w-full">
          <PolygonRing cx={65} cy={44} sides={6} r={24} doubleBonds={[[1, 2], [4, 5]]} />
        </svg>
      );

    case "opt-13-cyclohexadiene":
      return (
        <svg viewBox="0 0 130 88" className="h-full w-full">
          <PolygonRing cx={65} cy={44} sides={6} r={24} doubleBonds={[[0, 1], [2, 3]]} />
        </svg>
      );

    case "opt-135-hexatriene":
      return (
        <svg viewBox="0 0 180 76" className="h-full w-full">
          <polyline points="20,48 48,30 76,48 104,30 132,48 160,30" fill="none" stroke={STROKE} strokeWidth="1.9" />
          <line x1="22" y1="53" x2="48" y2="36" stroke={ACCENT} strokeWidth="1.6" />
          <line x1="76" y1="53" x2="104" y2="36" stroke={ACCENT} strokeWidth="1.6" />
          <line x1="132" y1="53" x2="160" y2="36" stroke={ACCENT} strokeWidth="1.6" />
        </svg>
      );

    case "opt-3methylenecyclopentene": {
      const pts = getPolygonVertices(60, 54, 5, 22, -90);
      return (
        <svg viewBox="0 0 160 100" className="h-full w-full">
          <PolygonRing cx={60} cy={54} sides={5} r={22} doubleBonds={[[2, 3]]} />
          <OutBond x1={pts[0][0]} y1={pts[0][1]} angleDeg={-65} len={22} label="CH2" doubleBond color={ACCENT} />
        </svg>
      );
    }

    // ── Slide 16: Propyne + NaNH2 + Red hot Fe tube -> Mesitylene ──
    case "opt-135-tmb": {
      const pts = getPolygonVertices(76, 56, 6, 22);
      return (
        <svg viewBox="0 0 152 108" className="h-full w-full">
          <PolygonRing cx={76} cy={56} sides={6} r={22} aromaticCircle />
          <OutBond x1={pts[0][0]} y1={pts[0][1]} angleDeg={-90} len={17} label="CH3" />
          <OutBond x1={pts[2][0]} y1={pts[2][1]} angleDeg={30} len={17} label="CH3" />
          <OutBond x1={pts[4][0]} y1={pts[4][1]} angleDeg={150} len={17} label="CH3" />
        </svg>
      );
    }

    case "opt-124-tmb": {
      const pts = getPolygonVertices(76, 56, 6, 22);
      return (
        <svg viewBox="0 0 152 108" className="h-full w-full">
          <PolygonRing cx={76} cy={56} sides={6} r={22} aromaticCircle />
          <OutBond x1={pts[0][0]} y1={pts[0][1]} angleDeg={-90} len={17} label="CH3" />
          <OutBond x1={pts[1][0]} y1={pts[1][1]} angleDeg={-30} len={17} label="CH3" />
          <OutBond x1={pts[3][0]} y1={pts[3][1]} angleDeg={90} len={17} label="CH3" />
        </svg>
      );
    }

    case "opt-123-tmb": {
      const pts = getPolygonVertices(68, 56, 6, 22);
      return (
        <svg viewBox="0 0 152 108" className="h-full w-full">
          <PolygonRing cx={68} cy={56} sides={6} r={22} aromaticCircle />
          <OutBond x1={pts[0][0]} y1={pts[0][1]} angleDeg={-90} len={17} label="CH3" />
          <OutBond x1={pts[1][0]} y1={pts[1][1]} angleDeg={-30} len={17} label="CH3" />
          <OutBond x1={pts[2][0]} y1={pts[2][1]} angleDeg={30} len={17} label="CH3" />
        </svg>
      );
    }

    case "opt-hexamethylbenzene": {
      const pts = getPolygonVertices(76, 56, 6, 21);
      return (
        <svg viewBox="0 0 152 112" className="h-full w-full">
          <PolygonRing cx={76} cy={56} sides={6} r={21} aromaticCircle />
          <OutBond x1={pts[0][0]} y1={pts[0][1]} angleDeg={-90} len={16} label="Me" />
          <OutBond x1={pts[1][0]} y1={pts[1][1]} angleDeg={-30} len={16} label="Me" />
          <OutBond x1={pts[2][0]} y1={pts[2][1]} angleDeg={30} len={16} label="Me" />
          <OutBond x1={pts[3][0]} y1={pts[3][1]} angleDeg={90} len={16} label="Me" />
          <OutBond x1={pts[4][0]} y1={pts[4][1]} angleDeg={150} len={16} label="Me" />
          <OutBond x1={pts[5][0]} y1={pts[5][1]} angleDeg={-150} len={16} label="Me" />
        </svg>
      );
    }

    // ── Slide 18: FC Alkylation Butylbenzene Options ──
    case "opt-tert-butylbenzene": {
      const pts = getPolygonVertices(56, 52, 6, 22);
      const cx = pts[1][0] + 24;
      const cy = pts[1][1];
      return (
        <svg viewBox="0 0 165 98" className="h-full w-full">
          <PolygonRing cx={56} cy={52} sides={6} r={22} aromaticCircle />
          <line x1={pts[1][0]} y1={pts[1][1]} x2={cx} y2={cy} stroke={STROKE} strokeWidth="1.8" />
          <OutBond x1={cx} y1={cy} angleDeg={-90} len={18} label="CH3" />
          <OutBond x1={cx} y1={cy} angleDeg={0} len={18} label="CH3" />
          <OutBond x1={cx} y1={cy} angleDeg={90} len={18} label="CH3" />
        </svg>
      );
    }

    case "opt-isobutylbenzene": {
      const pts = getPolygonVertices(52, 54, 6, 22);
      return (
        <svg viewBox="0 0 165 98" className="h-full w-full">
          <PolygonRing cx={52} cy={54} sides={6} r={22} aromaticCircle />
          <polyline points={`${pts[1][0]},${pts[1][1]} 94,30 118,46`} fill="none" stroke={STROKE} strokeWidth="1.8" />
          <OutBond x1={118} y1={46} angleDeg={-35} len={18} label="CH3" />
          <OutBond x1={118} y1={46} angleDeg={55} len={18} label="CH3" />
        </svg>
      );
    }

    case "opt-sec-butylbenzene": {
      const pts = getPolygonVertices(52, 56, 6, 22);
      return (
        <svg viewBox="0 0 165 98" className="h-full w-full">
          <PolygonRing cx={52} cy={56} sides={6} r={22} aromaticCircle />
          <polyline points={`${pts[1][0]},${pts[1][1]} 94,36 118,54 142,38`} fill="none" stroke={STROKE} strokeWidth="1.8" />
          <OutBond x1={94} y1={36} angleDeg={-90} len={18} label="CH3" />
        </svg>
      );
    }

    case "opt-n-butylbenzene": {
      const pts = getPolygonVertices(52, 54, 6, 22);
      return (
        <svg viewBox="0 0 170 88" className="h-full w-full">
          <PolygonRing cx={52} cy={54} sides={6} r={22} aromaticCircle />
          <polyline points={`${pts[1][0]},${pts[1][1]} 92,34 114,50 136,34 156,50`} fill="none" stroke={STROKE} strokeWidth="1.8" />
        </svg>
      );
    }

    // ── Slide 18: Intramolecular FC (1-chloro-3-phenylpropane) ──
    case "q-fc-3ph-1cl-propane": {
      const pts = getPolygonVertices(50, 52, 6, 22);
      return (
        <svg viewBox="0 0 215 92" className="h-full w-full">
          <PolygonRing cx={50} cy={52} sides={6} r={22} aromaticCircle />
          <polyline
            points={`${pts[1][0]},${pts[1][1]} 94,28 120,46 146,28`}
            fill="none"
            stroke={STROKE}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <OutBond x1={146} y1={28} angleDeg={30} len={22} label="Cl" color={HETERO_HAL} />
        </svg>
      );
    }

    case "opt-indane": {
      const pts = getPolygonVertices(60, 46, 6, 22);
      return (
        <svg viewBox="0 0 155 92" className="h-full w-full">
          <PolygonRing cx={60} cy={46} sides={6} r={22} aromaticCircle />
          <polyline
            points={`${pts[1][0]},${pts[1][1]} 106,27 120,46 106,65 ${pts[2][0]},${pts[2][1]}`}
            fill="none"
            stroke={ACCENT}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
        </svg>
      );
    }

    case "opt-tetralin": {
      const pts = getPolygonVertices(54, 46, 6, 22);
      const dx = 22 * Math.cos(Math.PI / 6);
      const cx2 = 54 + 2 * dx;
      return (
        <svg viewBox="0 0 165 92" className="h-full w-full">
          <PolygonRing cx={54} cy={46} sides={6} r={22} aromaticCircle />
          <PolygonRing cx={cx2} cy={46} sides={6} r={22} stroke={ACCENT} />
          <line x1={pts[1][0]} y1={pts[1][1]} x2={pts[2][0]} y2={pts[2][1]} stroke={STROKE} strokeWidth="1.8" />
        </svg>
      );
    }

    case "opt-1ph-propene": {
      const pts = getPolygonVertices(50, 52, 6, 22);
      return (
        <svg viewBox="0 0 175 90" className="h-full w-full">
          <PolygonRing cx={50} cy={52} sides={6} r={22} aromaticCircle />
          <polyline points={`${pts[1][0]},${pts[1][1]} 94,32 120,48 148,32`} fill="none" stroke={STROKE} strokeWidth="1.8" />
          <line x1="95" y1="38" x2="119" y2="53" stroke={ACCENT} strokeWidth="1.7" />
        </svg>
      );
    }

    case "opt-1me-benzocyclobutene": {
      const pts = getPolygonVertices(60, 48, 6, 22);
      return (
        <svg viewBox="0 0 160 96" className="h-full w-full">
          <PolygonRing cx={60} cy={48} sides={6} r={22} aromaticCircle />
          <polyline
            points={`${pts[1][0]},${pts[1][1]} 102,37 102,59 ${pts[2][0]},${pts[2][1]}`}
            fill="none"
            stroke={ACCENT}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <OutBond x1={102} y1={37} angleDeg={-35} len={20} label="CH3" />
        </svg>
      );
    }

    // ── Slide 19: meta-OCH3 intramolecular FC ──
    case "q-fc-meta-och3-chain": {
      const pts = getPolygonVertices(70, 58, 6, 22);
      return (
        <svg viewBox="0 0 250 100" className="h-full w-full">
          <PolygonRing cx={70} cy={58} sides={6} r={22} aromaticCircle />
          <OutBond x1={pts[5][0]} y1={pts[5][1]} angleDeg={-150} len={20} label="CH3O" color={HETERO_O} />
          <polyline
            points={`${pts[1][0]},${pts[1][1]} 112,34 136,50 160,34 184,50`}
            fill="none"
            stroke={STROKE}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <OutBond x1={160} y1={34} angleDeg={-90} len={18} label="CH3" />
          <OutBond x1={184} y1={50} angleDeg={0} len={20} label="Cl" color={HETERO_HAL} />
        </svg>
      );
    }

    case "opt-fc-para-dimethylindane": {
      const pts = getPolygonVertices(72, 54, 6, 22);
      return (
        <svg viewBox="0 0 175 108" className="h-full w-full">
          <PolygonRing cx={72} cy={54} sides={6} r={22} aromaticCircle />
          <OutBond x1={pts[5][0]} y1={pts[5][1]} angleDeg={-150} len={20} label="CH3O" color={HETERO_O} />
          <polyline
            points={`${pts[1][0]},${pts[1][1]} 118,35 132,54 118,73 ${pts[2][0]},${pts[2][1]}`}
            fill="none"
            stroke={ACCENT}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <line x1="118" y1="73" x2="134" y2="88" stroke={ACCENT} strokeWidth="1.7" />
          <line x1="118" y1="73" x2="110" y2="92" stroke={ACCENT} strokeWidth="1.7" />
        </svg>
      );
    }

    case "opt-fc-ortho-dimethylindane": {
      const pts = getPolygonVertices(74, 70, 6, 22);
      return (
        <svg viewBox="0 0 175 112" className="h-full w-full">
          <PolygonRing cx={74} cy={70} sides={6} r={22} aromaticCircle />
          <OutBond x1={pts[5][0]} y1={pts[5][1]} angleDeg={-150} len={20} label="CH3O" color={HETERO_O} />
          <polyline
            points={`${pts[0][0]},${pts[0][1]} 90,28 114,38 114,58 ${pts[1][0]},${pts[1][1]}`}
            fill="none"
            stroke={ACCENT}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <line x1="90" y1="28" x2="80" y2="12" stroke={ACCENT} strokeWidth="1.7" />
          <line x1="90" y1="28" x2="104" y2="14" stroke={ACCENT} strokeWidth="1.7" />
        </svg>
      );
    }

    case "opt-fc-para-tetralin-me": {
      const pts = getPolygonVertices(70, 54, 6, 22);
      const dx = 22 * Math.cos(Math.PI / 6);
      const cx2 = 70 + 2 * dx;
      const pts2 = getPolygonVertices(cx2, 54, 6, 22);
      return (
        <svg viewBox="0 0 185 104" className="h-full w-full">
          <PolygonRing cx={70} cy={54} sides={6} r={22} aromaticCircle />
          <OutBond x1={pts[5][0]} y1={pts[5][1]} angleDeg={-150} len={20} label="CH3O" color={HETERO_O} />
          <PolygonRing cx={cx2} cy={54} sides={6} r={22} stroke={ACCENT} />
          <OutBond x1={pts2[2][0]} y1={pts2[2][1]} angleDeg={30} len={17} label="CH3" bondStroke={ACCENT} />
        </svg>
      );
    }

    case "opt-fc-ortho-tetralin-me": {
      const pts = getPolygonVertices(74, 70, 6, 22);
      const dx = 22 * Math.cos(Math.PI / 6);
      const cx2 = 74 + dx;
      const cy2 = 70 - 33;
      const pts2 = getPolygonVertices(cx2, cy2, 6, 22);
      return (
        <svg viewBox="0 0 185 112" className="h-full w-full">
          <PolygonRing cx={74} cy={70} sides={6} r={22} aromaticCircle />
          <OutBond x1={pts[5][0]} y1={pts[5][1]} angleDeg={-150} len={20} label="CH3O" color={HETERO_O} />
          <PolygonRing cx={cx2} cy={cy2} sides={6} r={22} stroke={ACCENT} />
          <OutBond x1={pts2[1][0]} y1={pts2[1][1]} angleDeg={-25} len={17} label="CH3" bondStroke={ACCENT} />
        </svg>
      );
    }

    // ── Slide 19: N-phenylbenzamide nitration ──
    case "q-nitration-nphenylbenzamide": {
      const leftPts = getPolygonVertices(46, 58, 6, 20);
      const rightPts = getPolygonVertices(206, 58, 6, 20);
      return (
        <svg viewBox="0 0 252 98" className="h-full w-full">
          <PolygonRing cx={46} cy={58} sides={6} r={20} aromaticCircle />
          <line x1={leftPts[1][0]} y1={leftPts[1][1]} x2="82" y2="58" stroke={STROKE} strokeWidth="1.7" />
          <ChemLabel x={96} y={58} label="NH" color={HETERO_N} />
          <line x1="110" y1="56" x2="134" y2="44" stroke={STROKE} strokeWidth="1.7" />
          <text x="142" y="42" fill={TEXT} fontSize="11" fontWeight="600" textAnchor="middle" dominantBaseline="central">C</text>
          <OutBond x1={142} y1={35} angleDeg={-90} len={16} label="O" color={HETERO_O} doubleBond />
          <line x1="150" y1="45" x2={rightPts[5][0]} y2={rightPts[5][1]} stroke={STROKE} strokeWidth="1.7" />
          <PolygonRing cx={206} cy={58} sides={6} r={20} aromaticCircle />
        </svg>
      );
    }

    case "opt-benzamide-para-nh": {
      const leftPts = getPolygonVertices(76, 58, 6, 19);
      const rightPts = getPolygonVertices(216, 58, 6, 19);
      return (
        <svg viewBox="0 0 256 98" className="h-full w-full">
          <PolygonRing cx={76} cy={58} sides={6} r={19} aromaticCircle />
          <OutBond x1={leftPts[4][0]} y1={leftPts[4][1]} angleDeg={150} len={18} label="NO2" color={HETERO_N} />
          <line x1={leftPts[1][0]} y1={leftPts[1][1]} x2="108" y2="58" stroke={STROKE} strokeWidth="1.6" />
          <ChemLabel x={120} y={58} label="NH" color={HETERO_N} fontSize={10} />
          <line x1="132" y1="56" x2="152" y2="46" stroke={STROKE} strokeWidth="1.6" />
          <text x="159" y="44" fill={TEXT} fontSize="10" fontWeight="600" textAnchor="middle" dominantBaseline="central">C</text>
          <OutBond x1={159} y1={38} angleDeg={-90} len={15} label="O" color={HETERO_O} doubleBond />
          <line x1="166" y1="47" x2={rightPts[5][0]} y2={rightPts[5][1]} stroke={STROKE} strokeWidth="1.6" />
          <PolygonRing cx={216} cy={58} sides={6} r={19} aromaticCircle />
        </svg>
      );
    }

    case "opt-benzamide-meta-co": {
      const leftPts = getPolygonVertices(46, 58, 6, 19);
      const rightPts = getPolygonVertices(188, 58, 6, 19);
      return (
        <svg viewBox="0 0 256 104" className="h-full w-full">
          <PolygonRing cx={46} cy={58} sides={6} r={19} aromaticCircle />
          <line x1={leftPts[1][0]} y1={leftPts[1][1]} x2="78" y2="58" stroke={STROKE} strokeWidth="1.6" />
          <ChemLabel x={90} y={58} label="NH" color={HETERO_N} fontSize={10} />
          <line x1="102" y1="56" x2="122" y2="46" stroke={STROKE} strokeWidth="1.6" />
          <text x="129" y="44" fill={TEXT} fontSize="10" fontWeight="600" textAnchor="middle" dominantBaseline="central">C</text>
          <OutBond x1={129} y1={38} angleDeg={-90} len={15} label="O" color={HETERO_O} doubleBond />
          <line x1="136" y1="47" x2={rightPts[5][0]} y2={rightPts[5][1]} stroke={STROKE} strokeWidth="1.6" />
          <PolygonRing cx={188} cy={58} sides={6} r={19} aromaticCircle />
          <OutBond x1={rightPts[1][0]} y1={rightPts[1][1]} angleDeg={-30} len={18} label="NO2" color={HETERO_N} />
        </svg>
      );
    }

    case "opt-benzamide-para-co": {
      const leftPts = getPolygonVertices(46, 58, 6, 19);
      const rightPts = getPolygonVertices(188, 58, 6, 19);
      return (
        <svg viewBox="0 0 256 104" className="h-full w-full">
          <PolygonRing cx={46} cy={58} sides={6} r={19} aromaticCircle />
          <line x1={leftPts[1][0]} y1={leftPts[1][1]} x2="78" y2="58" stroke={STROKE} strokeWidth="1.6" />
          <ChemLabel x={90} y={58} label="NH" color={HETERO_N} fontSize={10} />
          <line x1="102" y1="56" x2="122" y2="46" stroke={STROKE} strokeWidth="1.6" />
          <text x="129" y="44" fill={TEXT} fontSize="10" fontWeight="600" textAnchor="middle" dominantBaseline="central">C</text>
          <OutBond x1={129} y1={38} angleDeg={-90} len={15} label="O" color={HETERO_O} doubleBond />
          <line x1="136" y1="47" x2={rightPts[5][0]} y2={rightPts[5][1]} stroke={STROKE} strokeWidth="1.6" />
          <PolygonRing cx={188} cy={58} sides={6} r={19} aromaticCircle />
          <OutBond x1={rightPts[2][0]} y1={rightPts[2][1]} angleDeg={30} len={18} label="NO2" color={HETERO_N} />
        </svg>
      );
    }

    case "opt-benzamide-meta-nh": {
      const leftPts = getPolygonVertices(68, 58, 6, 19);
      const rightPts = getPolygonVertices(216, 58, 6, 19);
      return (
        <svg viewBox="0 0 256 104" className="h-full w-full">
          <PolygonRing cx={68} cy={58} sides={6} r={19} aromaticCircle />
          <OutBond x1={leftPts[0][0]} y1={leftPts[0][1]} angleDeg={-90} len={17} label="NO2" color={HETERO_N} />
          <line x1={leftPts[1][0]} y1={leftPts[1][1]} x2="104" y2="58" stroke={STROKE} strokeWidth="1.6" />
          <ChemLabel x={116} y={58} label="NH" color={HETERO_N} fontSize={10} />
          <line x1="128" y1="56" x2="148" y2="46" stroke={STROKE} strokeWidth="1.6" />
          <text x="155" y="44" fill={TEXT} fontSize="10" fontWeight="600" textAnchor="middle" dominantBaseline="central">C</text>
          <OutBond x1={155} y1={38} angleDeg={-90} len={15} label="O" color={HETERO_O} doubleBond />
          <line x1="162" y1="47" x2={rightPts[5][0]} y2={rightPts[5][1]} stroke={STROKE} strokeWidth="1.6" />
          <PolygonRing cx={216} cy={58} sides={6} r={19} aromaticCircle />
        </svg>
      );
    }

    // ── Slide 21: 4-bromo-2-nitroethylbenzene target ──
    case "q-4br-2no2-ethylbenzene": {
      const pts = getPolygonVertices(80, 62, 6, 23);
      return (
        <svg viewBox="0 0 180 116" className="h-full w-full">
          <PolygonRing cx={80} cy={62} sides={6} r={23} aromaticCircle />
          <OutBond x1={pts[0][0]} y1={pts[0][1]} angleDeg={-90} len={19} label="CH2CH3" />
          <OutBond x1={pts[1][0]} y1={pts[1][1]} angleDeg={-30} len={20} label="NO2" color={HETERO_N} />
          <OutBond x1={pts[3][0]} y1={pts[3][1]} angleDeg={90} len={19} label="Br" color={HETERO_HAL} />
        </svg>
      );
    }

    default:
      return null;
  }
}

export function ChemStructure({
  id,
  compact = false,
  className = "",
}: ChemStructureProps) {
  const svg = renderStructureSvg(id);
  if (!svg) return null;

  return (
    <div
      className={`flex items-center justify-center overflow-hidden rounded-lg border border-white/[0.08] bg-[#09090b]/95 px-2 py-1.5 ${
        compact
          ? "h-24 w-full max-w-[210px] sm:h-28"
          : "h-28 w-full max-w-[260px] sm:h-32 sm:max-w-[290px]"
      } ${className}`}
    >
      {svg}
    </div>
  );
}
