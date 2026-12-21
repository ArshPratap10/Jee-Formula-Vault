"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useLiveQuery } from "dexie-react-hooks";
import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardPaste,
  FileText,
  Image as ImageIcon,
  KeyRound,
  Layers,
  Plus,
  Save,
  Sparkles,
  Trash2,
  UploadCloud,
} from "lucide-react";
import { FormulaCropper } from "@/components/FormulaCropper";
import { ImageLightbox } from "@/components/ImageLightbox";
import { MathFormula } from "@/components/MathFormula";
import {
  db,
  ensureDatabaseSeeded,
  saveExtractedDrafts,
  saveUploadedSheetPage,
} from "@/lib/db";
import { useHydrated } from "@/lib/hooks";
import {
  openPdfFromFile,
  renderPdfPageToDataUrl,
  type PdfDocProxy,
} from "@/lib/pdfUtils";
import { PHYSICAL_CHEM_CHAPTER_ORDER } from "@/lib/physicalChemData";
import { CHAPTER_ORDER } from "@/lib/sampleData";
import type {
  ClassLevel,
  ExtractedFormulaDraft,
  SubjectKind,
} from "@/lib/types";

interface LoadedPage {
  id: string;
  label: string;
  pageNumber: number;
  imageDataUrl: string;
}

