import { NextRequest, NextResponse } from "next/server";
import type { ClassLevel } from "@/lib/types";

interface ExtractRequestBody {
  imageDataUrl?: string;
  chapterHint?: string;
  classLevelHint?: ClassLevel;
  mode?: "crop" | "page";
  customApiKey?: string;
  customProvider?: "gemini" | "openai";
}

interface ExtractedItem {
  chapter: string;
  classLevel: ClassLevel;
  topic: string;
  question: string;
  correctFormulaLatex: string;
  distractorsLatex: [string, string, string];
  conditionNote: string;
}

const SYSTEM_PROMPT = `You are an expert JEE Physics professor extracting formulas from handwritten or coaching formula sheets (e.g., Eduniti short notes).
Given an image (either a cropped single-formula region or a full formula sheet page), extract the physics formula(s) and return STRICT JSON ONLY with this structure:
{
  "formulas": [
    {
      "chapter": "Chapter Name (e.g. Rotational Motion, Electrostatics, Current Electricity, Ray Optics, Kinematics, Capacitors, Modern Physics, etc.)",
      "classLevel": "11th" | "12th" | "Custom",
      "topic": "Concise sub-topic name",
      "question": "Very short, direct JEE-style prompt asking for the formula or physical relation (use $...$ for inline symbols)",
      "correctFormulaLatex": "Clean LaTeX math string WITHOUT $ wrappers",
      "distractorsLatex": [
        "Trap 1 LaTeX WITHOUT $ wrappers",
        "Trap 2 LaTeX WITHOUT $ wrappers",
        "Trap 3 LaTeX WITHOUT $ wrappers"
      ],
      "conditionNote": "1-line validity/variable condition note"
    }
  ]
}
Rules:
1. Each distractor MUST be a realistic JEE mistake (e.g., 1/2 vs 2/5, inverted ratio, missing factor of 2, sin vs cos swap, wrong sign or exponent).
2. If mode is "crop", extract 1-2 focused formulas visible in the cropped snippet. If mode is "page", extract up to 8 key formulas on the page.
3. Keep question strings under 18 words for rapid active recall.
4. Ensure all LaTeX compiles cleanly in KaTeX.`;

function sanitizeLatex(value: unknown): string {
  if (typeof value !== "string") return "";
  let s = value.trim();
  if (s.startsWith("$$") && s.endsWith("$$") && s.length > 4) {
    s = s.slice(2, -2).trim();
  } else if (s.startsWith("$") && s.endsWith("$") && s.length > 2) {
    s = s.slice(1, -1).trim();
  }
  return s;
}

function normalizeItems(
  rawList: unknown,
  chapterHint?: string,
  classLevelHint?: ClassLevel
): ExtractedItem[] {
  if (!Array.isArray(rawList)) return [];
  return rawList
    .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === "object"))
    .map((item) => {
      const distractorsRaw = Array.isArray(item.distractorsLatex)
        ? item.distractorsLatex.map(sanitizeLatex).filter(Boolean)
        : [];
      while (distractorsRaw.length < 3) {
        distractorsRaw.push(`\\text{Option } ${distractorsRaw.length + 2}`);
      }
      const cls =
        item.classLevel === "11th" || item.classLevel === "12th" || item.classLevel === "Custom"
          ? item.classLevel
          : classLevelHint || "11th";

      return {
        chapter:
          typeof item.chapter === "string" && item.chapter.trim()
            ? item.chapter.trim()
            : chapterHint?.trim() || "General Physics",
        classLevel: cls,
        topic:
          typeof item.topic === "string" && item.topic.trim()
            ? item.topic.trim()
            : "Extracted Formula",
        question:
          typeof item.question === "string" && item.question.trim()
            ? item.question.trim()
            : "Recall the formula shown in this note snippet:",
        correctFormulaLatex: sanitizeLatex(item.correctFormulaLatex) || "E = mc^2",
        distractorsLatex: [
          distractorsRaw[0],
          distractorsRaw[1],
          distractorsRaw[2],
        ] as [string, string, string],
        conditionNote:
          typeof item.conditionNote === "string" && item.conditionNote.trim()
            ? item.conditionNote.trim()
            : "Verify variables and sign convention against the sheet snippet.",
      };
    });
}

function parseDataUrl(dataUrl: string): { mimeType: string; base64: string } | null {
  const match = /^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/.exec(dataUrl);
  if (!match) return null;
  return { mimeType: match[1], base64: match[2] };
}

