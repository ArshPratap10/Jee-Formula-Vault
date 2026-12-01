"use client";

import React, { useMemo } from "react";
import katex from "katex";

interface MathFormulaProps {
  latex: string;
  displayMode?: boolean;
  className?: string;
}

export function cleanLatexInput(raw: string): string {
  const trimmed = (raw ?? "").trim();
  if (trimmed.startsWith("$$") && trimmed.endsWith("$$") && trimmed.length > 4) {
    return trimmed.slice(2, -2).trim();
  }
  if (trimmed.startsWith("$") && trimmed.endsWith("$") && trimmed.length > 2) {
    return trimmed.slice(1, -1).trim();
  }
  return trimmed;
}

export function renderKatexSafe(latex: string, displayMode = false): string {
  const cleaned = cleanLatexInput(latex);
  if (!cleaned) return "";
  try {
    return katex.renderToString(cleaned, {
      displayMode,
      throwOnError: false,
      strict: "ignore",
      trust: false,
    });
  } catch {
    return cleaned;
  }
}

export function MathFormula({
  latex,
  displayMode = false,
  className = "",
}: MathFormulaProps) {
  const html = useMemo(
    () => renderKatexSafe(latex, displayMode),
    [latex, displayMode]
  );

  return (
    <span
      className={`inline-block max-w-full align-middle ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

/**
 * Renders short JEE question strings containing inline `$...$` LaTeX tokens
 * deterministically on both server and client to avoid hydration mismatches.
 */
export function RichMathText({
  text,
  className = "",
}: {
  text: string;
  className?: string;
}) {
  const segments = useMemo(() => {
    const input = text ?? "";
    const parts: Array<{ type: "text" | "math"; value: string }> = [];
    const regex = /\$([^$]+)\$/g;
    let lastIndex = 0;
    let match: RegExpExecArray | null;

    while ((match = regex.exec(input)) !== null) {
      if (match.index > lastIndex) {
        parts.push({ type: "text", value: input.slice(lastIndex, match.index) });
      }
      parts.push({ type: "math", value: match[1] });
      lastIndex = regex.lastIndex;
    }

    if (lastIndex < input.length) {
      parts.push({ type: "text", value: input.slice(lastIndex) });
    }
    return parts;
  }, [text]);

  return (
    <span className={className}>
      {segments.map((seg, idx) =>
        seg.type === "math" ? (
          <MathFormula key={idx} latex={seg.value} displayMode={false} />
        ) : (
          <React.Fragment key={idx}>{seg.value}</React.Fragment>
        )
      )}
    </span>
  );
}