export default function ScanPage() {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const mounted = useHydrated();
  const [pages, setPages] = useState<LoadedPage[]>([]);
  const [activePageIdx, setActivePageIdx] = useState(0);

  // Active PDF state (renders lazily on demand for large 160-page PDFs)
  const [pdfDoc, setPdfDoc] = useState<PdfDocProxy | null>(null);
  const [pdfName, setPdfName] = useState<string>("");
  const [pdfTotalPages, setPdfTotalPages] = useState<number>(0);
  const [pdfCurrentPage, setPdfCurrentPage] = useState<number>(1);
  const [pdfJumpInput, setPdfJumpInput] = useState<string>("1");
  const [pdfBusy, setPdfBusy] = useState(false);

  // Extraction & hints
  const [subjectHint, setSubjectHint] = useState<SubjectKind>("Physics");
  const [chapterHint, setChapterHint] = useState<string>("");
  const [classHint, setClassHint] = useState<ClassLevel>("11th");
  const [isExtracting, setIsExtracting] = useState(false);
  const [statusBanner, setStatusBanner] = useState<{
    type: "info" | "success" | "error";
    text: string;
  } | null>(null);

  // Optional API Key override UI
  const [serverEnvStatus, setServerEnvStatus] = useState<{
    geminiConfigured: boolean;
    openaiConfigured: boolean;
  }>({ geminiConfigured: false, openaiConfigured: false });
  const [showKeyPanel, setShowKeyPanel] = useState(false);
  const [customProvider, setCustomProvider] = useState<"gemini" | "openai">("gemini");
  const [customApiKey, setCustomApiKey] = useState("");

  // Review & Edit table drafts
  const [drafts, setDrafts] = useState<ExtractedFormulaDraft[]>([]);
  const [savedCountBanner, setSavedCountBanner] = useState<number | null>(null);
  const [lightboxSrc, setLightboxSrc] = useState<{ src: string; caption: string } | null>(null);

  useEffect(() => {
    void ensureDatabaseSeeded();
    fetch("/api/extract-formulas")
      .then((r) => r.json())
      .then((data) => {
        setServerEnvStatus({
          geminiConfigured: Boolean(data.geminiConfigured),
          openaiConfigured: Boolean(data.openaiConfigured),
        });
      })
      .catch(() => {});
  }, []);

  const formulas = useLiveQuery(
    async () => (mounted ? db.formulas.toArray() : []),
    [mounted],
    []
  );

  const knownChapters = useMemo(() => {
    const set = new Set<string>([
      ...CHAPTER_ORDER,
      ...PHYSICAL_CHEM_CHAPTER_ORDER,
    ]);
    for (const f of formulas || []) {
      set.add(f.chapter);
    }
    return Array.from(set);
  }, [formulas]);

  const activeImageUrl = pages[activePageIdx]?.imageDataUrl || "";
  const activePageLabel = pages[activePageIdx]?.label || "";

  const loadImageFileAsPage = useCallback(async (file: File) => {
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error("Could not read image file"));
      reader.readAsDataURL(file);
    });
    const newPage: LoadedPage = {
      id: `img-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      label: file.name || "Pasted Screenshot",
      pageNumber: 1,
      imageDataUrl: dataUrl,
    };
    setPdfDoc(null);
    setPdfTotalPages(0);
    setPages((prev) => {
      const next = [...prev, newPage];
      setActivePageIdx(next.length - 1);
      return next;
    });
    await saveUploadedSheetPage({
      id: newPage.id,
      name: newPage.label,
      pageNumber: 1,
      imageDataUrl: dataUrl,
      width: 0,
      height: 0,
      createdAt: Date.now(),
    });
  }, []);

  const jumpToPdfPage = useCallback(
    async (doc: PdfDocProxy, pageNum: number, name: string) => {
      const clamped = Math.max(1, Math.min(doc.numPages, pageNum));
      setPdfBusy(true);
      try {
        const rendered = await renderPdfPageToDataUrl(doc, clamped, 1.9, 0.88);
        const pageObj: LoadedPage = {
          id: `pdf-${name}-${clamped}`,
          label: `${name} (Page ${clamped}/${doc.numPages})`,
          pageNumber: clamped,
          imageDataUrl: rendered.imageDataUrl,
        };
        setPages([pageObj]);
        setActivePageIdx(0);
        setPdfCurrentPage(clamped);
        setPdfJumpInput(String(clamped));
      } finally {
        setPdfBusy(false);
      }
    },
    []
  );

  const handleFiles = useCallback(
    async (fileList: FileList | File[]) => {
      const files = Array.from(fileList);
      if (files.length === 0) return;

      const pdfFile = files.find(
        (f) => f.type === "application/pdf" || f.name.toLowerCase().endsWith(".pdf")
      );
      if (pdfFile) {
        setPdfBusy(true);
        setStatusBanner({
          type: "info",
          text: `Opening ${pdfFile.name}...`,
        });
        try {
          const doc = await openPdfFromFile(pdfFile);
          setPdfDoc(doc);
          setPdfName(pdfFile.name);
          setPdfTotalPages(doc.numPages);
          const startPage = doc.numPages >= 5 ? 5 : 1;
          await jumpToPdfPage(doc, startPage, pdfFile.name);
          setStatusBanner({
            type: "success",
            text: `Loaded ${pdfFile.name} (${doc.numPages} pages). Jump to any page and drag to crop formulas!`,
          });
        } catch (err) {
          setStatusBanner({
            type: "error",
            text: err instanceof Error ? err.message : "Failed to parse PDF",
          });
        } finally {
          setPdfBusy(false);
        }
        return;
      }

      const imgFiles = files.filter((f) => f.type.startsWith("image/"));
      for (const imgFile of imgFiles) {
        await loadImageFileAsPage(imgFile);
      }
      if (imgFiles.length > 0) {
        setStatusBanner({
          type: "success",
          text: `Loaded ${imgFiles.length} formula sheet image(s). Drag over any formula to crop & extract.`,
        });
      }
    },
    [jumpToPdfPage, loadImageFileAsPage]
  );

  // Global Ctrl+V / Cmd+V clipboard paste listener
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      const pastedImages: File[] = [];
      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        if (item.type.startsWith("image/")) {
          const file = item.getAsFile();
          if (file) pastedImages.push(file);
        }
      }
      if (pastedImages.length > 0) {
        e.preventDefault();
        void handleFiles(pastedImages);
      }
    };
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  }, [handleFiles]);

  const handlePasteButton = async () => {
    try {
      const clipItems = await navigator.clipboard.read();
      for (const item of clipItems) {
        const imgType = item.types.find((t) => t.startsWith("image/"));
        if (imgType) {
          const blob = await item.getType(imgType);
          const file = new File([blob], `clipboard-${Date.now()}.png`, {
            type: imgType,
          });
          await loadImageFileAsPage(file);
          setStatusBanner({
            type: "success",
            text: "Captured screenshot from clipboard! Drag to crop or scan full page.",
          });
          return;
        }
      }
      setStatusBanner({
        type: "info",
        text: "No image found in clipboard. Take a screenshot (Win+Shift+S / Cmd+Ctrl+Shift+4) and press Ctrl+V.",
      });
    } catch {
      setStatusBanner({
        type: "info",
        text: "Press Ctrl+V (or Cmd+V) directly on this page to paste any copied screenshot.",
      });
    }
  };

  const loadSampleSheet = (url: string, label: string, hint: string, cls: ClassLevel) => {
    setPdfDoc(null);
    setPdfTotalPages(0);
    setChapterHint(hint);
    setClassHint(cls);
    setPages([
      {
        id: `sample-${label}`,
        label,
        pageNumber: 1,
        imageDataUrl: url,
      },
    ]);
    setActivePageIdx(0);
    setStatusBanner({
      type: "info",
      text: `Loaded ${label}. Drag a rectangle around any formula block and click "Crop & AI Extract" or "Save Crop as Card".`,
    });
  };

  const runExtraction = async (imageDataUrl: string, mode: "crop" | "page") => {
    setIsExtracting(true);
    setSavedCountBanner(null);
    try {
      const res = await fetch("/api/extract-formulas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageDataUrl,
          chapterHint: chapterHint.trim() || undefined,
          classLevelHint: classHint,
          mode,
          customApiKey: customApiKey.trim() || undefined,
          customProvider,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Extraction failed");
      }

      const incoming = (data.formulas || []) as Array<
        Omit<ExtractedFormulaDraft, "tempId" | "selected">
      >;
      const mapped: ExtractedFormulaDraft[] = incoming.map((item, idx) => ({
        tempId: `draft-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
        selected: true,
        chapter:
          item.chapter ||
          chapterHint ||
          (subjectHint === "Physical Chemistry"
            ? "Custom Physical Chemistry"
            : "Custom Physics"),
        classLevel: item.classLevel || classHint,
        subject: item.subject || subjectHint,
        topic: item.topic || "Extracted Formula",
        question: item.question || "Recall the physics formula:",
        correctFormulaLatex: item.correctFormulaLatex || "",
        distractorsLatex: [
          item.distractorsLatex?.[0] || "",
          item.distractorsLatex?.[1] || "",
          item.distractorsLatex?.[2] || "",
        ],
        conditionNote: item.conditionNote || "",
        croppedImage: imageDataUrl,
        sourceSheetName: activePageLabel || pdfName || "Uploaded Sheet",
        sourcePage: pages[activePageIdx]?.pageNumber || pdfCurrentPage,
      }));

      setDrafts((prev) => [...mapped, ...prev]);

      if (data.provider === "demo-fallback") {
        setStatusBanner({
          type: "info",
          text:
            data.message ||
            "Added editable draft with your cropped snippet (Demo Fallback mode — configure GEMINI_API_KEY or OPENAI_API_KEY for live OCR).",
        });
      } else {
        setStatusBanner({
          type: "success",
          text: `Extracted ${mapped.length} formula(s) via ${data.provider}. Review & tweak below before saving.`,
        });
      }
    } catch (err) {
      setStatusBanner({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to extract formulas",
      });
    } finally {
      setIsExtracting(false);
    }
  };

  const handleCropManual = (croppedDataUrl: string) => {
    setSavedCountBanner(null);
    const blankDraft: ExtractedFormulaDraft = {
      tempId: `manual-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      selected: true,
      chapter:
        chapterHint.trim() ||
        (subjectHint === "Physical Chemistry"
          ? "Atomic Structure"
          : "Rotational Motion"),
      classLevel: classHint,
      subject: subjectHint,
      topic: "Cropped Formula Snippet",
      question: "Recall the formula shown for this topic:",
      correctFormulaLatex: "I = I_c + M d^2",
      distractorsLatex: [
        "I = I_c - M d^2",
        "I = I_c + \\frac{1}{2} M d^2",
        "I = I_c + M d",
      ],
      conditionNote: "Verify variables directly from the attached sheet snippet.",
      croppedImage: croppedDataUrl,
      sourceSheetName: activePageLabel || pdfName || "Manual Crop",
      sourcePage: pages[activePageIdx]?.pageNumber || pdfCurrentPage,
    };
    setDrafts((prev) => [blankDraft, ...prev]);
    setStatusBanner({
      type: "success",
      text: "Cropped snippet added to Review Table! Edit the LaTeX & question, then save.",
    });
  };

  const updateDraft = (
    tempId: string,
    patch: Partial<ExtractedFormulaDraft>
  ) => {
    setDrafts((prev) =>
      prev.map((d) => (d.tempId === tempId ? { ...d, ...patch } : d))
    );
  };

  const updateDistractor = (
    tempId: string,
    index: 0 | 1 | 2,
    value: string
  ) => {
    setDrafts((prev) =>
      prev.map((d) => {
        if (d.tempId !== tempId) return d;
        const copy: [string, string, string] = [...d.distractorsLatex] as [
          string,
          string,
          string
        ];
        copy[index] = value;
        return { ...d, distractorsLatex: copy };
      })
    );
  };

  const handleSaveApproved = async () => {
    const count = await saveExtractedDrafts(drafts);
    if (count > 0) {
      setDrafts((prev) => prev.filter((d) => !d.selected));
      setSavedCountBanner(count);
      setStatusBanner({
        type: "success",
        text: `Saved ${count} formula card(s) to your Vault!`,
      });
    }
  };

  const selectedDraftCount = drafts.filter((d) => d.selected).length;
  const anyServerKeyConfigured =
    serverEnvStatus.geminiConfigured || serverEnvStatus.openaiConfigured;

  return (
    <div className="mx-auto max-w-6xl px-4 py-7 sm:px-6 lg:py-9">
      {/* Header & Provider Status */}
      <div className="flex flex-col justify-between gap-4 border-b border-white/[0.08] pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="font-[family-name:var(--font-jetbrains)] text-[11px] uppercase tracking-[0.18em] text-[#e2a93b]">
            Screenshot &amp; PDF Cropper
          </p>
          <h1 className="mt-1.5 font-[family-name:var(--font-serif)] text-3xl font-medium tracking-tight text-[#f4f4f0]">
            Custom Sheet Cropper
          </h1>
          <p className="mt-1.5 text-sm text-zinc-400">
            All Eduniti Class 11th &amp; 12th formulas are already loaded. Use this page anytime to paste (<kbd className="rounded bg-white/[0.08] px-1.5 py-0.5 font-mono text-xs text-zinc-200">Ctrl+V</kbd>) or crop extra sheets into custom cards.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowKeyPanel((v) => !v)}
            className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium transition-colors cursor-pointer ${
              anyServerKeyConfigured || customApiKey.trim()
                ? "border-emerald-500/35 bg-emerald-500/12 text-emerald-200"
                : "border-amber-400/35 bg-amber-400/10 text-amber-200"
            }`}
          >
            <KeyRound className="h-3.5 w-3.5" />
            {customApiKey.trim()
              ? `Custom ${customProvider === "gemini" ? "Gemini" : "OpenAI"} Key Active`
              : serverEnvStatus.geminiConfigured
              ? "Gemini Vision (.env.local)"
              : serverEnvStatus.openaiConfigured
              ? "OpenAI Vision (.env.local)"
              : "Demo Fallback (Add Key)"}
          </button>
        </div>
      </div>

      {/* Optional In-Session API Key Override */}
      {showKeyPanel && (
        <div className="animate-reveal mt-4 rounded-xl border border-white/[0.1] bg-[#111114] p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <div>
              <label className="block text-xs font-medium text-zinc-300">
                Vision Provider
              </label>
              <select
                value={customProvider}
                onChange={(e) =>
                  setCustomProvider(e.target.value as "gemini" | "openai")
                }
                className="mt-1 rounded-lg border border-white/[0.1] bg-[#0c0c0e] px-3 py-2 text-xs text-zinc-100"
              >
                <option value="gemini">Google Gemini Vision</option>
                <option value="openai">OpenAI Vision (GPT-4o-mini)</option>
              </select>
            </div>
            <div className="flex-1">
              <label className="block text-xs font-medium text-zinc-300">
                Optional Session API Key (or set `GEMINI_API_KEY` / `OPENAI_API_KEY` in `.env.local`)
              </label>
              <input
                type="password"
                value={customApiKey}
                onChange={(e) => setCustomApiKey(e.target.value)}
                placeholder="Paste API key for live OCR extraction..."
                className="mt-1 w-full rounded-lg border border-white/[0.1] bg-[#0c0c0e] px-3 py-2 text-xs text-zinc-100 placeholder:text-zinc-500"
              />
            </div>
            <button
              type="button"
              onClick={() => setShowKeyPanel(false)}
              className="rounded-lg bg-[#f4f1ea] px-4 py-2 text-xs font-semibold text-[#09090b] hover:bg-white cursor-pointer"
            >
              Done
            </button>
          </div>
        </div>
      )}

      {/* Upload Dropzone & Quick Controls */}
      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          if (e.dataTransfer.files?.length) {
            void handleFiles(e.dataTransfer.files);
          }
        }}
        className="mt-5 rounded-xl border border-dashed border-white/[0.18] bg-[#111114] p-5 transition-colors hover:border-amber-400/50"
      >
        <div className="flex flex-col items-start justify-between gap-4 lg:flex-row lg:items-center">
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-amber-400/25 bg-amber-400/10 text-[#e2a93b]">
              <UploadCloud className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm font-medium text-white">
                Drop Multi-Page PDF or Formula Sheet Image
              </div>
              <div className="text-xs text-zinc-400">
                Works offline in your browser with Eduniti PDFs, handwritten photos, or{" "}
                <span className="text-[#e2a93b]">Ctrl+V</span> screenshots.
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="application/pdf,image/*"
              multiple
              className="hidden"
              onChange={(e) => {
                if (e.target.files) void handleFiles(e.target.files);
                e.target.value = "";
              }}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-2 rounded-lg bg-[#f4f1ea] px-4 py-2 text-xs font-semibold text-[#09090b] transition-colors hover:bg-white cursor-pointer"
            >
              <FileText className="h-4 w-4" />
              Choose PDF / Image
            </button>
            <button
              type="button"
              onClick={() => void handlePasteButton()}
              className="inline-flex items-center gap-2 rounded-lg border border-amber-400/35 bg-amber-400/12 px-3.5 py-2 text-xs font-medium text-amber-200 transition-colors hover:bg-amber-400/20 cursor-pointer"
            >
              <ClipboardPaste className="h-4 w-4" />
              Paste Screenshot
            </button>
            <button
              type="button"
              onClick={() =>
                loadSampleSheet(
                  "/sample-sheets/eduniti-rotation-moi.jpg",
                  "Eduniti Rotation Sheet (Sample)",
                  "Rotational Motion",
                  "11th"
                )
              }
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.1] bg-[#0c0c0e] px-3 py-2 text-xs font-medium text-zinc-200 transition-colors hover:border-white/[0.2] cursor-pointer"
            >
              <ImageIcon className="h-3.5 w-3.5 text-[#e2a93b]" />
              Sample: Rotation
            </button>
            <button
              type="button"
              onClick={() =>
                loadSampleSheet(
                  "/sample-sheets/eduniti-electrostatics.jpg",
                  "Eduniti Electrostatics Sheet (Sample)",
                  "Electrostatics",
                  "12th"
                )
              }
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.1] bg-[#0c0c0e] px-3 py-2 text-xs font-medium text-zinc-200 transition-colors hover:border-white/[0.2] cursor-pointer"
            >
              <ImageIcon className="h-3.5 w-3.5 text-[#e2a93b]" />
              Sample: Electrostatics
            </button>
          </div>
        </div>

        {/* Chapter & Class Hint Row */}
        <div className="mt-4 grid grid-cols-1 gap-3 border-t border-white/[0.08] pt-4 sm:grid-cols-4">
          <div>
            <label className="block text-[11px] font-medium uppercase tracking-wider text-zinc-400">
              Subject
            </label>
            <select
              value={subjectHint}
              onChange={(e) => setSubjectHint(e.target.value as SubjectKind)}
              className="mt-1 w-full rounded-lg border border-white/[0.1] bg-[#0c0c0e] px-3 py-2 text-xs text-zinc-100 focus:border-amber-400/50 focus:outline-none"
            >
              <option value="Physics">Physics</option>
              <option value="Physical Chemistry">Physical Chemistry</option>
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-medium uppercase tracking-wider text-zinc-400">
              Chapter Hint (Optional)
            </label>
            <input
              list="known-chapters-list"
              value={chapterHint}
              onChange={(e) => setChapterHint(e.target.value)}
              placeholder="Auto-detect or type chapter name..."
              className="mt-1 w-full rounded-lg border border-white/[0.1] bg-[#0c0c0e] px-3 py-2 text-xs text-zinc-100 placeholder:text-zinc-500 focus:border-amber-400/50 focus:outline-none"
            />
            <datalist id="known-chapters-list">
              {knownChapters.map((ch) => (
                <option key={ch} value={ch} />
              ))}
            </datalist>
          </div>

          <div>
            <label className="block text-[11px] font-medium uppercase tracking-wider text-zinc-400">
              Class Level Tag
            </label>
            <select
              value={classHint}
              onChange={(e) => setClassHint(e.target.value as ClassLevel)}
              className="mt-1 w-full rounded-lg border border-white/[0.1] bg-[#0c0c0e] px-3 py-2 text-xs text-zinc-100 focus:border-amber-400/50 focus:outline-none"
            >
              <option value="11th">Class 11th</option>
              <option value="12th">Class 12th</option>
              <option value="Custom">Custom Sheet</option>
            </select>
          </div>

          {pdfDoc && (
            <div>
              <label className="block text-[11px] font-medium uppercase tracking-wider text-zinc-400">
                PDF Page Navigation ({pdfTotalPages} pages)
              </label>
              <div className="mt-1 flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={pdfBusy || pdfCurrentPage <= 1}
                  onClick={() => void jumpToPdfPage(pdfDoc, pdfCurrentPage - 1, pdfName)}
                  className="rounded-lg border border-white/[0.1] bg-[#0c0c0e] p-2 text-zinc-300 hover:border-white/[0.2] disabled:opacity-40 cursor-pointer"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </button>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const p = Number(pdfJumpInput);
                    if (!Number.isNaN(p)) void jumpToPdfPage(pdfDoc, p, pdfName);
                  }}
                  className="flex flex-1 items-center gap-1"
                >
                  <input
                    type="number"
                    min={1}
                    max={pdfTotalPages}
                    value={pdfJumpInput}
                    onChange={(e) => setPdfJumpInput(e.target.value)}
                    className="w-full rounded-lg border border-white/[0.1] bg-[#0c0c0e] px-2.5 py-1.5 font-[family-name:var(--font-jetbrains)] text-xs text-zinc-100"
                  />
                  <button
                    type="submit"
                    disabled={pdfBusy}
                    className="rounded-lg bg-white/[0.08] px-2.5 py-1.5 text-xs font-semibold text-zinc-200 hover:bg-white/[0.15] cursor-pointer"
                  >
                    Go
                  </button>
                </form>
                <button
                  type="button"
                  disabled={pdfBusy || pdfCurrentPage >= pdfTotalPages}
                  onClick={() => void jumpToPdfPage(pdfDoc, pdfCurrentPage + 1, pdfName)}
                  className="rounded-lg border border-white/[0.1] bg-[#0c0c0e] p-2 text-zinc-300 hover:border-white/[0.2] disabled:opacity-40 cursor-pointer"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Status Banner */}
      {statusBanner && (
        <div
          className={`mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3 text-xs font-medium ${
            statusBanner.type === "error"
              ? "border-rose-500/35 bg-rose-500/12 text-rose-200"
              : statusBanner.type === "success"
              ? "border-emerald-500/35 bg-emerald-500/12 text-emerald-200"
              : "border-amber-400/30 bg-amber-400/10 text-amber-100"
          }`}
        >
          <div className="flex items-center gap-2">
            {statusBanner.type === "error" ? (
              <AlertCircle className="h-4 w-4 shrink-0" />
            ) : statusBanner.type === "success" ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            ) : (
              <Sparkles className="h-4 w-4 shrink-0 text-[#e2a93b]" />
            )}
            <span>{statusBanner.text}</span>
          </div>
          {savedCountBanner !== null && (
            <div className="flex items-center gap-2">
              <Link
                href="/vault"
                className="rounded-lg bg-emerald-500 px-3 py-1 text-xs font-semibold text-white hover:bg-emerald-400 cursor-pointer"
              >
                Open Vault &rarr;
              </Link>
            </div>
          )}
        </div>
      )}

      {/* Multi-image strip when multiple images loaded */}
      {pages.length > 1 && (
        <div className="mt-4 flex gap-2 overflow-x-auto pb-1">
          {pages.map((pg, idx) => (
            <button
              key={pg.id}
              type="button"
              onClick={() => setActivePageIdx(idx)}
              className={`shrink-0 overflow-hidden rounded-lg border p-1 transition cursor-pointer ${
                idx === activePageIdx
                  ? "border-[#e2a93b] bg-amber-400/15"
                  : "border-white/[0.08] bg-[#111114] opacity-70 hover:opacity-100"
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={pg.imageDataUrl}
                alt={pg.label}
                className="h-16 w-14 rounded object-cover"
              />
            </button>
          ))}
        </div>
      )}

      {/* Interactive Bounding-Box Cropper */}
      {activeImageUrl && (
        <div className="mt-5">
          <FormulaCropper
            key={activeImageUrl}
            imageUrl={activeImageUrl}
            pageLabel={activePageLabel}
            isExtracting={isExtracting}
            onCropExtract={(cropped) => void runExtraction(cropped, "crop")}
            onCropManual={handleCropManual}
            onScanFullPage={() => void runExtraction(activeImageUrl, "page")}
          />
        </div>
      )}

      {/* Review & Edit Table */}
      <section className="mt-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Layers className="h-5 w-5 text-[#e2a93b]" />
            <div>
              <h2 className="font-[family-name:var(--font-serif)] text-xl font-medium text-[#f4f4f0]">
                Review &amp; Edit Extracted Formulas ({drafts.length})
              </h2>
              <p className="text-xs text-zinc-400">
                Edit LaTeX equations with live KaTeX preview, tweak distractors, or attach snippets before saving.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() =>
                setDrafts((prev) => [
                  {
                    tempId: `blank-${Date.now()}`,
                    selected: true,
                    chapter: chapterHint.trim() || "Rotational Motion",
                    classLevel: classHint,
                    topic: "New Formula",
                    question: "Recall the formula for:",
                    correctFormulaLatex: "F = ma",
                    distractorsLatex: ["F = \\frac{m}{a}", "F = ma^2", "F = 2ma"],
                    conditionNote: "Applicable for constant mass systems.",
                  },
                  ...prev,
                ])
              }
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.1] bg-[#111114] px-3 py-2 text-xs font-medium text-zinc-200 hover:border-white/[0.2] cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Blank Card
            </button>

            <button
              type="button"
              disabled={selectedDraftCount === 0}
              onClick={() => void handleSaveApproved()}
              className="inline-flex items-center gap-2 rounded-lg bg-[#f4f1ea] px-4 py-2 text-xs font-semibold text-[#09090b] transition-colors hover:bg-white disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
            >
              <Save className="h-4 w-4" />
              Save Approved to Vault ({selectedDraftCount})
            </button>
          </div>
        </div>

        {drafts.length === 0 ? (
          <div className="mt-4 rounded-xl border border-white/[0.08] bg-[#111114] p-8 text-center text-xs text-zinc-400">
            No pending extracted formulas yet. Load a PDF/image or sample sheet above, drag a box around any formula, and click{" "}
            <strong className="text-[#f4f1ea]">Crop &amp; AI Extract</strong> or{" "}
            <strong className="text-[#e2a93b]">Save Crop as Card</strong>.
          </div>
        ) : (
          <div className="mt-4 space-y-4">
            {drafts.map((draft, idx) => (
              <div
                key={draft.tempId}
                className={`rounded-xl border p-4 transition-colors ${
                  draft.selected
                    ? "border-amber-400/35 bg-[#111114]"
                    : "border-white/[0.06] bg-[#111114]/50 opacity-60"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] pb-3">
                  <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-white">
                    <input
                      type="checkbox"
                      checked={draft.selected}
                      onChange={(e) =>
                        updateDraft(draft.tempId, { selected: e.target.checked })
                      }
                      className="h-4 w-4 rounded accent-[#e2a93b]"
                    />
                    <span>Draft #{idx + 1}</span>
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setDrafts((prev) =>
                        prev.filter((d) => d.tempId !== draft.tempId)
                      )
                    }
                    className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs text-rose-400 hover:bg-rose-500/15"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove
                  </button>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-12">
                  {/* Left: Snippet preview */}
                  <div className="lg:col-span-3">
                    {draft.croppedImage ? (
                      <button
                        type="button"
                        onClick={() =>
                          setLightboxSrc({
                            src: draft.croppedImage!,
                            caption: `${draft.chapter} — ${draft.topic}`,
                          })
                        }
                        className="w-full overflow-hidden rounded-xl border border-slate-700 bg-white p-1.5"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={draft.croppedImage}
                          alt={draft.topic}
                          className="mx-auto max-h-44 w-full object-contain"
                        />
                      </button>
                    ) : (
                      <div className="flex h-36 items-center justify-center rounded-xl border border-dashed border-slate-700 bg-slate-950/60 text-xs text-slate-500">
                        No cropped image
                      </div>
                    )}
                  </div>

                  {/* Right: Editable Fields + Live KaTeX */}
                  <div className="space-y-3 lg:col-span-9">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-400">
                          Chapter
                        </label>
                        <input
                          list="known-chapters-list"
                          value={draft.chapter}
                          onChange={(e) =>
                            updateDraft(draft.tempId, { chapter: e.target.value })
                          }
                          className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-400">
                          Class Level
                        </label>
                        <select
                          value={draft.classLevel}
                          onChange={(e) =>
                            updateDraft(draft.tempId, {
                              classLevel: e.target.value as ClassLevel,
                            })
                          }
                          className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white"
                        >
                          <option value="11th">11th</option>
                          <option value="12th">12th</option>
                          <option value="Custom">Custom</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-400">
                          Sub-topic
                        </label>
                        <input
                          value={draft.topic}
                          onChange={(e) =>
                            updateDraft(draft.tempId, { topic: e.target.value })
                          }
                          className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-slate-400">
                        Short Question Prompt (supports inline $...$)
                      </label>
                      <input
                        value={draft.question}
                        onChange={(e) =>
                          updateDraft(draft.tempId, { question: e.target.value })
                        }
                        className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white"
                      />
                    </div>

                    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                      <div>
                        <label className="block text-[11px] font-semibold text-emerald-300">
                          Correct Formula LaTeX
                        </label>
                        <input
                          value={draft.correctFormulaLatex}
                          onChange={(e) =>
                            updateDraft(draft.tempId, {
                              correctFormulaLatex: e.target.value,
                            })
                          }
                          className="mt-1 w-full rounded-lg border border-emerald-500/40 bg-slate-950 px-2.5 py-1.5 font-[family-name:var(--font-jetbrains)] text-xs text-emerald-200"
                        />
                        <div className="mt-1.5 rounded-lg border border-emerald-500/20 bg-emerald-950/20 px-3 py-1.5 text-emerald-200">
                          <MathFormula latex={draft.correctFormulaLatex} />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-slate-400">
                          Condition / Variable Note
                        </label>
                        <textarea
                          rows={2}
                          value={draft.conditionNote}
                          onChange={(e) =>
                            updateDraft(draft.tempId, {
                              conditionNote: e.target.value,
                            })
                          }
                          className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-200"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-rose-300">
                        3 JEE-Trap Distractors (LaTeX)
                      </label>
                      <div className="mt-1 grid grid-cols-1 gap-2 sm:grid-cols-3">
                        {([0, 1, 2] as const).map((idxOpt) => (
                          <div key={idxOpt}>
                            <input
                              value={draft.distractorsLatex[idxOpt]}
                              onChange={(e) =>
                                updateDistractor(draft.tempId, idxOpt, e.target.value)
                              }
                              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2 py-1.5 font-[family-name:var(--font-jetbrains)] text-[11px] text-slate-200"
                            />
                            <div className="mt-1 rounded border border-slate-800 bg-slate-950/70 px-2 py-1 text-xs text-slate-300">
                              <MathFormula latex={draft.distractorsLatex[idxOpt]} />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <ImageLightbox
        src={lightboxSrc?.src ?? null}
        caption={lightboxSrc?.caption}
        onClose={() => setLightboxSrc(null)}
      />
    </div>
  );
}
