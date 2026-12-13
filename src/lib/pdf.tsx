import { createRoot } from "react-dom/client";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import ResumeSheet from "@/components/ResumeSheet";
import type { Resume } from "./types";
import { A4_PX_H } from "./sheet";

function slug(s: string): string {
  return (
    s
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 60) || "resume"
  );
}

async function waitForImages(node: HTMLElement): Promise<void> {
  const imgs = Array.from(node.querySelectorAll("img"));
  await Promise.all(
    imgs.map((img) =>
      img.complete
        ? Promise.resolve()
        : new Promise<void>((res) => {
            img.onload = () => res();
            img.onerror = () => res();
            setTimeout(res, 4000);
          }),
    ),
  );
}

/**
 * Client-side A4 PDF export.
 * Renders an offscreen copy of the sheet (never the scaled preview), rasterises
 * it at 3× and slices it into exact 210×297mm pages — so long resumes paginate
 * instead of being clipped, and no blank trailing page is emitted.
 */
export async function exportPdf(resume: Resume): Promise<{ pages: number } | null> {
  if (typeof document === "undefined") return null;

  const host = document.createElement("div");
  host.setAttribute("aria-hidden", "true");
  host.style.cssText =
    "position:absolute;left:-100000px;top:0;width:210mm;background:#fff;z-index:-1;pointer-events:none;";
  document.body.appendChild(host);

  const root = createRoot(host);
  try {
    root.render(<ResumeSheet resume={resume} guides={false} paginate={false} />);
    await new Promise((r) => setTimeout(r, 100));
    if (document.fonts?.ready) await document.fonts.ready;

    const el = host.firstElementChild as HTMLElement | null;
    if (!el) throw new Error("export node missing");

    await waitForImages(el);

    const base = {
      backgroundColor: "#ffffff",
      useCORS: true,
      allowTaint: false,
      logging: false,
      width: el.offsetWidth,
      height: el.offsetHeight,
      windowWidth: el.offsetWidth,
      windowHeight: el.offsetHeight,
    } as const;

    let scale = 3;
    let canvas: HTMLCanvasElement;
    try {
      canvas = await html2canvas(el, { ...base, scale });
    } catch {
      scale = 2;
      canvas = await html2canvas(el, { ...base, scale });
    }

    const pagePx = A4_PX_H * scale;
    const total = canvas.height;
    const pages = Math.max(1, Math.round(total / pagePx));

    const pdf = new jsPDF({ unit: "mm", format: "a4", orientation: "portrait", compress: true });

    for (let i = 0; i < pages; i++) {
      if (i > 0) pdf.addPage();
      const y = i * pagePx;
      const sliceH = Math.min(pagePx, total - y);

      const pc = document.createElement("canvas");
      pc.width = canvas.width;
      pc.height = Math.round(pagePx);
      const ctx = pc.getContext("2d");
      if (!ctx) throw new Error("canvas 2d unavailable");
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, pc.width, pc.height);
      ctx.drawImage(canvas, 0, y, canvas.width, sliceH, 0, 0, canvas.width, sliceH);

      pdf.addImage(pc.toDataURL("image/png"), "PNG", 0, 0, 210, 297, undefined, "FAST");
      pc.width = 1;
      pc.height = 1;
    }

    pdf.save(`${slug(resume.name)}.pdf`);
    return { pages };
  } finally {
    root.unmount();
    host.remove();
  }
}

export function exportJson(resume: Resume): void {
  const blob = new Blob([JSON.stringify(resume, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${slug(resume.name)}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export async function readJsonFile(file: File): Promise<unknown> {
  return JSON.parse(await file.text());
}