function extractJsonBlock(text: string): unknown {
  const cleaned = text
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
  return JSON.parse(cleaned);
}

async function extractWithGemini(
  apiKey: string,
  imageDataUrl: string,
  chapterHint?: string,
  mode: "crop" | "page" = "crop"
) {
  const parsed = parseDataUrl(imageDataUrl);
  if (!parsed) throw new Error("Invalid image data URL");

  const userText = `Mode: ${mode}.${chapterHint ? ` Chapter hint: ${chapterHint}.` : ""} Extract the JEE Physics formula(s) and generate 4-option MCQ items in strict JSON.`;

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
      apiKey
    )}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
        contents: [
          {
            role: "user",
            parts: [
              { text: userText },
              {
                inlineData: {
                  mimeType: parsed.mimeType,
                  data: parsed.base64,
                },
              },
            ],
          },
        ],
        generationConfig: {
          temperature: 0.2,
          responseMimeType: "application/json",
        },
      }),
    }
  );

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Gemini Vision error (${res.status}): ${errText.slice(0, 240)}`);
  }

  const data = await res.json();
  const rawText: string =
    data?.candidates?.[0]?.content?.parts?.[0]?.text ?? "{}";
  const parsedJson = extractJsonBlock(rawText) as { formulas?: unknown } | unknown[];
  const list = Array.isArray(parsedJson) ? parsedJson : parsedJson?.formulas;
  return normalizeItems(list, chapterHint);
}

async function extractWithOpenAI(
  apiKey: string,
  imageDataUrl: string,
  chapterHint?: string,
  mode: "crop" | "page" = "crop"
) {
  const userText = `Mode: ${mode}.${chapterHint ? ` Chapter hint: ${chapterHint}.` : ""} Extract the JEE Physics formula(s) and generate 4-option MCQ items in strict JSON.`;

  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: "gpt-4o-mini",
      temperature: 0.2,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        {
          role: "user",
          content: [
            { type: "text", text: userText },
            { type: "image_url", image_url: { url: imageDataUrl } },
          ],
        },
      ],
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`OpenAI Vision error (${res.status}): ${errText.slice(0, 240)}`);
  }

  const data = await res.json();
  const rawText: string = data?.choices?.[0]?.message?.content ?? "{}";
  const parsedJson = extractJsonBlock(rawText) as { formulas?: unknown } | unknown[];
  const list = Array.isArray(parsedJson) ? parsedJson : parsedJson?.formulas;
  return normalizeItems(list, chapterHint);
}

function buildDemoFallback(
  chapterHint?: string,
  classLevelHint?: ClassLevel,
  mode: "crop" | "page" = "crop"
): ExtractedItem[] {
  const chapter = chapterHint?.trim() || "Rotational Motion";
  const cls: ClassLevel = classLevelHint || "11th";

  if (/electrostatics/i.test(chapter)) {
    return [
      {
        chapter: "Electrostatics",
        classLevel: "12th",
        topic: "Electric Field on Axis of Charged Ring",
        question: "Electric field at axial distance $x$ from center of a uniformly charged ring ($Q, R$):",
        correctFormulaLatex: "E = \\frac{kQx}{(x^2 + R^2)^{3/2}}",
        distractorsLatex: [
          "E = \\frac{kQx}{(x^2 + R^2)^{1/2}}",
          "E = \\frac{kQR}{(x^2 + R^2)^{3/2}}",
          "E = \\frac{kQ}{x^2 + R^2}",
        ],
        conditionNote: "Uniform charge $Q$ on ring of radius $R$; reaches max at $x = \\pm R/\\sqrt{2}$.",
      },
    ];
  }

  if (/current/i.test(chapter)) {
    return [
      {
        chapter: "Current Electricity",
        classLevel: "12th",
        topic: "Drift Velocity & Current",
        question: "Relation between electric current $I$ and drift speed $v_d$ in a conductor:",
        correctFormulaLatex: "I = n e A v_d",
        distractorsLatex: [
          "I = \\frac{n e v_d}{A}",
          "I = \\frac{n A v_d}{e}",
          "I = n e A v_d^2",
        ],
        conditionNote: "$n$: free electron density, $A$: cross-sectional area, $v_d = \\frac{eE\\tau}{m}$.",
      },
    ];
  }

  if (/optic/i.test(chapter)) {
    return [
      {
        chapter: "Ray Optics",
        classLevel: "12th",
        topic: "Lens Maker's Formula",
        question: "Focal length $f$ of a thin lens of refractive index $\\mu_L$ in medium $\\mu_m$:",
        correctFormulaLatex: "\\frac{1}{f} = \\left(\\frac{\\mu_L}{\\mu_m} - 1\\right)\\left(\\frac{1}{R_1} - \\frac{1}{R_2}\\right)",
        distractorsLatex: [
          "\\frac{1}{f} = \\left(\\frac{\\mu_L}{\\mu_m} - 1\\right)\\left(\\frac{1}{R_1} + \\frac{1}{R_2}\\right)",
          "\\frac{1}{f} = \\left(\\frac{\\mu_m}{\\mu_L} - 1\\right)\\left(\\frac{1}{R_1} - \\frac{1}{R_2}\\right)",
          "\\frac{1}{f} = (\\mu_L - 1)\\left(\\frac{1}{R_2} - \\frac{1}{R_1}\\right)",
        ],
        conditionNote: "Substitute $R_1, R_2$ with Cartesian sign convention; valid for thin lenses.",
      },
    ];
  }

  const single: ExtractedItem = {
    chapter,
    classLevel: cls,
    topic: "Parallel Axis Theorem",
    question: "Moment of inertia $I$ about an axis parallel to the COM axis at distance $d$:",
    correctFormulaLatex: "I = I_c + M d^2",
    distractorsLatex: [
      "I = I_c - M d^2",
      "I = I_c + \\frac{1}{2} M d^2",
      "I = I_c + M d",
    ],
    conditionNote: "Always applicable for any rigid body; $I_c$ must pass through center of mass.",
  };

  if (mode === "page") {
    return [
      single,
      {
        chapter,
        classLevel: cls,
        topic: "MOI of Solid Sphere",
        question: "Moment of inertia of a uniform solid sphere ($M, R$) about a tangent axis:",
        correctFormulaLatex: "I = \\frac{7}{5} M R^2",
        distractorsLatex: [
          "I = \\frac{2}{5} M R^2",
          "I = \\frac{5}{3} M R^2",
          "I = \\frac{3}{2} M R^2",
        ],
        conditionNote: "Obtained by Parallel Axis Theorem: $I_{\\text{com}} + MR^2 = \\frac{2}{5}MR^2 + MR^2$.",
      },
    ];
  }

  return [single];
}

export async function GET() {
  return NextResponse.json({
    geminiConfigured: Boolean(process.env.GEMINI_API_KEY?.trim()),
    openaiConfigured: Boolean(process.env.OPENAI_API_KEY?.trim()),
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as ExtractRequestBody;
    const {
      imageDataUrl,
      chapterHint,
      classLevelHint,
      mode = "crop",
      customApiKey,
      customProvider,
    } = body;

    if (!imageDataUrl || typeof imageDataUrl !== "string") {
      return NextResponse.json(
        { error: "Missing imageDataUrl in request body." },
        { status: 400 }
      );
    }

    const headerKey = customApiKey?.trim();
    const envGemini = process.env.GEMINI_API_KEY?.trim();
    const envOpenAI = process.env.OPENAI_API_KEY?.trim();

    if (headerKey && customProvider === "openai") {
      const formulas = await extractWithOpenAI(headerKey, imageDataUrl, chapterHint, mode);
      return NextResponse.json({ provider: "openai", formulas });
    }

    if (headerKey && customProvider === "gemini") {
      const formulas = await extractWithGemini(headerKey, imageDataUrl, chapterHint, mode);
      return NextResponse.json({ provider: "gemini", formulas });
    }

    if (envGemini) {
      const formulas = await extractWithGemini(envGemini, imageDataUrl, chapterHint, mode);
      return NextResponse.json({ provider: "gemini", formulas });
    }

    if (envOpenAI) {
      const formulas = await extractWithOpenAI(envOpenAI, imageDataUrl, chapterHint, mode);
      return NextResponse.json({ provider: "openai", formulas });
    }

    const fallbackFormulas = buildDemoFallback(chapterHint, classLevelHint, mode);
    return NextResponse.json({
      provider: "demo-fallback",
      message:
        "No GEMINI_API_KEY or OPENAI_API_KEY configured in .env.local. Returning editable template extraction paired with your cropped snippet.",
      formulas: fallbackFormulas,
    });
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Extraction failed";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
