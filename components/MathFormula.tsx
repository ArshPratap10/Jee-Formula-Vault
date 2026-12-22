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

function makeKatexWrappable(html: string): string {
  const htmlIdx = html.indexOf('<span class="katex-html"');
  if (htmlIdx === -1) return html;
  const mathml = html.slice(0, htmlIdx);
  let katexHtml = html.slice(htmlIdx);

  // Convert non-breaking spaces inside top-level \text{...} into breakable spaces
  katexHtml = katexHtml.replace(
    /<span class="mord text"><span class="mord([^"]*)">([^<]*)<\/span><\/span>/g,
    (_full, cls: string, textContent: string) =>
      `<span class="mord text"><span class="mord${cls}">${textContent.replace(/\u00a0/g, " ")}</span></span>`
  );

  // Allow wrapping between top-level katex-base runs (relations, operators, equations)
  katexHtml = katexHtml.replace(
    /<\/span><span class="katex-base">/g,
    '</span><wbr /><span class="katex-base">'
  );

  // Allow wrapping after commas/semicolons and \quad / \qquad spacing
  katexHtml = katexHtml.replace(
    /(<span class="mpunct">[,;]<\/span>(?:<span class="mspace"[^>]*><\/span>)*)/g,
    "$1<wbr />"
  );
  katexHtml = katexHtml.replace(
    /(<span class="mspace" style="margin-right:(?:1|2)em;"><\/span>)/g,
    "$1<wbr />"
  );

  return mathml + katexHtml;
}

export function renderKatexSafe(latex: string, displayMode = false): string {
  const cleaned = cleanLatexInput(latex);
  if (!cleaned) return "";
  try {
    const rendered = katex.renderToString(cleaned, {
      displayMode,
      throwOnError: false,
      strict: "ignore",
      trust: false,
    });
    return makeKatexWrappable(rendered);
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
      className={`katex-wrap inline-block max-w-full align-middle ${className}`}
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
