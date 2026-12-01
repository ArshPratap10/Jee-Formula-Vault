export interface RenderedPdfPage {
  pageNumber: number;
  imageDataUrl: string;
  width: number;
  height: number;
}

type PdfJsModule = typeof import("pdfjs-dist");
export type PdfDocProxy = Awaited<ReturnType<PdfJsModule["getDocument"]>["promise"]>;

let pdfjsPromise: Promise<PdfJsModule> | null = null;

async function getPdfJs(): Promise<PdfJsModule> {
  if (!pdfjsPromise) {
    pdfjsPromise = import("pdfjs-dist").then((mod) => {
      mod.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
      return mod;
    });
  }
  return pdfjsPromise;
}

export async function openPdfFromFile(file: File): Promise<PdfDocProxy> {
  const pdfjs = await getPdfJs();
  const arrayBuffer = await file.arrayBuffer();
  const loadingTask = pdfjs.getDocument({ data: arrayBuffer });
  return loadingTask.promise;
}

export async function renderPdfPageToDataUrl(
  pdfDoc: PdfDocProxy,
  pageNumber: number,
  scale = 1.9,
  quality = 0.88
): Promise<RenderedPdfPage> {
  const page = await pdfDoc.getPage(pageNumber);
  const viewport = page.getViewport({ scale });
  const canvas = document.createElement("canvas");
  canvas.width = Math.floor(viewport.width);
  canvas.height = Math.floor(viewport.height);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D context unavailable");

  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  await page.render({
    canvasContext: ctx,
    viewport,
    canvas,
  }).promise;

  const imageDataUrl = canvas.toDataURL("image/jpeg", quality);
  return {
    pageNumber,
    imageDataUrl,
    width: canvas.width,
    height: canvas.height,
  };
}
