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

function renderInlineRich(input: string, keyPrefix: string): React.ReactNode {
  if (!input) return null;
  const regex =
    /(\*\*(?:[^*$]|\$[^$]+\$|\*(?!\*))+\*\*|\*(?:[^*$]|\$[^$]+\$)+\*|\$[^$]+\$)/g;
  const nodes: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(input)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(
        <React.Fragment key={`${keyPrefix}-t-${lastIndex}`}>
          {input.slice(lastIndex, match.index)}
        </React.Fragment>
      );
    }

    const token = match[0];
    if (token.startsWith("**") && token.endsWith("**") && token.length > 4) {
      nodes.push(
        <strong
          key={`${keyPrefix}-b-${match.index}`}
          className="font-semibold text-white"
        >
          {renderInlineRich(token.slice(2, -2), `${keyPrefix}-b-${match.index}`)}
        </strong>
      );
    } else if (token.startsWith("*") && token.endsWith("*") && token.length > 2) {
      nodes.push(
        <em key={`${keyPrefix}-i-${match.index}`} className="italic">
          {renderInlineRich(token.slice(1, -1), `${keyPrefix}-i-${match.index}`)}
        </em>
      );
    } else if (token.startsWith("$") && token.endsWith("$") && token.length > 2) {
      nodes.push(
        <MathFormula
          key={`${keyPrefix}-m-${match.index}`}
          latex={token.slice(1, -1)}
          displayMode={false}
        />
      );
    } else {
      nodes.push(
        <React.Fragment key={`${keyPrefix}-r-${match.index}`}>
          {token}
        </React.Fragment>
      );
    }

    lastIndex = regex.lastIndex;
  }

  if (lastIndex < input.length) {
    nodes.push(
      <React.Fragment key={`${keyPrefix}-t-${lastIndex}`}>
        {input.slice(lastIndex)}
      </React.Fragment>
    );
  }

  return nodes;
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
  const rendered = useMemo(
    () => renderInlineRich(text ?? "", "rmt"),
    [text]
  );

  return <span className={className}>{rendered}</span>;
}
